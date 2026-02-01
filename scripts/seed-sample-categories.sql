-- Seed sample hierarchical categories for fishing equipment

-- Insert main categories
INSERT INTO main_category (name_bg, description_bg, sort_order) VALUES
('Вакна за риболов', 'Всички видове вакна за риболов', 1),
('Въдици', 'Всички видове въдици', 2),
('Макари за риболов', 'Всички видове макари', 3),
('Примамки', 'Изкуствени примамки', 4),
('Аксесоари за риболов', 'Различни аксесоари', 5)
ON CONFLICT (name_bg) DO NOTHING;

-- Insert sub categories for "Вакна за риболов"
INSERT INTO sub_category (main_category_id, name_bg, description_bg, sort_order)
SELECT id, 'Монтажи и подови за риболов', 'Монтажи за различни видове риболов', 1
FROM main_category WHERE name_bg = 'Вакна за риболов'
ON CONFLICT (main_category_id, name_bg) DO NOTHING;

INSERT INTO sub_category (main_category_id, name_bg, description_bg, sort_order)
SELECT id, 'Изкуствени примамки', 'Различни изкуствени примамки', 2
FROM main_category WHERE name_bg = 'Вакна за риболов'
ON CONFLICT (main_category_id, name_bg) DO NOTHING;

INSERT INTO sub_category (main_category_id, name_bg, description_bg, sort_order)
SELECT id, 'Кепове и жаварници за фидер', 'Специализирани аксесоари за фидер', 3
FROM main_category WHERE name_bg = 'Вакна за риболов'
ON CONFLICT (main_category_id, name_bg) DO NOTHING;

-- Insert sub-sub categories with placeholder images
INSERT INTO sub_sub_category (sub_category_id, name_bg, description_bg, image, sort_order)
SELECT sc.id, 'Комплекти за риболов на шаран', 'Пълни комплекти за шарански риболов', '/placeholder.svg?height=200&width=200', 1
FROM sub_category sc
JOIN main_category mc ON sc.main_category_id = mc.id
WHERE mc.name_bg = 'Вакна за риболов' AND sc.name_bg = 'Монтажи и подови за риболов'
ON CONFLICT (sub_category_id, name_bg) DO NOTHING;

INSERT INTO sub_sub_category (sub_category_id, name_bg, description_bg, image, sort_order)
SELECT sc.id, 'Комплекти за фидер риболов', 'Специални комплекти за фидер', '/placeholder.svg?height=200&width=200', 2
FROM sub_category sc
JOIN main_category mc ON sc.main_category_id = mc.id
WHERE mc.name_bg = 'Вакна за риболов' AND sc.name_bg = 'Монтажи и подови за риболов'
ON CONFLICT (sub_category_id, name_bg) DO NOTHING;

INSERT INTO sub_sub_category (sub_category_id, name_bg, description_bg, image, sort_order)
SELECT sc.id, 'Комплекти за риболов на сом', 'Здрави комплекти за сомски риболов', '/placeholder.svg?height=200&width=200', 3
FROM sub_category sc
JOIN main_category mc ON sc.main_category_id = mc.id
WHERE mc.name_bg = 'Вакна за риболов' AND sc.name_bg = 'Монтажи и подови за риболов'
ON CONFLICT (sub_category_id, name_bg) DO NOTHING;

INSERT INTO sub_sub_category (sub_category_id, name_bg, description_bg, image, sort_order)
SELECT sc.id, 'Комплекти за риболов на плувка', 'Комплекти за класически риболов', '/placeholder.svg?height=200&width=200', 4
FROM sub_category sc
JOIN main_category mc ON sc.main_category_id = mc.id
WHERE mc.name_bg = 'Вакна за риболов' AND sc.name_bg = 'Монтажи и подови за риболов'
ON CONFLICT (sub_category_id, name_bg) DO NOTHING;

INSERT INTO sub_sub_category (sub_category_id, name_bg, description_bg, image, sort_order)
SELECT sc.id, 'Комплекти за морски риболов', 'Специални комплекти за морски условия', '/placeholder.svg?height=200&width=200', 5
FROM sub_category sc
JOIN main_category mc ON sc.main_category_id = mc.id
WHERE mc.name_bg = 'Вакна за риболов' AND sc.name_bg = 'Монтажи и подови за риболов'
ON CONFLICT (sub_category_id, name_bg) DO NOTHING;
