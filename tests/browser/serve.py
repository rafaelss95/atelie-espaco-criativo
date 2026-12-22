#!/usr/bin/env python3
import json
import sqlite3
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock
from urllib.parse import unquote

PROJECT_ROOT = Path(__file__).resolve().parents[2]
ROOT = PROJECT_ROOT / "dist"
REDIRECTS = {
    "/produtos/kit-colorir": "/produtos/kit-de-colorir.html",
    "/produtos/kit-colorir.html": "/produtos/kit-de-colorir.html",
}
REVIEW = b'<script src="/local/review.js" data-atelie-review="local"></script>'
PRODUCT_DATABASE = sqlite3.connect(":memory:", check_same_thread=False)
PRODUCT_DATABASE.row_factory = sqlite3.Row
DATABASE_LOCK = Lock()
for migration in sorted((PROJECT_ROOT / "migrations").glob("*.sql")):
    PRODUCT_DATABASE.executescript(migration.read_text())


def record_of(query, values=()):
    return next(iter(records_of(query, values)), None)


def records_of(query, values=()):
    with DATABASE_LOCK:
        return PRODUCT_DATABASE.execute(query, values).fetchall()


def product_record(row):
    product = dict(row)
    return {
        "categoryId": product["category_id"],
        "description": product["description"],
        "differential": product["differential"],
        "dimensionsInCentimeters": json.loads(product["dimensions_json"]),
        "finishing": product["finishing"],
        "id": product["id"],
        "images": json.loads(product["images_json"]),
        "includes": product["includes"],
        "isFeatured": bool(product["is_featured"]),
        "pagePath": product["page_path"],
        "pieceMix": json.loads(product["piece_mix_json"]) if product["piece_mix_json"] else None,
        "piecePriceInReais": product["piece_price_in_reais"],
        "routeSlug": product["route_slug"],
        "title": product["title"],
        "weightInGramsPerPiece": product["weight_in_grams_per_piece"],
    }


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
        if clean == "/api/products" or clean.startswith("/api/products/"):
            self._send_product_api(clean)
            return
        if clean == "/api/categories":
            rows = records_of(
                "SELECT id, label FROM categories WHERE is_active = 1 ORDER BY sort_order, id"
            )
            self._send_json({"categories": [dict(row) for row in rows]}, 200)
            return
        if clean == "/api/feedbacks":
            rows = records_of(
                "SELECT city, country_division AS countryDivision, name, product_name AS productName, quantity, rating, text FROM feedbacks WHERE is_active = 1 ORDER BY sort_order, id"
            )
            self._send_json({"feedbacks": [dict(row) for row in rows]}, 200)
            return
        if clean == "/api/promotions":
            rows = records_of(
                "SELECT id, ends_at AS endsAt, scope_kind AS scopeKind, scope_values_json AS scopeValuesJson, starts_at AS startsAt, type, value FROM promotion_rules WHERE is_active = 1 ORDER BY id"
            )
            promotions = []
            for row in rows:
                values = json.loads(row["scopeValuesJson"] or "[]")
                scope = {"kind": row["scopeKind"]}
                if values:
                    scope["productIds"] = values
                    scope["categoryIds"] = values
                promotions.append({"endsAt": row["endsAt"], "id": row["id"], "scope": scope, "startsAt": row["startsAt"], "type": row["type"], "value": row["value"]})
            self._send_json({"promotions": promotions}, 200)
            return
        if clean == "/api/shipping-regions":
            rows = records_of(
                "SELECT id, label, minimum_postal_code AS minimumPostalCode, maximum_postal_code AS maximumPostalCode FROM shipping_regions WHERE is_active = 1 ORDER BY sort_order, id"
            )
            self._send_json({"regions": [dict(row) for row in rows]}, 200)
            return
        if clean.startswith("/produtos/") and not clean.endswith(".html"):
            self._send_product_page(unquote(clean.removeprefix("/produtos/")))
            return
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

    def _send_product_api(self, clean):
        if clean == "/api/products":
            rows = records_of(
                "SELECT * FROM products WHERE is_active = 1 ORDER BY sort_order, title"
            )
            self._send_json({"products": [product_record(row) for row in rows]}, 200)
            return
        route_slug = clean.removeprefix("/api/products/")
        row = record_of(
            "SELECT * FROM products WHERE route_slug = ? AND is_active = 1", (route_slug,)
        )
        self._send_json({"product": product_record(row)} if row else {"product": None}, 200 if row else 404)

    def _send_product_page(self, route_slug):
        row = record_of(
            "SELECT * FROM products WHERE route_slug = ? AND is_active = 1", (route_slug,)
        )
        if not row:
            self._send_missing(route_slug)
            return
        body = (ROOT / "produtos" / "_modelo.html").read_bytes()
        body = body.replace(b'data-product-route-slug=""', f'data-product-route-slug="{route_slug}"'.encode())
        self._send_html(body, 200)

    def do_POST(self):
        if self.path == "/api/shipping-quotes":
            self.rfile.read(int(self.headers.get("Content-Length", "0")))
            self._send_json([{"price": "18.90"}, {"price": "27.50"}], 200)
            return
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
        row = record_of(
            "SELECT code, discount_percentage AS discountPercentage FROM coupons WHERE code = ? AND is_active = 1",
            (code,),
        )
        coupon = dict(row) if row else None
        body = json.dumps({"coupon": coupon}).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 4173), Handler).serve_forever()
