#!/usr/bin/env python3
"""Zero-dependency HTTP server for 数通小白成长营.

Serves static files strictly from ./site and persists passwordless per-user
learning progress JSON files under ./progress-data on the NAS.
"""

from __future__ import annotations

import base64
from datetime import datetime, timezone
from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import tempfile
from urllib.parse import parse_qs, urlparse

BASE_DIR = Path(__file__).resolve().parent
SITE_DIR = BASE_DIR / "site"
DATA_DIR = BASE_DIR / "progress-data"
MAX_BODY_BYTES = 1024 * 1024  # 1 MB

PROGRESS_KEYS = (
    "completedLessons",
    "completedLabs",
    "completedCliDrills",
    "quizAnswers",
    "wrongQuestions",
)

USERNAME_RE = re.compile(r"^[\w\u4e00-\u9fff\u3000-\u303f\-]+$", re.UNICODE)


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def default_progress() -> dict:
    return {k: {} for k in PROGRESS_KEYS}


def sanitize_progress(raw: object) -> dict:
    if not isinstance(raw, dict):
        return default_progress()
    out: dict = {}
    for k in PROGRESS_KEYS:
        val = raw.get(k)
        out[k] = val if isinstance(val, dict) else {}
    return out


def validate_username(raw: str | None) -> str | None:
    if raw is None:
        return None
    name = raw.strip()
    if not (1 <= len(name) <= 24):
        return None
    if "/" in name or "\\" in name or ".." in name:
        return None
    if any(ord(ch) < 32 or ord(ch) == 127 for ch in name):
        return None
    if not USERNAME_RE.match(name):
        return None
    return name


def user_file(username: str) -> Path:
    encoded = base64.urlsafe_b64encode(username.encode("utf-8")).decode("ascii").rstrip("=")
    return DATA_DIR / f"{encoded}.json"


def read_user_record(username: str) -> dict | None:
    fp = user_file(username)
    if not fp.is_file():
        return None
    try:
        data = json.loads(fp.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            return None
        return {
            "user": username,
            "updatedAt": data.get("updatedAt") if isinstance(data.get("updatedAt"), str) else "",
            "progress": sanitize_progress(data.get("progress")),
        }
    except Exception:
        return None


def write_user_record(username: str, progress: dict) -> str:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    updated_at = utc_now_iso()
    payload = {
        "user": username,
        "updatedAt": updated_at,
        "progress": sanitize_progress(progress),
    }
    target = user_file(username)
    fd, tmp_path = tempfile.mkstemp(prefix=".tmp-", suffix=".json", dir=str(DATA_DIR))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
        os.replace(tmp_path, target)
    except Exception:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass
        raise
    return updated_at


class LearningSiteHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".svg": "image/svg+xml",
    }

    def send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self) -> None:
        path = urlparse(self.path).path
        if not path.startswith("/api/"):
            if path in ("", "/") or path.endswith(".html"):
                self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            self.send_json(HTTPStatus.OK, {"ok": True})
            return

        if path == "/api/users":
            users: list[dict] = []
            if DATA_DIR.is_dir():
                for fp in DATA_DIR.glob("*.json"):
                    try:
                        data = json.loads(fp.read_text(encoding="utf-8"))
                        if not isinstance(data, dict):
                            continue
                        u = validate_username(str(data.get("user") or ""))
                        if not u:
                            continue
                        prog = sanitize_progress(data.get("progress"))
                        users.append(
                            {
                                "user": u,
                                "updatedAt": str(data.get("updatedAt") or ""),
                                "completedCount": len(prog.get("completedLessons", {})),
                            }
                        )
                    except Exception:
                        continue
            users.sort(key=lambda item: item.get("updatedAt", ""), reverse=True)
            self.send_json(HTTPStatus.OK, {"users": users})
            return

        if path == "/api/progress":
            qs = parse_qs(parsed.query)
            username = validate_username(qs.get("user", [None])[0])
            if not username:
                self.send_json(
                    HTTPStatus.BAD_REQUEST,
                    {"ok": False, "error": "用户名需为 1~24 位中英文、数字、下划线或短横线"},
                )
                return
            rec = read_user_record(username)
            if rec is None:
                self.send_json(
                    HTTPStatus.OK,
                    {
                        "user": username,
                        "exists": False,
                        "updatedAt": "",
                        "progress": default_progress(),
                    },
                )
                return
            self.send_json(
                HTTPStatus.OK,
                {
                    "user": username,
                    "exists": True,
                    "updatedAt": rec["updatedAt"],
                    "progress": rec["progress"],
                },
            )
            return

        if path.startswith("/api/"):
            self.send_json(HTTPStatus.NOT_FOUND, {"ok": False, "error": "Not found"})
            return

        super().do_GET()

    def _handle_save_progress(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path != "/api/progress":
            self.send_json(HTTPStatus.NOT_FOUND, {"ok": False, "error": "Not found"})
            return

        qs = parse_qs(parsed.query)
        username = validate_username(qs.get("user", [None])[0])
        if not username:
            self.send_json(
                HTTPStatus.BAD_REQUEST,
                {"ok": False, "error": "用户名需为 1~24 位中英文、数字、下划线或短横线"},
            )
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0

        if length <= 0 or length > MAX_BODY_BYTES:
            self.send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": "无效的请求体大小"})
            return

        raw_body = self.rfile.read(length)
        try:
            parsed_body = json.loads(raw_body.decode("utf-8"))
        except Exception:
            self.send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": "JSON 解析失败"})
            return

        progress = parsed_body.get("progress") if isinstance(parsed_body, dict) and "progress" in parsed_body else parsed_body
        if not isinstance(progress, dict):
            self.send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": "进度数据格式无效"})
            return

        try:
            updated_at = write_user_record(username, progress)
        except Exception as exc:
            self.send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"ok": False, "error": f"保存失败: {exc}"})
            return

        self.send_json(
            HTTPStatus.OK,
            {"ok": True, "user": username, "updatedAt": updated_at},
        )

    def do_PUT(self) -> None:
        self._handle_save_progress()

    def do_POST(self) -> None:
        self._handle_save_progress()

    def log_message(self, format: str, *args: object) -> None:
        print(f"[{utc_now_iso()}] {self.address_string()} - {format % args}", flush=True)


def main() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    port = int(os.environ.get("PORT", "80"))
    handler = partial(LearningSiteHandler, directory=str(SITE_DIR))
    server = ThreadingHTTPServer(("0.0.0.0", port), handler)
    print(f"hcip-learning-site listening on 0.0.0.0:{port} (site={SITE_DIR}, data={DATA_DIR})", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
