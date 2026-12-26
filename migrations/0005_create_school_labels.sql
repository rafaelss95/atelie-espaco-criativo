CREATE TABLE school_labels (
  slug TEXT PRIMARY KEY NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('keychain', 'kit', 'sheet', 'sticker')),
  description TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  items_heading TEXT,
  items_json TEXT NOT NULL,
  material TEXT NOT NULL,
  material_use TEXT NOT NULL,
  name TEXT NOT NULL,
  options_json TEXT NOT NULL DEFAULT '[]',
  original_price_in_reais REAL CHECK (original_price_in_reais > price_in_reais),
  picture_alt TEXT NOT NULL,
  picture_name TEXT NOT NULL,
  price_in_reais REAL NOT NULL CHECK (price_in_reais > 0),
  sort_order INTEGER NOT NULL
);

INSERT INTO school_labels (slug, category, description, items_heading, items_json, material, material_use, name, options_json, original_price_in_reais, picture_alt, picture_name, price_in_reais, sort_order) VALUES
  ('kit-maternal', 'kit', 'Ideal para identificar tudo com nome, sobrenome e turma.', 'Conteúdo', '[{"count":20,"mark":"P","title":"unidades"},{"count":8,"mark":"M","title":"unidades"},{"count":6,"mark":"G","title":"unidades"},{"size":"Quadrado, 4x4 cm","title":"Na compra deste kit, você ganha um chaveirinho de brinde."}]', 'Todo em vinil lavável', 'Ideal para itens laváveis', 'Kit Maternal', '[]', 38.5, 'Foto de etiquetas com dinossauro e um chaveirinho, de um pedido da loja', 'nursery-kit', 34.9, 0),
  ('kit-basico', 'kit', 'Ideal para identificar o essencial.', 'Conteúdo', '[{"count":30,"mark":"P","title":"unidades"},{"count":12,"mark":"M","title":"unidades"},{"count":11,"mark":"G","title":"unidades"},{"size":"Quadrado, 4x4 cm","title":"Na compra deste kit, você ganha um chaveirinho de brinde."}]', 'Papel fotográfico gloss', 'Ideal para itens não laváveis', 'Kit Básico', '[]', 36.5, 'Foto de etiquetas com unicórnio e um chaveirinho, de um pedido da loja', 'basic-kit', 32.9, 1),
  ('kit-ideal', 'kit', 'Ideal para a rotina escolar.', 'Conteúdo', '[{"count":40,"mark":"P","title":"unidades"},{"count":21,"mark":"M","title":"unidades"},{"count":13,"mark":"G","title":"unidades"},{"size":"Quadrado, 4x4 cm","title":"Na compra deste kit, você ganha um chaveirinho de brinde."}]', 'Papel fotográfico gloss', 'Ideal para itens não laváveis', 'Kit Ideal', '[]', 48.5, 'Foto de etiquetas do Sonic e um chaveirinho, de um pedido da loja', 'ideal-kit', 43.9, 2),
  ('kit-completo', 'kit', 'Ideal para não faltar nada ao longo do ano letivo.', 'Conteúdo', '[{"count":60,"mark":"P","title":"unidades"},{"count":32,"mark":"M","title":"unidades"},{"count":20,"mark":"G","title":"unidades"},{"count":2,"size":"Quadrados, 4x4 cm","title":"Na compra deste kit, você ganha dois chaveirinhos de brinde."}]', 'Papel fotográfico gloss', 'Ideal para itens não laváveis', 'Kit Completo', '[]', 63.9, 'Foto de etiquetas rosa com cachorrinhas e dois chaveirinhos, de um pedido da loja', 'complete-kit', 57.9, 3),
  ('adesivo-de-vinil', 'sticker', 'Ideal para copos, garrafas e vasilhas.', NULL, '[]', 'Vinil lavável, 4x4 cm', 'Ideal para copos, garrafas e vasilhas', 'Adesivo vinil', '[{"choices":[{"count":2,"label":"2 unidades","originalPriceInReais":7.9,"priceInReais":7},{"count":5,"label":"5 unidades","originalPriceInReais":15.5,"priceInReais":14}],"kind":"quantity"}]', 7.9, 'Exemplo de adesivo redondo com o nome Helena e desenho de capivara', 'vinyl-sticker', 7, 4),
  ('chaveiro', 'keychain', 'Ideal para estojos, lancheiras e mochilas.', NULL, '[]', 'Quadrado em acrílico, 4x4 cm', 'Ideal para estojos, lancheiras e mochilas', 'Chaveiro', '[]', 8.9, 'Exemplo de chaveiro quadrado com o nome Helena e desenho de capivara', 'keychain', 8, 5),
  ('cartela-avulsa', 'sheet', 'Escolha o tamanho das etiquetas e o material.', 'Quantidade de cada tamanho', '[{"count":40,"mark":"P","title":"unidades"},{"count":20,"mark":"M","title":"unidades"},{"count":8,"mark":"G","title":"unidades"}]', 'Papel fotográfico ou vinil lavável', 'Escolha o material e o tamanho', 'Cartela avulsa', '[{"choices":[{"label":"Papel fotográfico","originalPriceInReais":16.5,"priceInReais":15,"use":"Ideal para\nitens não laváveis."},{"isWashable":true,"label":"Vinil lavável","originalPriceInReais":21.9,"priceInReais":20,"use":"Ideal para\nitens laváveis."}],"kind":"material"},{"choices":[{"label":"40 unidades","mark":"P"},{"label":"20 unidades","mark":"M"},{"label":"8 unidades","mark":"G"}],"kind":"size"}]', 16.5, 'Mão segurando quatro cartelas de etiquetas com temas e nomes diferentes', 'loose-sheet', 15, 6),
  ('cartela-avulsa-mista', 'sheet', 'Os tamanhos P, M e G juntos na mesma cartela.', 'Conteúdo', '[{"count":8,"mark":"P","title":"unidades"},{"count":6,"mark":"M","title":"unidades"},{"count":4,"mark":"G","title":"unidades"}]', 'Papel fotográfico ou vinil lavável', 'P, M e G juntos na mesma cartela', 'Cartela avulsa mista', '[{"choices":[{"label":"Papel fotográfico","originalPriceInReais":19.9,"priceInReais":18,"use":"Ideal para\nitens não laváveis."},{"isWashable":true,"label":"Vinil lavável","originalPriceInReais":21.9,"priceInReais":20,"use":"Ideal para\nitens laváveis."}],"kind":"material"}]', 19.9, 'Mão segurando uma cartela com etiquetas de tamanhos diferentes, com a foto de um menino de mochila', 'mixed-sheet', 18, 7);

CREATE TABLE school_label_extras (
  slug TEXT PRIMARY KEY NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  name TEXT NOT NULL,
  picture_alt TEXT NOT NULL,
  price_in_reais REAL NOT NULL CHECK (price_in_reais > 0)
);

INSERT INTO school_label_extras (slug, name, picture_alt, price_in_reais) VALUES
  ('aluninho', 'Aluninho', 'Exemplo de duas etiquetas com mascotinho: uma menina de cabelo cacheado e um menino de mochila', 28);
