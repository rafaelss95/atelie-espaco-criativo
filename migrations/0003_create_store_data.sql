CREATE TABLE categories (
  id TEXT PRIMARY KEY NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  label TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

INSERT INTO categories (id, label, sort_order) VALUES
  ('aniversario', 'Aniversário', 0),
  ('batizado', 'Batizado', 1),
  ('cha-revelacao', 'Chá Revelação', 2),
  ('kit-montagem', 'Kit Montagem', 3),
  ('lembrancinhas', 'Lembrancinhas', 4);

CREATE TABLE feedbacks (
  id INTEGER PRIMARY KEY NOT NULL,
  city TEXT NOT NULL,
  country_division TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  name TEXT NOT NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  sort_order INTEGER NOT NULL,
  text TEXT NOT NULL
);

INSERT INTO feedbacks (city, country_division, name, product_name, quantity, rating, sort_order, text) VALUES
  ('Itabaiana', 'SE', 'Caio', 'Combo mesa', 24, 5, 0, 'Ficou do jeito que a gente pediu.'),
  ('Porto Alegre', 'RS', 'Maria Luiza de Souza', 'Kit festa', 36, 5, 1, 'Mandei umas fotos da festa da prima e falei que queria rosa, mas sem parecer tudo igual. A equipe devolveu a arte com o nome da Olivia já na sacolinha, e a gente ajustou um detalhe antes de produzir. As crianças não largaram o kit.'),
  ('Rio de Janeiro', 'RJ', 'Diego', 'Sacolinhas', 40, 5, 2, 'Os nomes vieram certos.'),
  ('Ribeirão Preto', 'SP', 'Ana Clara Mendes', 'Caixa de padrinhos', 30, 5, 3, 'Eu tinha medo de errar o versículo da caixa. Eles mandaram a arte antes de produzir e ainda perguntaram se o dourado podia ser mais fechado. Ficou discreto, do jeito da igreja.'),
  ('Belo Horizonte', 'MG', 'João', 'Tubete', 30, 5, 4, 'Pedido simples, sem enrolação.'),
  ('Brasília', 'DF', 'Lúcia Pacheco', 'Chá revelação', 24, 5, 5, 'A revelação era na festa, então pedi uma arte azul e outra rosa. Eles deixaram as duas separadas e eu avisei qual usar. As caixinhas vieram com o nome certo.'),
  ('Goiânia', 'GO', 'Pedro Henrique', 'Lousa mágica', 15, 5, 6, 'Meu filho desenhou em cima na hora. A tinta saiu fácil, como tinham dito.'),
  ('Belém', 'PA', 'Marina Duarte', 'Kit cineminha', 20, 5, 7, 'Ficou a cara da festa.'),
  ('Aracaju', 'SE', 'Helena', 'Caixa de padrinhos', 12, 5, 8, 'Pedi a caixa de padrinhos da afilhada com o versículo que a madrinha escolheu. Explicaram com clareza o que dava para personalizar, e a caixa chegou com a data da missa impressa.');

CREATE TABLE promotion_rules (
  id TEXT PRIMARY KEY NOT NULL,
  ends_at TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  scope_kind TEXT NOT NULL CHECK (scope_kind IN ('all', 'allExcept', 'categories', 'only')),
  scope_values_json TEXT,
  starts_at TEXT,
  type TEXT NOT NULL CHECK (type IN ('percentage', 'fixedAmount')),
  value REAL NOT NULL CHECK (value > 0)
);

INSERT INTO promotion_rules (id, is_active, scope_kind, type, value)
VALUES ('site-wide-5', 1, 'all', 'percentage', 5);

CREATE TABLE shipping_regions (
  id TEXT PRIMARY KEY NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  label TEXT NOT NULL,
  maximum_postal_code INTEGER NOT NULL CHECK (maximum_postal_code >= minimum_postal_code),
  minimum_postal_code INTEGER NOT NULL CHECK (minimum_postal_code >= 0),
  sort_order INTEGER NOT NULL
);

INSERT INTO shipping_regions (id, label, minimum_postal_code, maximum_postal_code, sort_order) VALUES
  ('BAHIA', 'Bahia', 40000000, 48999999, 0),
  ('CENTRAL_WEST', 'Centro-Oeste', 70000000, 79999999, 1),
  ('MINAS_GERAIS', 'Minas Gerais', 30000000, 39999999, 2),
  ('NORTHEAST_COAST', 'Nordeste litorâneo', 50000000, 59999999, 3),
  ('NORTH_NORTHEAST', 'Norte e Nordeste', 60000000, 69999999, 4),
  ('PARANA_SANTA_CATARINA', 'Paraná e Santa Catarina', 80000000, 89999999, 5),
  ('RIO_ESPIRITO_SANTO', 'Rio de Janeiro e Espírito Santo', 20000000, 29999999, 6),
  ('RIO_GRANDE_DO_SUL', 'Rio Grande do Sul', 90000000, 99999999, 7),
  ('SAO_PAULO', 'São Paulo', 1000000, 19999999, 8),
  ('SERGIPE', 'Sergipe', 49000000, 49999999, 9);
