/**
 * Seed catalogue. Every image below is a real photograph hosted by Unsplash
 * (not a placeholder / generated image). The catalogue is intentionally rich
 * so every category page has meaningful products out of the box.
 */

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const categories = [
  { id: 'mobiles', name: 'Mobiles', icon: '📱', color: '#dbeafe', description: 'Smartphones & feature phones' },
  { id: 'laptops', name: 'Laptops', icon: '💻', color: '#e0e7ff', description: 'Notebooks & ultrabooks' },
  { id: 'electronics', name: 'Electronics', icon: '🎧', color: '#fce7f3', description: 'Audio, cameras & gadgets' },
  { id: 'fashion', name: 'Fashion', icon: '👗', color: '#fef3c7', description: 'Trends for everyone' },
  { id: 'mens-clothing', name: "Men's Clothing", icon: '👔', color: '#dcfce7', description: 'Shirts, tees & jackets' },
  { id: 'womens-clothing', name: "Women's Clothing", icon: '👜', color: '#fae8ff', description: 'Dresses, tops & more' },
  { id: 'shoes', name: 'Shoes', icon: '👟', color: '#ffedd5', description: 'Sneakers, formal & casual' },
  { id: 'home-appliances', name: 'Home Appliances', icon: '🏠', color: '#cffafe', description: 'Make life easier' },
  { id: 'books', name: 'Books', icon: '📚', color: '#ede9fe', description: 'Fiction, tech & learning' },
  { id: 'beauty', name: 'Beauty Products', icon: '💄', color: '#ffe4e6', description: 'Skincare, makeup & care' },
  { id: 'gaming', name: 'Gaming Accessories', icon: '🎮', color: '#e2e8f0', description: 'Consoles, gear & setups' }
];

// name, price, mrp, rating, reviewCount, stock, imageId, description, badge, specs, flags
const p = (name, price, mrp, rating, reviewCount, stock, imageId, description, badge, specs, flags = {}) => ({
  name, price, mrp, rating, reviewCount, stock,
  image: img(imageId),
  images: [img(imageId)],
  description,
  badge,
  specs: specs || {},
  trending: !!flags.trending,
  bestSeller: !!flags.bestSeller,
  deal: !!flags.deal
});

