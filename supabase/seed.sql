-- CareSakhi Seed Data
-- Run this AFTER running schema.sql to populate your database with initial data

-- =====================================================
-- CATEGORIES
-- =====================================================
INSERT INTO public.categories (name, icon) VALUES
    ('Menstrual Care', 'heart'),
    ('OTC Medicines', 'pill'),
    ('Personal Care', 'sparkles'),
    ('Baby Care', 'baby'),
    ('Nutrition', 'apple'),
    ('Wellness', 'activity')
ON CONFLICT DO NOTHING;

-- =====================================================
-- PRODUCTS - Menstrual Care
-- =====================================================
INSERT INTO public.products (name, brand, category, description, price, mrp, unit, min_order_qty, in_stock, stock_qty, image, tags) VALUES
    ('Whisper Ultra Clean XL+', 'Whisper', 'Menstrual Care', 'Ultra thin sanitary pads with 40% better absorption. Designed for maximum comfort during heavy flow days.', 185.00, 220.00, 'Pack of 30', 5, true, 150, 'https://images.pexels.com/photos/6941884/pexels-photo-6941884.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['bestseller', 'menstrual', 'ultra-thin']),
    ('Stayfree Secure XL', 'Stayfree', 'Menstrual Care', 'Cottony soft cover for ultimate comfort. Provides up to 8 hours protection.', 165.00, 195.00, 'Pack of 40', 5, true, 200, 'https://images.pexels.com/photos/5938258/pexels-photo-5938258.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['popular', 'menstrual', 'cottony']),
    ('Sofy Bodyfit Overnight', 'Sofy', 'Menstrual Care', 'Extra long for overnight protection. 320mm length for worry-free sleep.', 210.00, 250.00, 'Pack of 28', 3, true, 80, 'https://images.pexels.com/photos/7722858/pexels-photo-7722858.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['overnight', 'menstrual', 'extra-long']),
    ('Pee Safe Organic Pads', 'Pee Safe', 'Menstrual Care', '100% organic cotton pads. Biodegradable and eco-friendly choice.', 299.00, 350.00, 'Pack of 20', 3, true, 60, 'https://images.pexels.com/photos/8539903/pexels-photo-8539903.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['organic', 'eco-friendly', 'menstrual']),
    ('Evereve Ultra Panty Liner', 'Evereve', 'Menstrual Care', 'Ultra thin panty liners for daily freshness. Breathable and comfortable.', 120.00, 145.00, 'Pack of 40', 10, true, 180, 'https://images.pexels.com/photos/8540078/pexels-photo-8540078.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['daily-use', 'panty-liner', 'thin']);

-- =====================================================
-- PRODUCTS - OTC Medicines
-- =====================================================
INSERT INTO public.products (name, brand, category, description, price, mrp, unit, min_order_qty, in_stock, stock_qty, image, tags) VALUES
    ('Crocin Advance', 'GSK', 'OTC Medicines', 'Fast relief from headache, body ache & fever. Contains Paracetamol 500mg.', 28.00, 32.00, 'Strip of 15', 20, true, 500, 'https://images.pexels.com/photos/3683098/pexels-photo-3683098.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['essential', 'otc', 'painkiller']),
    ('Digene Antacid', 'Abbott', 'OTC Medicines', 'Quick relief from acidity, gas, and indigestion. Mint flavored.', 125.00, 145.00, 'Bottle of 200ml', 10, true, 300, 'https://images.pexels.com/photos/5699514/pexels-photo-5699514.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['antacid', 'otc', 'digestive']),
    ('Vicks VapoRub', 'P&G', 'OTC Medicines', 'Topical cough suppressant. Provides relief from cold symptoms.', 95.00, 110.00, 'Jar 50g', 15, true, 250, 'https://images.pexels.com/photos/5699475/pexels-photo-5699475.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['cold', 'otc', 'topical']),
    ('Volini Pain Relief Spray', 'Sun Pharma', 'OTC Medicines', 'Instant pain relief spray for muscle pain and sprains.', 199.00, 235.00, 'Spray 100g', 8, true, 120, 'https://images.pexels.com/photos/5699456/pexels-photo-5699456.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['pain-relief', 'muscle', 'otc']),
    ('Electral Powder', 'FDC', 'OTC Medicines', 'Oral rehydration salts for dehydration. WHO-ORS formula.', 22.00, 26.00, 'Pack of 5 sachets', 30, true, 400, 'https://images.pexels.com/photos/5699436/pexels-photo-5699436.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['ors', 'hydration', 'otc']);

-- =====================================================
-- PRODUCTS - Personal Care
-- =====================================================
INSERT INTO public.products (name, brand, category, description, price, mrp, unit, min_order_qty, in_stock, stock_qty, image, tags) VALUES
    ('Dettol Hand Sanitizer', 'Dettol', 'Personal Care', 'Kills 99.9% germs without water. Contains 70% alcohol.', 85.00, 99.00, 'Bottle 200ml', 10, true, 300, 'https://images.pexels.com/photos/4099467/pexels-photo-4099467.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['hygiene', 'sanitizer', 'personal']),
    ('Colgate Total Toothpaste', 'Colgate', 'Personal Care', '12-hour antibacterial protection. Fights germs on teeth, tongue, and cheeks.', 145.00, 170.00, 'Tube 200g', 12, true, 350, 'https://images.pexels.com/photos/3762879/pexels-photo-3762879.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['dental', 'toothpaste', 'personal']),
    ('Nivea Body Lotion', 'Nivea', 'Personal Care', 'Nourishing body lotion for dry skin. 48-hour deep moisture.', 275.00, 320.00, 'Bottle 400ml', 6, true, 180, 'https://images.pexels.com/photos/3735641/pexels-photo-3735641.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['moisturizer', 'skin-care', 'personal']),
    ('Head & Shoulders Shampoo', 'P&G', 'Personal Care', 'Anti-dandruff shampoo. Clinically proven to fight dandruff.', 310.00, 365.00, 'Bottle 650ml', 6, true, 150, 'https://images.pexels.com/photos/3735655/pexels-photo-3735655.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['shampoo', 'hair-care', 'anti-dandruff']),
    ('Dove Beauty Bar', 'Dove', 'Personal Care', 'Moisturizing beauty bar with 1/4 moisturizing cream.', 52.00, 62.00, 'Bar 100g', 24, true, 500, 'https://images.pexels.com/photos/4202325/pexels-photo-4202325.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['soap', 'moisturizing', 'personal']);

-- =====================================================
-- PRODUCTS - Baby Care
-- =====================================================
INSERT INTO public.products (name, brand, category, description, price, mrp, unit, min_order_qty, in_stock, stock_qty, image, tags) VALUES
    ('Himalaya Baby Lotion', 'Himalaya', 'Baby Care', 'Gentle daily moisturizer for baby skin. Enriched with olive oil and almond oil.', 145.00, 175.00, 'Bottle 400ml', 6, true, 120, 'https://images.pexels.com/photos/6476808/pexels-photo-6476808.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['baby', 'gentle', 'moisturizer']),
    ('Johnson Baby Powder', 'Johnson & Johnson', 'Baby Care', 'Clinically proven mild formula. Keeps baby skin dry and fresh.', 165.00, 195.00, 'Container 400g', 6, true, 100, 'https://images.pexels.com/photos/3661263/pexels-photo-3661263.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['baby', 'powder', 'gentle']),
    ('Pampers Diapers', 'P&G', 'Baby Care', 'Ultra-absorb diapers with up to 12 hours protection. Air channels for breathability.', 899.00, 999.00, 'Pack of 66 (Medium)', 2, true, 80, 'https://images.pexels.com/photos/6393355/pexels-photo-6393355.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['diapers', 'baby', 'absorbent']),
    ('Cerelac Baby Cereal', 'Nestle', 'Baby Care', 'Iron-fortified baby cereal. Stage 1 for 6+ months.', 270.00, 315.00, 'Box 300g', 6, true, 90, 'https://images.pexels.com/photos/5774928/pexels-photo-5774928.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['baby-food', 'cereal', 'nutrition']),
    ('Himalaya Baby Wipes', 'Himalaya', 'Baby Care', 'Gentle cleansing wipes with aloe vera. Alcohol-free and paraben-free.', 135.00, 160.00, 'Pack of 72', 8, true, 200, 'https://images.pexels.com/photos/6394305/pexels-photo-6394305.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['wipes', 'baby', 'gentle']);

-- =====================================================
-- PRODUCTS - Nutrition
-- =====================================================
INSERT INTO public.products (name, brand, category, description, price, mrp, unit, min_order_qty, in_stock, stock_qty, image, tags) VALUES
    ('Ensure Nutrition Drink', 'Abbott', 'Nutrition', 'Complete balanced nutrition for adults. 32 essential nutrients.', 720.00, 850.00, 'Container 400g', 4, true, 60, 'https://images.pexels.com/photos/4033325/pexels-photo-4033325.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['nutrition', 'health', 'protein']),
    ('Horlicks Health Drink', 'HUL', 'Nutrition', 'Clinically proven to improve 5 signs of growth. Chocolate flavor.', 385.00, 450.00, 'Jar 500g', 4, true, 100, 'https://images.pexels.com/photos/4033320/pexels-photo-4033320.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['health-drink', 'growth', 'nutrition']),
    ('Protinex Original', 'Danone', 'Nutrition', 'High protein nutritional supplement. Supports muscle health.', 475.00, 550.00, 'Container 500g', 4, true, 75, 'https://images.pexels.com/photos/4033316/pexels-photo-4033316.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['protein', 'supplement', 'nutrition']),
    ('Complan Nutrition Drink', 'Kraft Heinz', 'Nutrition', 'Memory sharpness and growth formula. Rich in DHA.', 420.00, 490.00, 'Jar 500g', 4, true, 85, 'https://images.pexels.com/photos/4033312/pexels-photo-4033312.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['growth', 'memory', 'nutrition']),
    ('Boost Energy Drink', 'GSK', 'Nutrition', 'Stamina and energy booster. Contains calcium and vitamin D.', 365.00, 425.00, 'Jar 500g', 4, true, 90, 'https://images.pexels.com/photos/4033308/pexels-photo-4033308.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['energy', 'stamina', 'nutrition']);

-- =====================================================
-- PRODUCTS - Wellness
-- =====================================================
INSERT INTO public.products (name, brand, category, description, price, mrp, unit, min_order_qty, in_stock, stock_qty, image, tags) VALUES
    ('Revital H Multivitamin', 'Sun Pharma', 'Wellness', 'Daily health supplement with ginseng. 10 vitamins and 9 minerals.', 320.00, 380.00, 'Pack of 30', 5, true, 150, 'https://images.pexels.com/photos/3683056/pexels-photo-3683056.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['wellness', 'vitamins', 'multivitamin']),
    ('Shelcal 500', 'Torrent', 'Wellness', 'Calcium and vitamin D3 supplement. Supports bone health.', 185.00, 215.00, 'Strip of 15', 10, true, 200, 'https://images.pexels.com/photos/3683052/pexels-photo-3683052.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['calcium', 'bones', 'wellness']),
    ('Becosules Capsules', 'Pfizer', 'Wellness', 'B-complex with vitamin C. Boosts energy and immunity.', 35.00, 42.00, 'Strip of 20', 20, true, 400, 'https://images.pexels.com/photos/3683048/pexels-photo-3683048.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['b-complex', 'immunity', 'wellness']),
    ('Zincovit Tablets', 'Apex', 'Wellness', 'Zinc with multivitamins. Supports immune function.', 145.00, 170.00, 'Bottle of 30', 8, true, 180, 'https://images.pexels.com/photos/3683044/pexels-photo-3683044.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['zinc', 'immunity', 'wellness']),
    ('Omega-3 Fish Oil', 'HealthKart', 'Wellness', 'EPA and DHA for heart and brain health. Enteric coated.', 599.00, 699.00, 'Bottle of 60', 4, true, 100, 'https://images.pexels.com/photos/3683040/pexels-photo-3683040.jpeg?auto=compress&cs=tinysrgb&w=400', ARRAY['omega-3', 'heart', 'wellness']);

-- =====================================================
-- Verify data was inserted
-- =====================================================
SELECT 'Categories: ' || COUNT(*)::text FROM public.categories;
SELECT 'Products: ' || COUNT(*)::text FROM public.products;
