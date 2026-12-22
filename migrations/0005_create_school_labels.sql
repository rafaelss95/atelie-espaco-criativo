CREATE TABLE school_labels (
  slug TEXT PRIMARY KEY NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('collection', 'keychain', 'kit', 'sheet', 'sticker')),
  description TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  items_heading TEXT NOT NULL,
  items_json TEXT NOT NULL,
  material TEXT,
  material_use TEXT,
  name TEXT NOT NULL,
  options_json TEXT NOT NULL DEFAULT '[]',
  original_price_in_reais REAL CHECK (original_price_in_reais > price_in_reais),
  picture_alt TEXT NOT NULL,
  picture_name TEXT NOT NULL,
  picture_note TEXT,
  price_in_reais REAL NOT NULL CHECK (price_in_reais > 0),
  price_label TEXT,
  sort_order INTEGER NOT NULL,
  tone TEXT NOT NULL CHECK (tone IN ('pink', 'green', 'teal', 'yellow'))
);

INSERT INTO school_labels (slug, category, description, items_heading, items_json, material, material_use, name, options_json, original_price_in_reais, picture_alt, picture_name, price_in_reais, price_label, sort_order, tone) VALUES
  ('kit-maternal', 'kit', 'Adesivos personalizados com nome, sobrenome e turma.', 'O que vem no kit', '[{"count":6,"mark":"G","title":"unidades da etiqueta G"},{"count":8,"mark":"M","title":"unidades da etiqueta M"},{"count":20,"mark":"P","title":"unidades da etiqueta P"},{"size":"Quadrado, 4x4 cm","title":"Na compra deste kit, você ganha um chaveirinho de brinde."}]', 'Todo em vinil lavável', 'Ideal para itens laváveis', 'Kit Maternal', '[]', 38.5, 'Foto de etiquetas com dinossauro e um chaveiro, de um pedido da loja', 'nursery-kit', 34.9, 'Por apenas', 0, 'pink'),
  ('kit-basico', 'kit', 'Opção básica para identificar o essencial.', 'O que vem no kit', '[{"count":11,"mark":"G","title":"unidades da etiqueta G"},{"count":12,"mark":"M","title":"unidades da etiqueta M"},{"count":30,"mark":"P","title":"unidades da etiqueta P"},{"size":"Quadrado, 4x4 cm","title":"Na compra deste kit, você ganha um chaveirinho de brinde."}]', 'Papel fotográfico gloss', 'Para itens que não são laváveis', 'Kit 1 - Básico', '[]', 36.5, 'Foto de etiquetas com unicórnio e um chaveiro, de um pedido da loja', 'basic-kit', 32.9, 'Por apenas', 1, 'teal'),
  ('kit-ideal', 'kit', 'Quantidade ideal para a rotina escolar.', 'O que vem no kit', '[{"count":13,"mark":"G","title":"unidades da etiqueta G"},{"count":21,"mark":"M","title":"unidades da etiqueta M"},{"count":40,"mark":"P","title":"unidades da etiqueta P"},{"size":"Quadrado, 4x4 cm","title":"Na compra deste kit, você ganha um chaveirinho de brinde."}]', 'Papel fotográfico gloss', 'Para itens que não são laváveis', 'Kit 2 - Ideal', '[]', 48.5, 'Foto de etiquetas do Sonic e um chaveiro, de um pedido da loja', 'ideal-kit', 43.9, 'Por apenas', 2, 'yellow'),
  ('kit-completo', 'kit', 'Pensado para não faltar nada ao longo do ano letivo.', 'O que vem no kit', '[{"count":20,"mark":"G","title":"unidades da etiqueta G"},{"count":32,"mark":"M","title":"unidades da etiqueta M"},{"count":60,"mark":"P","title":"unidades da etiqueta P"},{"size":"Quadrados, 4x4 cm","title":"Na compra deste kit, você ganha dois chaveirinhos de brinde."}]', 'Papel fotográfico gloss', 'Para itens que não são laváveis', 'Kit 3 - Completo', '[]', 63.9, 'Foto de etiquetas rosa com cachorrinhas e dois chaveiros, de um pedido da loja', 'complete-kit', 57.9, 'Por apenas', 3, 'green'),
  ('adesivo-de-vinil', 'sticker', 'Para garrafas, vasilhas.', 'Detalhes', '[{"size":"4x4 cm","title":"Adesivo em vinil lavável"}]', 'Vinil lavável', NULL, 'Adesivo vinil', '[{"choices":[{"label":"2 unidades","originalPriceInReais":7.9,"priceInReais":7},{"label":"5 unidades","originalPriceInReais":15.5,"priceInReais":14}],"kind":"quantity"}]', 7.9, 'Exemplo de adesivo redondo com o nome Helena e desenho de capivara', 'vinyl-sticker', 7, NULL, 4, 'teal'),
  ('chaveiro', 'keychain', 'Chaveiro personalizado, ideal para etiquetar a mochila.', 'Detalhes', '[{"size":"4x4 cm","title":"1 chaveiro quadrado"}]', 'Acrílico', NULL, 'Chaveiro', '[]', 8.9, 'Exemplo de chaveiro quadrado com o nome Helena e desenho de capivara', 'keychain', 8, NULL, 5, 'yellow'),
  ('cartela-avulsa', 'sheet', 'Escolha o tamanho das etiquetas e o material.', 'Quantidade de cada tamanho', '[{"count":8,"mark":"G","title":"unidades da etiqueta G"},{"count":20,"mark":"M","title":"unidades da etiqueta M"},{"count":40,"mark":"P","title":"unidades da etiqueta P"}]', 'Papel fotográfico gloss ou vinil lavável', NULL, 'Cartela avulsa', '[{"choices":[{"label":"Papel fotográfico","originalPriceInReais":14.9,"priceInReais":13.5},{"label":"Vinil lavável","originalPriceInReais":25.9,"priceInReais":23.5}],"kind":"material"},{"choices":[{"label":"8 etiquetas G"},{"label":"20 etiquetas M"},{"label":"40 etiquetas P"}],"kind":"size"}]', 14.9, 'Mão segurando quatro cartelas de etiquetas com temas e nomes diferentes', 'loose-sheet', 13.5, NULL, 6, 'pink'),
  ('cartela-avulsa-mista', 'sheet', 'Os tamanhos G, M e P juntos na mesma cartela.', 'O que vem na cartela', '[{"count":4,"mark":"G","title":"unidades da etiqueta G"},{"count":6,"mark":"M","title":"unidades da etiqueta M"},{"count":8,"mark":"P","title":"unidades da etiqueta P"}]', 'Papel fotográfico gloss ou vinil lavável', NULL, 'Cartela avulsa mista', '[{"choices":[{"label":"Papel fotográfico","originalPriceInReais":14.9,"priceInReais":13.5},{"label":"Vinil lavável","originalPriceInReais":25.9,"priceInReais":23.5}],"kind":"material"}]', 14.9, 'Parte de uma cartela com etiquetas de tamanhos diferentes, com a foto de um menino de mochila', 'mixed-sheet', 13.5, NULL, 7, 'yellow'),
  ('colecao-aluninhos', 'collection', 'Criamos um bonequinho exclusivo, com características que lembram seu pequeno, podendo incluir a fardinha do colégio, penteado e outros detalhes especiais.', 'Como funciona?', '[{"mark":"1","title":"Você escolhe o tema que desejar."},{"mark":"2","title":"Criamos um mascotinho personalizado inspirado na sua criança."},{"mark":"3","title":"O personagem poderá ser utilizado em todos os modelos e tamanhos de etiquetas."},{"mark":"4","title":"Depois de criado, ele poderá fazer parte de toda a coleção de etiquetas do seu pequeno!"}]', NULL, NULL, 'Coleção Aluninhos', '[]', 30.9, 'Exemplo de duas etiquetas com mascotinho: uma menina de cabelo cacheado e um menino de mochila', 'student-collection', 28, 'Valor da criação do mascotinho', 8, 'green');

UPDATE school_labels SET picture_note = 'Foto ilustrativa' WHERE slug IN ('cartela-avulsa', 'cartela-avulsa-mista');
