DROP TABLE feedbacks;

CREATE TABLE feedbacks (
  id INTEGER PRIMARY KEY NOT NULL,
  city TEXT,
  country_division TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  name TEXT NOT NULL,
  product_name TEXT,
  quantity INTEGER CHECK (quantity > 0),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  sort_order INTEGER NOT NULL,
  text TEXT NOT NULL
);

INSERT INTO feedbacks (id, name, rating, sort_order, text) VALUES
  (1, 'Cliente do Ateliê', 5, 0, 'Quanta perfeição no meu pedido. 😍😍 Chegaram todos bem embalados e com toda delicadeza e cuidado. Muito obrigada. Até a próxima festinha 🩷🩷'),
  (2, 'Cliente do Ateliê', 5, 1, 'Ficaram lindos. Mesmo sendo de última hora, você me entregou essa perfeição. Muito obrigada.'),
  (3, 'Cliente do Ateliê', 5, 2, 'Apaixonada, muito bem feito, mandou brinde, amei muito! Entregou super rápido, enviou no dia seguinte!!'),
  (4, 'Cliente do Ateliê', 5, 3, 'Eu amei tudo, está impecável 🥹🥹🥹🥹🥹🥹🥹 Parabéns!'),
  (5, 'Cliente do Ateliê', 5, 4, 'Já recebi e super ameiiii! Atendimento maravilhoso e muito dedicada ao que faz. Tudo muito bem embalado. Ameiii muito, primeira vez de muitas 😍😍😍'),
  (6, 'Cliente do Ateliê', 5, 5, 'Muitíssimo obrigada! Estava tudo lindo e impecável.'),
  (7, 'Cliente do Ateliê', 5, 6, 'Oi, Mimi! Chegaram e são lindos e perfeitos. 😍😍😍😍😍 Parabéns pelo trabalho impecável. Eu quero pedir mais umas 5 de cada.'),
  (8, 'Cliente do Ateliê', 5, 7, 'As fotos dos personalizados na festa! Parabéns pelo seu trabalho! Tudo lindo 🫶😍'),
  (9, 'Cliente do Ateliê', 5, 8, 'Tudo muito perfeito, um acabamento impecável. Eu amei de coração. Parabéns pelo seu trabalho ❤️'),
  (10, 'Cliente do Ateliê', 5, 9, 'Maravilhosa 😍👏🏻❤️ Linda, perfeita! 😻 Belíssimo trabalho 👏🏻😍❤️');
