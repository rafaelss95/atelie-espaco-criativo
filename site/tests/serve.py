#!/usr/bin/env python3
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
        if clean.endswith("/") and clean != "/":
            html_name = clean.strip("/").split("/")[-1] + ".html"
            html_target = ROOT / html_name
            if html_target.is_file():
                self._send_html(html_target.read_bytes(), 200)
                return
        target = (ROOT / clean.lstrip("/")).resolve()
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


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 4173), Handler).serve_forever()
