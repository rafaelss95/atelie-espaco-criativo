CREATE TABLE school_labels (
  slug TEXT PRIMARY KEY NOT NULL,
  description TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  items_json TEXT NOT NULL,
  name TEXT NOT NULL,
  options_json TEXT NOT NULL DEFAULT '[]',
  picture_alt TEXT NOT NULL,
  picture_name TEXT NOT NULL,
  price_in_reais REAL NOT NULL CHECK (price_in_reais > 0),
  sort_order INTEGER NOT NULL
);

INSERT INTO school_labels (slug, description, items_json, name, options_json, picture_alt, picture_name, price_in_reais, sort_order) VALUES
  ('kit-maternal', 'Todo em vinil lavável, ideal para itens laváveis.', '["6 etiquetas G (6x8 cm) para caderno, livro e pasta plástica","8 etiquetas M (4x5 cm) para itens laváveis","20 etiquetas P (2x5 cm) para itens laváveis","1 chaveirinho quadrado (4x4 cm)"]', 'Kit Maternal', '[]', 'Etiquetas G, M e P e chaveirinho com o tema capivara', 'nursery-kit', 34.9, 0),
  ('kit-basico', 'Opção básica para identificar o essencial. Em papel fotográfico gloss, para itens que não são laváveis.', '["12 etiquetas G (6x8 cm) para caderno, livro e pasta plástica","12 etiquetas M (4x5 cm) para cola, régua e borracha","30 etiquetas P (2x5 cm) para lápis, canetinhas e tesoura","1 chaveirinho quadrado (4x4 cm)"]', 'Kit 1 Básico', '[]', 'Etiquetas G, M e P e chaveirinho com o tema capivara', 'basic-kit', 32.9, 1),
  ('kit-ideal', 'Quantidade ideal para a rotina escolar. Em papel fotográfico gloss, para itens que não são laváveis.', '["14 etiquetas G (6x8 cm) para caderno, livro e pasta plástica","24 etiquetas M (4x5 cm) para cola, régua e borracha","40 etiquetas P (2x5 cm) para lápis, canetinhas e tesoura","1 chaveirinho quadrado (4x4 cm)"]', 'Kit 2 Ideal', '[]', 'Etiquetas G, M e P e chaveirinho com o tema capivara', 'ideal-kit', 43.9, 2),
  ('kit-completo', 'Pensado para não faltar nada ao longo do ano letivo. Em papel fotográfico gloss, para itens que não são laváveis.', '["20 etiquetas G (6x8 cm) para caderno, livro e pasta plástica","30 etiquetas M (4x5 cm) para cola, régua e borracha","76 etiquetas P (2x5 cm) para lápis, canetinhas e tesoura","2 chaveirinhos quadrados (4x4 cm)"]', 'Kit 3 Completo', '[]', 'Etiquetas G, M e P e dois chaveirinhos com o tema capivara', 'complete-kit', 57.9, 3),
  ('cartela-avulsa', 'Uma cartela no tamanho que você precisa, em papel fotográfico ou em vinil lavável.', '["G (6x8 cm): 8 etiquetas para caderno, livro e pasta plástica","M (4x5 cm): 15 etiquetas para cola, régua e borracha","P (2x5 cm): 40 etiquetas para lápis, canetinhas e tesoura"]', 'Cartela avulsa', '[{"choices":[{"label":"Papel fotográfico","priceInReais":18},{"label":"Vinil lavável","priceInReais":28}],"kind":"material"},{"choices":[{"label":"8 etiquetas G"},{"label":"15 etiquetas M"},{"label":"40 etiquetas P"}],"kind":"size"}]', 'Cartelas de etiquetas G, M e P com o tema capivara', 'single-sheet', 18, 4),
  ('adesivo-de-vinil', 'Para garrafas, vasilhas e outros itens laváveis.', '["Adesivo em vinil lavável (4x4 cm)"]', 'Adesivo de vinil', '[{"choices":[{"label":"2 unidades","priceInReais":7},{"label":"5 unidades","priceInReais":14}],"kind":"quantity"}]', 'Adesivo de vinil com o tema capivara sobre água', 'vinyl-sticker', 7, 5),
  ('chaveiro', 'Chaveiro personalizado, ideal para etiquetar a mochila.', '["1 chaveiro quadrado (4x4 cm)"]', 'Chaveiro avulso', '[]', 'Chaveiro quadrado com o tema capivara', 'keychain', 8, 6),
  ('colecao-aluninhos', 'Criamos um bonequinho exclusivo, com características que lembram seu pequeno, podendo incluir a fardinha do colégio, o penteado e outros detalhes especiais. O valor é o da criação do mascotinho.', '["Você escolhe o tema que desejar","Criamos um mascotinho personalizado inspirado na sua criança","O personagem pode ser usado em todos os modelos e tamanhos de etiquetas"]', 'Coleção Aluninhos', '[]', 'Duas etiquetas com bonequinhos de uniforme escolar', 'student-collection', 28, 7);
