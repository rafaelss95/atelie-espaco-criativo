ALTER TABLE school_labels
  ADD COLUMN material_kind TEXT CHECK (material_kind IN ('acrylic', 'paper', 'vinyl'));

UPDATE school_labels SET material_kind = 'acrylic' WHERE slug = 'chaveiro';

UPDATE school_labels SET material_kind = 'paper' WHERE slug IN ('kit-basico', 'kit-completo', 'kit-ideal');

UPDATE school_labels SET material_kind = 'vinyl' WHERE slug IN ('adesivo-de-vinil', 'kit-maternal');
