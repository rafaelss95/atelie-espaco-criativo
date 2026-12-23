#!/usr/bin/env python3
import json
import sqlite3
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock

PROJECT_ROOT = Path(__file__).resolve().parents[2]
ROOT = PROJECT_ROOT / sys.argv[1]
PORT = int(sys.argv[2])
REVIEW = b'<script src="/local/review.js" data-atelie-review="local"></script>'
SHOP_DATABASE = sqlite3.connect(":memory:", check_same_thread=False)
SHOP_DATABASE.row_factory = sqlite3.Row
DATABASE_LOCK = Lock()
for migration in sorted((PROJECT_ROOT / "migrations").glob("*.sql")):
    SHOP_DATABASE.executescript(migration.read_text())


def records_of(query, values=()):
    with DATABASE_LOCK:
        return SHOP_DATABASE.execute(query, values).fetchall()


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, format, *arguments):
        return

    def _inside(self, path):
        try:
            path.resolve().relative_to(ROOT)
            return True
        except ValueError:
            return False

    def _send_html(self, body, status):
        if b"data-atelie-review" not in body and b"</body>" in body:
            body = body.replace(b"</body>", REVIEW + b"</body>", 1)
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        clean = self.path.split("?", 1)[0]
        if clean == "/api/feedbacks":
            rows = records_of(
                "SELECT city, country_division AS countryDivision, name, product_name AS productName, quantity, rating, text FROM feedbacks WHERE is_active = 1 ORDER BY sort_order, id"
            )
            self._send_json({"feedbacks": [dict(row) for row in rows]}, 200)
            return
        if clean == "/":
            self._send_html((ROOT / "index.html").read_bytes(), 200)
            return
        route_path = clean.rstrip("/")
        target = (ROOT / route_path.lstrip("/")).resolve()
        if not target.is_file() and not Path(route_path).suffix:
            target = (ROOT / f"{route_path.lstrip('/')}.html").resolve()
        if not self._inside(target):
            self._send_missing(route_path)
            return
        if target.is_file() and target.suffix.lower() == ".html":
            self._send_html(target.read_bytes(), 200)
            return
        if not target.is_file():
            self._send_missing(route_path)
            return
        return super().do_GET()

    def _send_json(self, value, status):
        body = json.dumps(value).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _send_missing(self, path):
        if path.startswith("/api/") or Path(path).suffix not in ("", ".html"):
            self.send_error(404)
            return
        self.send_response(302)
        self.send_header("Location", "/")
        self.end_headers()


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
