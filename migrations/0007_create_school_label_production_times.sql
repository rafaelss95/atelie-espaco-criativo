CREATE TABLE school_label_production_times (
  slug TEXT NOT NULL REFERENCES school_labels (slug),
  minimum_quantity INTEGER NOT NULL CHECK (minimum_quantity > 0),
  business_days INTEGER NOT NULL CHECK (business_days > 0),
  PRIMARY KEY (slug, minimum_quantity)
);

INSERT INTO school_label_production_times (slug, minimum_quantity, business_days) VALUES
  ('kit-maternal', 1, 3),
  ('kit-basico', 1, 3),
  ('kit-ideal', 1, 3),
  ('kit-completo', 1, 3),
  ('adesivo-de-vinil', 1, 3),
  ('chaveiro', 1, 3),
  ('cartela-avulsa', 1, 3),
  ('cartela-avulsa-mista', 1, 3);
