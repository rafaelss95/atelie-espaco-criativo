#!/usr/bin/env python3
import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "dist"
NOT_FOUND = (ROOT / "404.html").read_bytes()
REDIRECTS = {
    "/produtos/kit-colorir": "/produtos/kit-de-colorir.html",
    "/produtos/kit-colorir.html": "/produtos/kit-de-colorir.html",
}
REVIEW = b'<script src="/local/review.js" data-atelie-review="local"></script>'


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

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
        redirect = REDIRECTS.get(clean)
        if redirect:
            self.send_response(301)
            self.send_header("Location", redirect)
            self.end_headers()
            return
        if clean == "/":
            self._send_html((ROOT / "index.html").read_bytes(), 200)
            return
        route_path = clean.rstrip("/")
        target = (ROOT / route_path.lstrip("/")).resolve()
        if not target.is_file() and not Path(route_path).suffix:
            target = (ROOT / f"{route_path.lstrip('/')}.html").resolve()
        if not self._inside(target):
            self._send_html(NOT_FOUND, 404)
            return
        if target.is_file() and target.suffix.lower() == ".html":
            self._send_html(target.read_bytes(), 200)
            return
        if not target.is_file():
            self._send_html(NOT_FOUND, 404)
            return
        return super().do_GET()

    def do_POST(self):
        if self.path != "/api/coupons":
            self.send_error(404)
            return
        request_size = int(self.headers.get("Content-Length", "0"))
        try:
            request_body = json.loads(self.rfile.read(request_size))
        except (json.JSONDecodeError, UnicodeDecodeError):
            self.send_error(400)
            return
        if not isinstance(request_body, dict) or not isinstance(request_body.get("code"), str):
            self.send_error(400)
            return
        code = "".join(character for character in request_body["code"].upper() if character.isalnum())
        coupon = {"code": "BEMVINDO", "discountPercentage": 5} if code == "BEMVINDO" else None
        body = json.dumps({"coupon": coupon}).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 4173), Handler).serve_forever()