const catalogue = {
  mobiles: [
    p('Apple iPhone 15 Pro (256GB, Natural Titanium)', 119900, 134900, 4.8, 2143, 42, 'photo-1592750475338-74b7b21085ab', 'A17 Pro chip, titanium design, 48MP main camera and USB-C. A flagship that feels light in the hand and powerful in every task.', 'Best Seller', { Brand: 'Apple', Storage: '256 GB', Display: '6.1-inch OLED', Camera: '48 MP', Network: '5G' }, { trending: true, bestSeller: true, deal: true }),
    p('Samsung Galaxy S24 Ultra (512GB, Titanium Gray)', 124999, 149999, 4.7, 1876, 28, 'photo-1610945265064-0e34e5519bbf', 'Galaxy AI, a 200MP camera and built-in S Pen. The ultimate productivity phone with a stunning quad-HD display.', 'New Launch', { Brand: 'Samsung', Storage: '512 GB', Display: '6.8-inch AMOLED', Camera: '200 MP', Network: '5G' }, { trending: true, bestSeller: true }),
    p('OnePlus 12 (256GB, Silky Black)', 64999, 72999, 4.6, 934, 65, 'photo-1605236453806-6ff36851218e', 'Snapdragon 8 Gen 3, 100W SuperVOOC charging and a Hasselblad-tuned triple camera for effortless photography.', 'Great Value', { Brand: 'OnePlus', Storage: '256 GB', Display: '6.82-inch AMOLED', Camera: '50 MP', Network: '5G' }, { trending: true, deal: true }),
    p('Google Pixel 8 Pro (128GB, Obsidian)', 75999, 89999, 4.5, 712, 19, 'photo-1580910051074-3eb694886505', 'The most intelligent Pixel yet with Google AI, Magic Editor and a pro-grade triple camera system.', 'Top Rated', { Brand: 'Google', Storage: '128 GB', Display: '6.7-inch OLED', Camera: '50 MP', Network: '5G' }, { bestSeller: true }),
    p('Xiaomi Redmi Note 13 Pro (256GB)', 24999, 29999, 4.4, 1543, 120, 'photo-1574944985070-8f3ebc6b79d2', 'A 200MP camera, 120Hz AMOLED display and 67W fast charging at a price that makes flagship features accessible.', 'Bestseller', { Brand: 'Xiaomi', Storage: '256 GB', Display: '6.67-inch AMOLED', Camera: '200 MP', Network: '5G' }, { deal: true, bestSeller: true }),
    p('Apple iPhone 14 (128GB, Midnight)', 69900, 79800, 4.7, 3201, 55, 'photo-1511707171634-5f897ff02aa9', 'A15 Bionic, Photonic Engine and emergency SOS. Still one of the most loved iPhones with excellent battery life.', 'Popular', { Brand: 'Apple', Storage: '128 GB', Display: '6.1-inch OLED', Camera: '12 MP', Network: '5G' }, { trending: true })
  ],
  laptops: [
    p('Apple MacBook Air M3 (13-inch, 16GB/256GB)', 98900, 114900, 4.9, 1620, 34, 'photo-1517336714731-489689fd1ca8', 'The M3 chip brings exceptional speed and up to 18 hours of battery life to an impossibly thin, fanless design.', 'Best Seller', { Brand: 'Apple', Processor: 'M3', RAM: '16 GB', Storage: '256 GB SSD', Display: '13.6-inch Liquid Retina' }, { trending: true, bestSeller: true, deal: true }),
    p('Dell XPS 13 (Intel Core i7, 16GB/512GB)', 84990, 99990, 4.6, 641, 27, 'photo-1496181133206-80ce9b88a853', 'A precision-crafted aluminium notebook with an edge-to-edge InfinityEdge display and all-day power.', 'Editors Choice', { Brand: 'Dell', Processor: 'Core i7', RAM: '16 GB', Storage: '512 GB SSD', Display: '13.4-inch FHD+' }, { trending: true }),
    p('Lenovo ThinkPad X1 Carbon Gen 11', 112990, 129990, 4.7, 388, 16, 'photo-1541807084-5c52b6b3adef', 'Legendary keyboard, military-grade durability and a lightweight carbon-fiber body built for business travel.', 'Premium', { Brand: 'Lenovo', Processor: 'Core i7', RAM: '16 GB', Storage: '512 GB SSD', Display: '14-inch WUXGA' }, { bestSeller: true }),
    p('HP Spectre x360 14 (Convertible)', 92990, 109990, 4.5, 512, 22, 'photo-1531297484001-80022131f5a1', 'A stunning 2-in-1 convertible with a gem-cut design, OLED touch display and HP TrueVision camera.', 'Top Rated', { Brand: 'HP', Processor: 'Core i7', RAM: '16 GB', Storage: '1 TB SSD', Display: '13.5-inch OLED' }, { deal: true }),
    p('ASUS ROG Zephyrus G14 (RTX 4060)', 139990, 159990, 4.8, 297, 12, 'photo-1525547719571-a2d4ac8945e2', 'A compact gaming powerhouse with an AMD Ryzen 9 CPU, RTX 4060 graphics and a 120Hz display.', 'Gaming', { Brand: 'ASUS', Processor: 'Ryzen 9', RAM: '16 GB', Storage: '1 TB SSD', Graphics: 'RTX 4060' }, { trending: true, bestSeller: true }),
    p('Acer Aspire 5 (Core i5, 8GB/512GB)', 52990, 62990, 4.3, 1189, 74, 'photo-1487215078519-e21cc028cb29', 'A dependable everyday laptop with a crisp display, comfortable keyboard and excellent value for money.', 'Budget Pick', { Brand: 'Acer', Processor: 'Core i5', RAM: '8 GB', Storage: '512 GB SSD', Display: '15.6-inch FHD' }, { deal: true })
  ],
  electronics: [
    p('Sony WH-1000XM5 Wireless Headphones', 27990, 34990, 4.8, 4210, 58, 'photo-1505740420928-5e560c06d30e', 'Industry-leading noise cancellation, 30-hour battery and supremely comfortable fit for focused listening.', 'Best Seller', { Brand: 'Sony', Type: 'Over-ear', Battery: '30 hours', Connectivity: 'Bluetooth 5.2', Feature: 'ANC' }, { trending: true, bestSeller: true, deal: true }),
    p('Apple Watch Series 9 (GPS, 45mm)', 41900, 45900, 4.7, 1987, 33, 'photo-1546868871-7041f2a55e12', 'Brighter display, S9 SiP, Double Tap gesture and advanced health monitoring in a familiar iconic design.', 'New Launch', { Brand: 'Apple', Size: '45 mm', Connectivity: 'GPS', Display: 'Retina OLED', Water: '50m' }, { trending: true }),
    p('Canon EOS R50 Mirrorless Camera', 69990, 79990, 4.6, 423, 18, 'photo-1516035069371-29a1b244cc32', 'A lightweight mirrorless camera with 4K video, fast autofocus and a 24MP sensor for creators on the move.', 'Top Rated', { Brand: 'Canon', Sensor: '24.2 MP APS-C', Video: '4K 30fps', Mount: 'RF' }, { bestSeller: true }),
    p('Logitech MX Master 3S Wireless Mouse', 8495, 10995, 4.8, 2671, 140, 'photo-1587829741301-dc798b83add3', 'Ergonomic shape, ultra-quiet clicks and flawless multi-device workflow with MagSpeed scrolling.', 'Top Rated', { Brand: 'Logitech', Type: 'Wireless', DPI: '8000', Battery: '70 days' }, { deal: true }),
    p('Bose SoundLink Flex Bluetooth Speaker', 12990, 15990, 4.6, 890, 62, 'photo-1608043152269-423dbba4e7e1', 'Room-filling stereo sound in a compact, waterproof body that goes anywhere with you.', 'Popular', { Brand: 'Bose', Battery: '12 hours', Rating: 'IP67', Connectivity: 'Bluetooth' }, { trending: true }),
    p('Fossil Heritage Analog Watch', 11995, 15995, 4.4, 534, 47, 'photo-1523275335684-37898b6baf30', 'A timeless stainless-steel analog watch with a clean dial and genuine leather strap for everyday elegance.', 'Classic', { Brand: 'Fossil', Type: 'Analog', Strap: 'Leather', Water: '50m' }, { deal: true })
  ],
  fashion: [
    p('Levi’s Original Trucker Jacket', 7499, 9999, 4.6, 1123, 89, 'photo-1591047139829-d91aecb6caea', 'The original denim jacket since 1967. A rugged, versatile layer that only gets better with age.', 'Iconic', { Brand: 'Levi’s', Material: 'Cotton denim', Fit: 'Regular', Care: 'Machine wash' }, { trending: true, bestSeller: true }),
    p('Tommy Hilfiger Essential Hoodie', 5999, 7999, 4.4, 678, 71, 'photo-1551232864-3f0890e580d9', 'Soft cotton-fleece hoodie with signature branding — an easy everyday staple with premium comfort.', 'Popular', { Brand: 'Tommy Hilfiger', Material: 'Cotton fleece', Fit: 'Relaxed' }, { deal: true }),
    p('Vero Moda Floral Midi Dress', 4299, 5999, 4.5, 934, 56, 'photo-1564859228273-274232fdb516', 'A flowy floral midi dress with a flattering waistline — perfect for brunch, dates and summer holidays.', 'Trending', { Brand: 'Vero Moda', Material: 'Georgette', Length: 'Midi' }, { trending: true, deal: true }),
    p('H&M Relaxed Linen Shirt', 2999, 3999, 4.3, 812, 110, 'photo-1523381210434-271e8be1f52b', 'Breathable linen-blend shirt with a relaxed silhouette. Effortlessly smart for warm days.', 'New Arrival', { Brand: 'H&M', Material: 'Linen blend', Fit: 'Relaxed' }, {}),
    p('Zara Slim Fit Blazer', 8999, 11999, 4.5, 445, 38, 'photo-1595777457583-95e059d581b8', 'A sharp slim-fit blazer that instantly elevates any outfit, from office meetings to evening plans.', 'Premium', { Brand: 'Zara', Material: 'Polyester blend', Fit: 'Slim' }, { bestSeller: true }),
    p('Only Wide-Leg Trousers', 3499, 4999, 4.2, 389, 64, 'photo-1434389677669-e08b4cac3105', 'Comfortable wide-leg trousers with a high waist and clean drape — a modern wardrobe essential.', 'Stylish', { Brand: 'ONLY', Material: 'Viscose', Fit: 'Wide leg' }, { deal: true })
  ],
  'mens-clothing': [
    p('Roadster Solid Cotton T-Shirt (Pack of 2)', 1299, 1999, 4.3, 3421, 200, 'photo-1617127365659-c47fa864d8bc', 'Soft breathable cotton tees with a regular fit — the everyday essential every wardrobe needs.', 'Value Pack', { Brand: 'Roadster', Material: 'Cotton', Fit: 'Regular', Pack: '2 pieces' }, { deal: true, bestSeller: true }),
    p('Louis Philippe Slim Fit Formal Shirt', 2499, 3499, 4.5, 1287, 93, 'photo-1596755094514-f87e34085b2c', 'Crisp wrinkle-resistant cotton formal shirt with a slim fit — boardroom ready in seconds.', 'Top Rated', { Brand: 'Louis Philippe', Material: 'Cotton', Fit: 'Slim', Pattern: 'Solid' }, { trending: true }),
    p('Jack & Jones Slim Fit Jeans', 3299, 4599, 4.4, 1965, 81, 'photo-1542272604-787c3835535d', 'Stretch denim jeans with a clean slim silhouette and comfortable all-day wear.', 'Bestseller', { Brand: 'Jack & Jones', Material: 'Denim', Fit: 'Slim' }, { deal: true, bestSeller: true }),
    p('U.S. Pawlo Chino Trousers', 2199, 2999, 4.2, 743, 105, 'photo-1473966968600-fa801b869a1a', 'Versatile cotton chinos with a tailored finish — pair them with a tee or a formal shirt.', 'Popular', { Brand: 'U.S. Pawlo', Material: 'Cotton twill', Fit: 'Regular' }, {}),
    p('Puma Essentials Pullover Hoodie', 3499, 4799, 4.5, 1102, 68, 'photo-1556821840-3a63f95609a7', 'A cosy midweight hoodie with ribbed cuffs and the iconic Puma logo — made for rest days.', 'Trending', { Brand: 'Puma', Material: 'Cotton fleece', Fit: 'Regular' }, { trending: true }),
    p('Arrow Formal Blazer', 6999, 8999, 4.4, 412, 29, 'photo-1593030761757-71fae45fa0e7', 'A sharply tailored blazer with notch lapels — instant polish for interviews and events.', 'Premium', { Brand: 'Arrow', Material: 'Terry rayon', Fit: 'Slim' }, {})
  ],
  'womens-clothing': [
    p('Biba Printed A-Line Kurta', 2299, 3299, 4.5, 2310, 98, 'photo-1483985988355-763728e1935b', 'A beautifully printed A-line kurta with a comfortable fit — elegant enough for every occasion.', 'Bestseller', { Brand: 'Biba', Material: 'Cotton', Fit: 'A-Line' }, { bestSeller: true, deal: true }),
    p('H&M Basic Ribbed Top', 1499, 1999, 4.3, 1534, 135, 'photo-1515886657613-9f3515b0c78f', 'Soft ribbed jersey top with a flattering fit — an effortless layering essential.', 'Popular', { Brand: 'H&M', Material: 'Ribbed cotton', Fit: 'Slim' }, { trending: true }),
    p('Forever 21 Denim Jacket', 3999, 5499, 4.4, 876, 52, 'photo-1541099649105-f69ad21f3246', 'A washed denim jacket with a relaxed fit — the perfect throw-on layer for any outfit.', 'Trending', { Brand: 'Forever 21', Material: 'Denim', Fit: 'Oversized' }, { deal: true }),
    p('Labels Classic Trench Coat', 7499, 9999, 4.6, 342, 24, 'photo-1539109136881-3be0616acf4b', 'A timeless double-breasted trench with a belted waist — sophisticated in every season.', 'Premium', { Brand: 'Labels', Material: 'Cotton gabardine', Fit: 'Regular' }, { bestSeller: true }),
    p('Zinkie Floral Skirt', 1999, 2799, 4.2, 621, 77, 'photo-1503342217505-b0a15ec3261c', 'Flowy floral skirt with an elastic waist and a graceful drape — easy, comfortable style.', 'New Arrival', { Brand: 'Zinkie', Material: 'Georgette', Length: 'Midi' }, {}),
    p('Amazon Brand – Symbol Cotton Kurta Set', 2799, 3999, 4.4, 1892, 88, 'photo-1594633312681-425c7b97ccd1', 'A complete kurta-and-pant set in soft cotton — everyday comfort with a polished finish.', 'Great Value', { Brand: 'Symbol', Material: 'Cotton', Set: 'Kurta + Pant' }, { deal: true, trending: true })
  ],
  shoes: [
    p('Nike Air Max 270 Sneakers', 8995, 11995, 4.7, 2871, 66, 'photo-1542291026-7eec264c27ff', 'Big Air, bold style. The Air Max 270 delivers all-day cushioning with an unmistakable silhouette.', 'Best Seller', { Brand: 'Nike', Type: 'Sneakers', Sole: 'Air Max', Color: 'Red' }, { trending: true, bestSeller: true, deal: true }),
    p('Adidas Ultraboost 22 Running Shoes', 13999, 17999, 4.6, 1204, 41, 'photo-1600185365483-26d7a4cc7519', 'Responsive Boost cushioning and a supportive Primeknit upper for your fastest runs yet.', 'Top Rated', { Brand: 'Adidas', Type: 'Running', Sole: 'Boost', Color: 'Black' }, { trending: true }),
    p('Puma Rickie Classic Sneakers', 4999, 6999, 4.3, 1634, 120, 'photo-1549298916-b41d501d3772', 'A clean, versatile low-top sneaker with a cushioned footbed for everyday comfort.', 'Popular', { Brand: 'Puma', Type: 'Casual', Sole: 'Rubber', Color: 'White' }, { deal: true }),
    p('Sparx Casual Slip-On Shoes', 2499, 3499, 4.2, 3420, 180, 'photo-1608231387042-66d1773070a5', 'Lightweight slip-ons with a soft insole — grab-and-go comfort for daily errands.', 'Value Pick', { Brand: 'Sparx', Type: 'Slip-On', Sole: 'EVA', Color: 'Grey' }, { deal: true, bestSeller: true }),
    p('Woodland Leather Formal Shoes', 4299, 5999, 4.5, 812, 55, 'photo-1491553895911-0055eca6402d', 'Polished genuine-leather oxfords with a comfortable fit — sharp enough for any formal occasion.', 'Classic', { Brand: 'Woodland', Type: 'Formal', Material: 'Leather', Color: 'Brown' }, {}),
    p('New Balance 574 Core Sneakers', 8999, 10999, 4.6, 967, 48, 'photo-1575537302964-96cd47c06b1b', 'A retro silhouette with modern ENCAP cushioning — the everyday sneaker that never goes out of style.', 'Heritage', { Brand: 'New Balance', Type: 'Sneakers', Sole: 'ENCAP', Color: 'Grey' }, { trending: true })
  ],
  'home-appliances': [
    p('Samsung 253L Frost Free Double Door Refrigerator', 26990, 32990, 4.5, 1432, 31, 'photo-1571175443880-49e1d25b2bc5', 'Convertible 5-in-1 compartments, digital inverter compressor and stabiliser-free operation.', 'Best Seller', { Brand: 'Samsung', Capacity: '253 L', Type: 'Double Door', Warranty: '10 years' }, { bestSeller: true, deal: true }),
    p('LG 8kg Front Load Washing Machine', 34990, 42990, 4.6, 987, 24, 'photo-1626806787461-102c1bfaaea1', 'AI Direct Drive, steam wash and a hygienic tub-clean cycle for gentle, powerful laundry care.', 'Top Rated', { Brand: 'LG', Capacity: '8 kg', Type: 'Front Load', Warranty: '10 years' }, { trending: true }),
    p('Philips Daily Collection Blender', 4299, 5999, 4.3, 2140, 96, 'photo-1585515320310-259814833e62', 'A powerful 500W motor with multi-function blades for smoothies, soups and everyday prep.', 'Popular', { Brand: 'Philips', Power: '500 W', Jars: '3', Warranty: '2 years' }, { deal: true }),
    p('Havells 1.5 Ton 5 Star Split AC', 38990, 47990, 4.5, 763, 19, 'photo-1556228578-0d85b1a4d571', 'High-efficiency cooling with a copper condenser, anti-bacterial filter and low-noise operation.', 'Energy Saver', { Brand: 'Havells', Capacity: '1.5 Ton', Star: '5 Star', Warranty: '1 year' }, { trending: true, bestSeller: true }),
    p('Prestige Induction Cooktop', 3499, 4999, 4.2, 1876, 112, 'photo-1556911220-bff31c812dba', 'Fast, precise induction cooking with multiple power levels and a durable ceramic plate.', 'Great Value', { Brand: 'Prestige', Power: '1800 W', Type: 'Induction', Warranty: '1 year' }, { deal: true }),
    p('Morphy Richards Microwave Oven (20L)', 8999, 11999, 4.4, 621, 43, 'photo-1584269600464-37b1b58a9fe7', 'Compact 20L convection microwave with grill, defrost and easy-clean interior.', 'Compact', { Brand: 'Morphy Richards', Capacity: '20 L', Type: 'Convection', Warranty: '2 years' }, {})
  ],
  books: [
    p('Atomic Habits – James Clear', 399, 599, 4.8, 15420, 250, 'photo-1544947950-fa07a98d237f', 'A proven framework for making good habits inevitable and breaking bad ones — tiny changes, remarkable results.', 'Global Bestseller', { Author: 'James Clear', Genre: 'Self Help', Pages: '320', Language: 'English' }, { trending: true, bestSeller: true, deal: true }),
    p('The Psychology of Money – Morgan Housel', 350, 499, 4.7, 8934, 180, 'photo-1512820790803-83ca734da794', 'Timeless lessons on wealth, greed and happiness from one of the most thoughtful voices in finance.', 'Top Rated', { Author: 'Morgan Housel', Genre: 'Finance', Pages: '256', Language: 'English' }, { bestSeller: true }),
    p('Clean Code – Robert C. Martin', 649, 899, 4.6, 3421, 74, 'photo-1497633762265-9d179a990aa6', 'A handbook of agile software craftsmanship with practical rules for writing readable, maintainable code.', 'Developer Pick', { Author: 'Robert C. Martin', Genre: 'Technology', Pages: '464', Language: 'English' }, { trending: true }),
    p('Rich Dad Poor Dad – Robert Kiyosaki', 299, 450, 4.5, 12890, 210, 'photo-1507842217343-583bb7270b66', 'The classic that reshaped how millions think about money, work and the power of passive income.', 'Classic', { Author: 'Robert Kiyosaki', Genre: 'Finance', Pages: '336', Language: 'English' }, { deal: true }),
    p('The Alchemist – Paulo Coelho', 250, 399, 4.7, 11234, 165, 'photo-1456513080510-7bf3a84b82f8', 'A magical fable about following your dreams and listening to your heart — beloved worldwide.', 'Beloved Classic', { Author: 'Paulo Coelho', Genre: 'Fiction', Pages: '208', Language: 'English' }, { bestSeller: true }),
    p('Deep Work – Cal Newport', 420, 599, 4.6, 2891, 88, 'photo-1524995997946-a1c2e315a42f', 'Rules for focused success in a distracted world — learn to master your attention and produce better work.', 'Focus Pick', { Author: 'Cal Newport', Genre: 'Productivity', Pages: '304', Language: 'English' }, { trending: true, deal: true })
  ],
  beauty: [
    p('Maybelline SuperStay Matte Ink Lipstick', 549, 799, 4.5, 4210, 190, 'photo-1596462502278-27bfdc403348', 'Transfer-proof liquid matte lip colour that lasts up to 16 hours without fading.', 'Bestseller', { Brand: 'Maybelline', Type: 'Lipstick', Finish: 'Matte', FinishTime: '16 hours' }, { bestSeller: true, deal: true }),
    p('The Ordinary Niacinamide 10% + Zinc 1% Serum', 599, 750, 4.6, 5632, 145, 'photo-1571781926291-c477ebfd024b', 'A high-strength vitamin and mineral formula that visibly reduces blemishes and balances sebum.', 'Cult Favourite', { Brand: 'The Ordinary', Type: 'Serum', Size: '30 ml', Skin: 'All types' }, { trending: true }),
    p('Lakmé Absolute Skin Dew Serum Foundation', 899, 1199, 4.4, 1876, 82, 'photo-1522335789203-aabd1fc54bc9', 'A lightweight serum foundation that gives natural, dewy coverage with a healthy glow.', 'Top Rated', { Brand: 'Lakmé', Type: 'Foundation', Finish: 'Dewy', Size: '30 ml' }, { deal: true }),
    p('Neutrogena Hydro Boost Water Gel', 749, 999, 4.5, 2981, 120, 'photo-1512496015851-a90fb38ba796', 'Oil-free hyaluronic acid gel that delivers 24-hour hydration without a greasy finish.', 'Hydrating', { Brand: 'Neutrogena', Type: 'Moisturiser', Size: '50 g', Skin: 'Dry/Oily' }, { trending: true, bestSeller: true }),
    p('L’Oréal Paris Voluminous Mascara', 649, 899, 4.3, 1432, 98, 'photo-1620916566398-39f1143ab7be', 'Build dramatic, smudge-resistant lashes with the iconic volumising brush and flexible formula.', 'Classic', { Brand: 'L’Oréal', Type: 'Mascara', Finish: 'Voluminous', Size: '9 ml' }, {}),
    p('Mamaearth Vitamin C Face Wash', 299, 449, 4.4, 6743, 230, 'photo-1556228720-195a672e8a03', 'A gentle daily face wash with vitamin C and turmeric for bright, refreshed skin.', 'Natural', { Brand: 'Mamaearth', Type: 'Face Wash', Size: '100 ml', Skin: 'All types' }, { deal: true })
  ],
  gaming: [
    p('Sony PlayStation 5 Slim Console', 54990, 59990, 4.9, 3421, 15, 'photo-1606144042614-b2417e99c4e3', 'Lightning-fast loading, haptic feedback and breathtaking graphics in the slim new PS5 design.', 'Most Wanted', { Brand: 'Sony', Platform: 'PS5', Storage: '1 TB SSD', Includes: 'DualSense' }, { trending: true, bestSeller: true }),
    p('Xbox Elite Wireless Controller Series 2', 21990, 25990, 4.7, 812, 27, 'photo-1542751371-adc38448a05e', 'Fully customisable pro controller with adjustable tension sticks and up to 40 hours of play.', 'Pro Gear', { Brand: 'Microsoft', Platform: 'Xbox/PC', Battery: '40 hours', Connectivity: 'Wireless' }, { trending: true }),
    p('Razer BlackWidow V4 Mechanical Keyboard', 13999, 16999, 4.6, 674, 34, 'photo-1587829741301-dc798b83add3', 'Clicky mechanical switches, per-key RGB and a magnetic wrist rest built for marathon sessions.', 'RGB', { Brand: 'Razer', Type: 'Mechanical', Switch: 'Green', Layout: 'Full-size' }, { bestSeller: true }),
    p('Logitech G Pro X Superlight Gaming Mouse', 9999, 12999, 4.8, 1543, 51, 'photo-1593305841991-05c297ba4575', 'An ultra-lightweight 63g wireless mouse with a HERO 25K sensor for pixel-precise aim.', 'Esports', { Brand: 'Logitech', DPI: '25000', Weight: '63 g', Battery: '70 hours' }, { deal: true, trending: true }),
    p('JBL Quantum 810 Wireless Headset', 17999, 21999, 4.5, 498, 29, 'photo-1550745165-9bc0b252726f', 'Immersive surround sound with active noise cancellation and crystal-clear detachable mic.', 'Immersive', { Brand: 'JBL', Type: 'Headset', Battery: '32 hours', Surround: 'DTS 2.0' }, {}),
    p('LED Gaming Desk Setup Mat (XXL)', 1999, 2999, 4.4, 2310, 160, 'photo-1531525645387-7f14be1bdbbd', 'An extra-large, non-slip desk mat with a subtle RGB edge — tidy desk, cleaner aim.', 'Accessory', { Brand: 'GamerGear', Size: 'XXL', Type: 'Desk Mat', Feature: 'RGB' }, { deal: true })
  ]
};

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function buildProducts() {
  const products = [];
  let counter = 1;
  for (const [categoryId, list] of Object.entries(catalogue)) {
    list.forEach((item, index) => {
      const discount = Math.round(((item.mrp - item.price) / item.mrp) * 100);
      const category = categories.find((c) => c.id === categoryId);
      products.push({
        ...item,
        id: `p-${String(counter).padStart(3, '0')}`,
        slug: `${slugify(item.name)}-${counter}`,
        categoryId,
        category: category.name,
        discount,
        createdAt: new Date(Date.now() - index * 86400000).toISOString()
      });
      counter += 1;
    });
  }
  return products;
}

function buildUsers() {
  // Demo passwords: admin123 / user123 (hashed at seed time by db.js)
  return [
    {
      id: 'u-admin',
      name: 'Store Admin',
      email: 'admin@shop.com',
      password: 'admin123',
      role: 'admin',
      phone: '9876543210',
      address: '1 Market Street, Admin City, 100001',
      createdAt: new Date().toISOString()
    },
    {
      id: 'u-demo',
      name: 'Demo Shopper',
      email: 'user@shop.com',
      password: 'user123',
      role: 'user',
      phone: '9876543211',
      address: '12 Park Avenue, Demo Town, 200002',
      createdAt: new Date().toISOString()
    }
  ];
}

module.exports = { categories, buildProducts, buildUsers };
