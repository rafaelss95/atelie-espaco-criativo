UPDATE products
SET description = REPLACE(description, '&amp;', '&')
WHERE description LIKE '%&amp;%';
