CREATE TABLE coupons (
  code TEXT PRIMARY KEY NOT NULL,
  discount_percentage INTEGER NOT NULL CHECK (discount_percentage BETWEEN 1 AND 100),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
);

INSERT INTO coupons (code, discount_percentage, is_active)
VALUES ('BEMVINDO', 5, 1);
