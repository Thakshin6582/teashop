USE teashop_db;

INSERT INTO categories (name, slug, description, image_url) VALUES
  ('Green Tea', 'green-tea', 'Fresh and quietly uplifting', 'photo-1515823064-d6e0c04616a7'),
  ('Black Tea', 'black-tea', 'Bold, bright beginnings', 'photo-1576092768241-dec231879fc3'),
  ('Herbal Tea', 'herbal-tea', 'A moment to unwind', 'photo-1563911892437-1feda0179e1b'),
  ('Masala Chai', 'masala-chai', 'Warmth in every cup', 'photo-1544787219-7f47ccb76574')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  description = VALUES(description),
  image_url = VALUES(image_url),
  is_active = TRUE;

SET @green_tea_id = (SELECT id FROM categories WHERE slug = 'green-tea');
SET @black_tea_id = (SELECT id FROM categories WHERE slug = 'black-tea');
SET @herbal_tea_id = (SELECT id FROM categories WHERE slug = 'herbal-tea');
SET @masala_chai_id = (SELECT id FROM categories WHERE slug = 'masala-chai');

INSERT INTO products (
  category_id, name, slug, kind, description, detail, ingredients, brew,
  price, stock_quantity, rating, tag, image
) VALUES
  (@black_tea_id, 'Assam Gold', 'assam-gold', 'Black tea',
   'A malty, full-bodied breakfast tea with a honeyed finish.',
   'Warming, beautifully bold and never bitter.',
   '100% single-origin Assam black tea.', '1 tsp · 95°C · 3–4 min',
   520, 48, 4.9, 'Bestseller', 'photo-1576092768241-dec231879fc3'),
  (@green_tea_id, 'Jade No. 04', 'jade-no-04', 'Green tea',
   'Fresh-cut grass, soft umami and a clean, gentle finish.',
   'A graceful green tea that rewards a slower pour.',
   '100% organic green tea leaves.', '1 tsp · 80°C · 2 min',
   640, 36, 4.9, 'Organic', 'photo-1515823064-d6e0c04616a7'),
  (@masala_chai_id, 'House Chai', 'house-chai', 'Spiced black tea',
   'A cosy, slow-crafted blend of tea and warming spices.',
   'A strong Assam base with real cardamom, cinnamon, ginger and clove.',
   'Assam black tea, cardamom, cinnamon, ginger, clove, black pepper.',
   '1 tsp · simmer with milk · 5 min',
   490, 60, 4.9, 'Customer favourite', 'photo-1544787219-7f47ccb76574'),
  (@herbal_tea_id, 'Soft Evening', 'soft-evening', 'Herbal infusion',
   'Chamomile and lavender for your end-of-day exhale.',
   'A caffeine-free blend made for the quiet part of your day.',
   'Chamomile, lemon balm, lavender.', '1 tbsp · 95°C · 5 min',
   560, 42, 4.8, 'Caffeine free', 'photo-1563911892437-1feda0179e1b')
ON DUPLICATE KEY UPDATE
  category_id = VALUES(category_id),
  name = VALUES(name),
  kind = VALUES(kind),
  description = VALUES(description),
  detail = VALUES(detail),
  ingredients = VALUES(ingredients),
  brew = VALUES(brew),
  price = VALUES(price),
  stock_quantity = VALUES(stock_quantity),
  rating = VALUES(rating),
  tag = VALUES(tag),
  image = VALUES(image),
  is_active = TRUE;

INSERT INTO coupons (
  code, description, discount_type, discount_value,
  minimum_order, maximum_discount, is_active
) VALUES
  ('WELCOME10', '10% off eligible orders', 'percentage', 10, 500, 300, TRUE),
  ('TEA99', '₹99 off eligible orders', 'fixed', 99, 1000, 99, TRUE)
ON DUPLICATE KEY UPDATE
  description = VALUES(description),
  discount_type = VALUES(discount_type),
  discount_value = VALUES(discount_value),
  minimum_order = VALUES(minimum_order),
  maximum_discount = VALUES(maximum_discount),
  is_active = TRUE;
