import {
  Category,
  Customer,
  Notification,
  OlapLogEntry,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  Promotion,
  PurchaseOrder,
  ReturnRecord,
  Review,
  ShippingZone,
  SignInAttempt,
  StockMovement,
  StoreState,
  Supplier,
  SupportTicket,
} from '../types';

export const SEED_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Coffee', icon: 'Coffee', color: '#2F5D3A', description: 'Sun-ripened highland roasts brewed slow for morning clarity.', subcategories: ['Espresso', 'Cold Brew', 'Iced Coffee', 'Ground & Beans', 'Instant Coffee'], active: true, sortOrder: 1 },
  { id: 'cat-2', name: 'Tea', icon: 'Leaf', color: '#6B8F4E', description: 'Ceremonial leaves and botanical steepings from tranquil gardens.', subcategories: ['Milk Tea', 'Green Tea', 'Herbal Tea', 'Iced Tea', 'Matcha'], active: true, sortOrder: 2 },
  { id: 'cat-3', name: 'Fresh Juices', icon: 'Citrus', color: '#C8553D', description: 'Orchard harvests pressed at dawn, luminous and unhurried.', subcategories: ['Citrus', 'Tropical', 'Green Juice', 'Cold-Pressed'], active: true, sortOrder: 3 },
  { id: 'cat-4', name: 'Bottled Juices & Nectars', icon: 'Droplets', color: '#E08A6B', description: 'Velvety island nectars bottled at peak sun.', subcategories: ['Mango Nectar', 'Pineapple Blend', 'Berry Blend', 'Guava Nectar'], active: true, sortOrder: 4 },
  { id: 'cat-5', name: 'Soft Drinks', icon: 'Sparkles', color: '#B08B5B', description: 'Effervescent courtyard classics with crisp botanical sparkle.', subcategories: ['Cola', 'Lemon-Lime', 'Root Beer', 'Orange Soda'], active: true, sortOrder: 5 },
  { id: 'cat-6', name: 'Energy Drinks', icon: 'Zap', color: '#D9902F', description: 'Clean vitality crafted with B-vitamins and tropical zest.', subcategories: ['Original', 'Sugar-Free', 'Tropical Boost'], active: true, sortOrder: 6 },
  { id: 'cat-7', name: 'Sports & Electrolyte Drinks', icon: 'Activity', color: '#3E7D4A', description: 'Mineral balance for sunlit movement and coastal trails.', subcategories: ['Isotonic', 'Low-Calorie', 'Citrus Recovery'], active: true, sortOrder: 7 },
  { id: 'cat-8', name: 'Bottled Water', icon: 'Waves', color: '#BFD9DE', description: 'Volcanic spring clarity drawn from quiet mountain aquifers.', subcategories: ['Purified', 'Mineral', 'Alkaline', 'Sparkling'], active: true, sortOrder: 8 },
  { id: 'cat-9', name: 'Smoothies & Shakes', icon: 'CupSoda', color: '#E08A6B', description: 'Lush blended fruits folded with oat and island cream.', subcategories: ['Fruit Smoothies', 'Protein Shakes', 'Green Blends'], active: true, sortOrder: 9 },
  { id: 'cat-10', name: 'Milk & Dairy Drinks', icon: 'Milk', color: '#B08B5B', description: 'Velvet pastures and gentle plant milks poured chilled.', subcategories: ['Fresh Milk', 'Chocolate Milk', 'Yogurt Drinks', 'Plant Milk'], active: true, sortOrder: 10 },
  { id: 'cat-11', name: 'Coconut Drinks', icon: 'Palmtree', color: '#6B8F4E', description: 'Young coastal palms tapped at sunrise for pure hydration.', subcategories: ['Coconut Water', 'Buko Juice', 'Coconut Milk'], active: true, sortOrder: 11 },
  { id: 'cat-12', name: 'Hot Chocolate & Cocoa', icon: 'Flame', color: '#8C5239', description: 'Heirloom Davao cacao melted into warm, velvety comfort.', subcategories: ['Tablea Cocoa', 'Dark Chocolate', 'Spiced Cocoa'], active: true, sortOrder: 12 },
  { id: 'cat-13', name: 'Frappes & Blended Drinks', icon: 'Snowflake', color: '#2F5D3A', description: 'Crushed ice, roast espresso, and caramel ribbons.', subcategories: ['Coffee Frappe', 'Mocha Blend', 'Matcha Cream'], active: true, sortOrder: 13 },
  { id: 'cat-14', name: 'Lemonades & Refreshers', icon: 'Sun', color: '#D9902F', description: 'Calamansi, Meyer lemon, and crushed garden mint over ice.', subcategories: ['Classic Lemonade', 'Calamansi Cooler', 'Hibiscus Refresher'], active: true, sortOrder: 14 },
  { id: 'cat-15', name: 'Kombucha & Fermented Drinks', icon: 'FlaskConical', color: '#6B8F4E', description: 'Living botanical cultures brewed patiently in small vessels.', subcategories: ['Ginger Turmeric', 'Berry Hibiscus', 'Oolong Raw'], active: true, sortOrder: 15 },
  { id: 'cat-16', name: 'Mocktails & Specialty Drinks', icon: 'GlassWater', color: '#C8553D', description: 'Zero-proof courtyard elixirs layered with herbs and citrus.', subcategories: ['Botanical Spritz', 'Virgin Mojito', 'Yuzu Tonic'], active: true, sortOrder: 16 },
  { id: 'cat-17', name: 'Beer & Craft Beverages', icon: 'Beer', color: '#B08B5B', description: 'Small-batch island brews and crisp low-alcohol pours.', subcategories: ['Craft Pale Ale', 'Non-Alcoholic Malt', 'Wheat Beer'], active: true, sortOrder: 17 },
  { id: 'cat-18', name: 'Wine & Spirits', icon: 'Wine', color: '#B3382A', description: 'Cellared vintages and botanical aperitifs for dusk gatherings.', subcategories: ['Red Wine', 'White Wine', 'Botanical Gin'], active: true, sortOrder: 18 },
  { id: 'cat-19', name: 'Drink Mixes & Powders', icon: 'Package', color: '#6F6B60', description: 'Pantry-ready infusions, protein blends, and travel sachets.', subcategories: ['Instant Mix', 'Protein Shakes', 'Sachets'], active: true, sortOrder: 19 },
  { id: 'cat-20', name: 'Syrups, Sweeteners & Toppings', icon: 'Droplet', color: '#B08B5B', description: 'Artisanal cane syrups, brown sugar pearls, and creamers.', subcategories: ['Flavored Syrup', 'Pearls/Boba', 'Creamer'], active: true, sortOrder: 20 },
  { id: 'cat-21', name: 'Gift Sets & Bundles', icon: 'Gift', color: '#2F5D3A', description: 'Curated courtyard tasting boxes wrapped in natural linen.', subcategories: ['Tasting Flights', 'Morning Ritual Sets'], active: true, sortOrder: 21 },
  { id: 'cat-22', name: 'Seasonal Specials', icon: 'Sparkle', color: '#C8553D', description: 'Ephemeral harvest infusions shaped by monsoon and summer sun.', subcategories: ['Solstice Citrus', 'Monsoon Spice'], active: true, sortOrder: 22 },
  { id: 'cat-23', name: 'Bulk / Wholesale', icon: 'Boxes', color: '#1F3D2B', description: 'Hospitality-scale cases for cafes, studios, and retreats.', subcategories: ['Cafe Cases', 'Pantry Packs'], active: true, sortOrder: 23 },
];

export const SEED_SUPPLIERS: Supplier[] = [
  { id: 'sup-1', name: 'Nestle Philippines', contactPerson: 'Clarissa Mendoza', phone: '+63 2 8898 0001', email: 'trade@nestle.ph.example', address: 'Rockwell Center, Makati City, Metro Manila', leadTimeDays: 4, rating: 4.8, status: 'Active' },
  { id: 'sup-2', name: 'Coca-Cola Beverages Philippines', contactPerson: 'Rafael Villanueva', phone: '+63 2 8840 2200', email: 'orders@ccbpi.ph.example', address: 'Echague St, Quiapo & BGC, Taguig', leadTimeDays: 3, rating: 4.9, status: 'Active' },
  { id: 'sup-3', name: 'Del Monte Philippines', contactPerson: 'Marisol Bautista', phone: '+63 88 855 4100', email: 'supply@delmonte.ph.example', address: 'Bugo, Cagayan de Oro & Taguig Hub', leadTimeDays: 5, rating: 4.7, status: 'Active' },
  { id: 'sup-4', name: 'Cafe Verde Roasters', contactPerson: 'Lorenzo Dizon', phone: '+63 917 554 8890', email: 'roastery@cafeverde.ph', address: 'La Trinidad, Benguet & Poblacion, Makati', leadTimeDays: 2, rating: 4.9, status: 'Active' },
  { id: 'sup-5', name: 'Mt. Apo Spring Water Co.', contactPerson: 'Elena Magtanggol', phone: '+63 82 221 7740', email: 'springs@mtapowater.ph', address: 'Sta. Cruz, Davao del Sur', leadTimeDays: 6, rating: 4.8, status: 'Active' },
];

const IMG: Record<string, string[]> = {
  'cat-1': [
    'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-2': [
    'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1563822249366-3efb23b8e0c9?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-3': [
    'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-4': [
    'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1589733955941-5eeaf752f6dd?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-5': [
    'https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1527960471264-932f39eb5846?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-6': [
    'https://images.unsplash.com/photo-1622543925917-763c34d1a86e?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-7': [
    'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-8': [
    'https://images.unsplash.com/photo-1560023907-5f339617ea30?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-9': [
    'https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-10': [
    'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-11': [
    'https://images.unsplash.com/photo-1525385133512-2f3bdd039054?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-12': [
    'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1517578239113-b03992dcdd25?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-13': [
    'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1577805947697-89e18249d767?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-14': [
    'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-15': [
    'https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1595981267035-7b04ca84a82d?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-16': [
    'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-17': [
    'https://images.unsplash.com/photo-1535958636474-b021ee887b13?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-18': [
    'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-19': [
    'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1579722820308-d74e571900a9?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-20': [
    'https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1599321955726-e048426594af?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-21': [
    'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-22': [
    'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=700&q=80',
  ],
  'cat-23': [
    'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1560023907-5f339617ea30?auto=format&fit=crop&w=700&q=80',
  ],
};

interface ProductSeedSpec {
  name: string;
  catId: string;
  sub: string;
  supId: string;
  priceBase: number;
  volumes: string[];
  desc: string;
  ingredients: string;
  cal: number;
  sugar: string;
  caff: string;
  tags: string[];
  age?: boolean;
  lowStock?: boolean;
  expiringSoon?: boolean;
  soldCount: number;
  rating: number;
}

const PRODUCT_SPECS: ProductSeedSpec[] = [
  // Cat 1: Coffee (5)
  { name: 'Cafe Verde Cold Brew', catId: 'cat-1', sub: 'Cold Brew', supId: 'sup-4', priceBase: 120, volumes: ['330ml', '500ml', '1L'], desc: 'Slow-steeped Benguet Arabica with velvet cacao notes and clean sunlit finish.', ingredients: 'Filtered spring water, 100% Benguet Arabica coffee', cal: 10, sugar: '0g', caff: '165mg', tags: ['Best Seller', 'Zero Sugar', 'Local Roast'], soldCount: 412, rating: 4.9 },
  { name: 'Cordillera Single-Origin Espresso', catId: 'cat-1', sub: 'Espresso', supId: 'sup-4', priceBase: 110, volumes: ['250ml', '330ml'], desc: 'Dark roasted mountain beans pulled with hazelnut crema.', ingredients: 'Mountain spring water, Cordillera espresso roast', cal: 15, sugar: '0g', caff: '180mg', tags: ['Bold'], soldCount: 280, rating: 4.8 },
  { name: 'Oasis Oat Iced Latte', catId: 'cat-1', sub: 'Iced Coffee', supId: 'sup-4', priceBase: 145, volumes: ['330ml', '500ml'], desc: 'Chilled espresso folded into silky oat milk and muscovado whisper.', ingredients: 'Oat milk, Arabica espresso, organic muscovado', cal: 120, sugar: '8g', caff: '110mg', tags: ['Plant-Based', 'Popular'], soldCount: 356, rating: 4.9, lowStock: true },
  { name: 'Sagada Ground & Whole Beans', catId: 'cat-1', sub: 'Ground & Beans', supId: 'sup-4', priceBase: 360, volumes: ['250g', '500g'], desc: 'Medium-dark pine-shaded harvest ready for pour-over rituals.', ingredients: '100% Whole Sagada Arabica beans', cal: 0, sugar: '0g', caff: '95mg/cup', tags: ['Pantry'], soldCount: 194, rating: 4.7 },
  { name: 'Nescafe Gold Barista Reserve', catId: 'cat-1', sub: 'Instant Coffee', supId: 'sup-1', priceBase: 195, volumes: ['250ml', '500ml'], desc: 'Smooth golden roast crafted for effortless courtyard mornings.', ingredients: 'Water, soluble Arabica & Robusta blend, skimmed milk', cal: 85, sugar: '9g', caff: '90mg', tags: ['Classic'], soldCount: 230, rating: 4.6 },

  // Cat 2: Tea (5)
  { name: 'Oasis Matcha Latte', catId: 'cat-2', sub: 'Matcha', supId: 'sup-4', priceBase: 145, volumes: ['250ml', '330ml', '500ml'], desc: 'Ceremonial Uji matcha whisked into chilled almond-oat cream.', ingredients: 'Almond-oat milk, ceremonial matcha, raw agave', cal: 110, sugar: '7g', caff: '70mg', tags: ['Best Seller', 'Ceremonial'], soldCount: 448, rating: 4.9 },
  { name: 'Brown Sugar Pearl Milk Tea', catId: 'cat-2', sub: 'Milk Tea', supId: 'sup-1', priceBase: 135, volumes: ['330ml', '500ml'], desc: 'Roasted Assam black tea steeped with caramelized Negros cane.', ingredients: 'Assam black tea, whole milk, muscovado syrup', cal: 185, sugar: '18g', caff: '55mg', tags: ['Fan Favorite'], soldCount: 310, rating: 4.8 },
  { name: 'Jasmine Cloud Green Tea', catId: 'cat-2', sub: 'Green Tea', supId: 'sup-1', priceBase: 85, volumes: ['330ml', '500ml', '1L'], desc: 'Night-blooming jasmine blossoms infused over delicate green leaves.', ingredients: 'Spring water, organic green tea, jasmine petals', cal: 0, sugar: '0g', caff: '35mg', tags: ['Zero Sugar'], soldCount: 265, rating: 4.7 },
  { name: 'Chamomile Lemongrass Tisane', catId: 'cat-2', sub: 'Herbal Tea', supId: 'sup-4', priceBase: 95, volumes: ['330ml', '500ml'], desc: 'Caffeine-free dusk infusion of garden lemongrass and honeyed chamomile.', ingredients: 'Spring water, chamomile flowers, crushed lemongrass', cal: 5, sugar: '0g', caff: '0mg', tags: ['Caffeine-Free', 'Calm'], soldCount: 175, rating: 4.8, expiringSoon: true },
  { name: 'Calamansi Honey Iced Tea', catId: 'cat-2', sub: 'Iced Tea', supId: 'sup-2', priceBase: 75, volumes: ['330ml', '500ml', '1L'], desc: 'Sun-brewed black tea brightened with native calamansi and wildflower honey.', ingredients: 'Brewed black tea, calamansi juice, wildflower honey', cal: 90, sugar: '14g', caff: '40mg', tags: ['Refreshing'], soldCount: 340, rating: 4.7 },

  // Cat 3: Fresh Juices (4)
  { name: 'Fresh Mango Juice', catId: 'cat-3', sub: 'Tropical', supId: 'sup-3', priceBase: 115, volumes: ['330ml', '500ml', '1L'], desc: 'Guimaras Carabao mangoes pressed cold into liquid golden sunlight.', ingredients: '100% Pure Guimaras mango puree & juice', cal: 135, sugar: '22g', caff: '0mg', tags: ['Best Seller', 'Cold-Pressed'], soldCount: 490, rating: 4.9 },
  { name: 'Dalandan Orchard Press', catId: 'cat-3', sub: 'Citrus', supId: 'sup-3', priceBase: 105, volumes: ['330ml', '500ml'], desc: 'Zesty Philippine green mandarin squeezed fresh at dawn.', ingredients: '100% Fresh pressed dalandan citrus', cal: 95, sugar: '16g', caff: '0mg', tags: ['Vitamin C'], soldCount: 245, rating: 4.8, expiringSoon: true },
  { name: 'Emerald Oasis Green Juice', catId: 'cat-3', sub: 'Green Juice', supId: 'sup-4', priceBase: 155, volumes: ['250ml', '330ml'], desc: 'Kale, cucumber, green apple, and ginger root pressed raw.', ingredients: 'Cucumber, kale, green apple, calamansi, ginger', cal: 75, sugar: '9g', caff: '0mg', tags: ['Cold-Pressed', 'Wellness'], soldCount: 212, rating: 4.8, lowStock: true },
  { name: 'Golden Pineapple Cold-Press', catId: 'cat-3', sub: 'Cold-Pressed', supId: 'sup-3', priceBase: 120, volumes: ['330ml', '500ml', '1L'], desc: 'Sweet Bukidnon pineapple bottled with zero heat pasteurization.', ingredients: '100% Bukidnon sweet pineapple', cal: 115, sugar: '20g', caff: '0mg', tags: ['No Added Sugar'], soldCount: 298, rating: 4.9 },
  { name: 'Buko Pandan Cold-Pressed Splash', catId: 'cat-11', sub: 'Buko Juice', supId: 'sup-5', priceBase: 90, volumes: ['330ml', '500ml'], desc: 'Young green coconut steeped with aromatic garden pandan leaf.', ingredients: 'Young coconut water, pandan leaf infusion', cal: 60, sugar: '9g', caff: '0mg', tags: ['Island Pure'], soldCount: 185, rating: 4.8 },
  { name: 'Kalinga Roast Cortado Reserve', catId: 'cat-1', sub: 'Espresso', supId: 'sup-4', priceBase: 130, volumes: ['250ml', '330ml'], desc: 'Velvety highland espresso balanced with warm steamed milk.', ingredients: 'Kalinga Arabica espresso, steamed fresh milk', cal: 95, sugar: '6g', caff: '130mg', tags: ['Small Batch'], soldCount: 205, rating: 4.9 },
  { name: 'Oolong Peach Courtyard Steep', catId: 'cat-2', sub: 'Iced Tea', supId: 'sup-1', priceBase: 95, volumes: ['330ml', '500ml'], desc: 'Roasted Taiwan oolong leaves layered with sun-ripened white peach.', ingredients: 'Oolong tea, white peach puree, spring water', cal: 75, sugar: '12g', caff: '38mg', tags: ['Refreshing'], soldCount: 215, rating: 4.8 },
  { name: 'Palawan Watermelon Mint Press', catId: 'cat-14', sub: 'Hibiscus Refresher', supId: 'sup-3', priceBase: 105, volumes: ['330ml', '500ml'], desc: 'Cold-pressed crimson watermelon with crushed garden mint and lime.', ingredients: 'Watermelon juice, lime, spearmint leaves', cal: 70, sugar: '13g', caff: '0mg', tags: ['Summer'], soldCount: 230, rating: 4.9 },

  // Cat 4: Bottled Juices & Nectars (4)
  { name: 'Del Monte Four Seasons Nectar', catId: 'cat-4', sub: 'Pineapple Blend', supId: 'sup-3', priceBase: 65, volumes: ['250ml', '500ml', '1L'], desc: 'Classic symphony of pineapple, orange, mango, and guava.', ingredients: 'Water, pineapple, mango, orange, guava purees, vitamin C', cal: 120, sugar: '24g', caff: '0mg', tags: ['Family Classic'], soldCount: 380, rating: 4.7 },
  { name: 'Del Monte Pink Guava Nectar', catId: 'cat-4', sub: 'Guava Nectar', supId: 'sup-3', priceBase: 68, volumes: ['250ml', '1L'], desc: 'Velvety pink guava nectar kissed with tropical warmth.', ingredients: 'Water, pink guava puree, cane sugar, ascorbic acid', cal: 130, sugar: '25g', caff: '0mg', tags: ['Island Sweet'], soldCount: 210, rating: 4.6 },
  { name: 'Wild Berry Hibiscus Nectar', catId: 'cat-4', sub: 'Berry Blend', supId: 'sup-3', priceBase: 110, volumes: ['330ml', '1L'], desc: 'Crushed blackberries, strawberries, and steeped crimson hibiscus.', ingredients: 'Berry blend puree, hibiscus infusion, filtered water', cal: 105, sugar: '19g', caff: '0mg', tags: ['Antioxidant'], soldCount: 165, rating: 4.7 },
  { name: 'Sunburst Ripe Mango Nectar', catId: 'cat-4', sub: 'Mango Nectar', supId: 'sup-3', priceBase: 72, volumes: ['250ml', '500ml', '1L'], desc: 'Silky bottled mango nectar for sunlit lunches.', ingredients: 'Water, mango puree, cane sugar, citric acid', cal: 135, sugar: '26g', caff: '0mg', tags: ['Popular'], soldCount: 274, rating: 4.8 },

  // Cat 5: Soft Drinks (4)
  { name: 'Coca-Cola Original Glass', catId: 'cat-5', sub: 'Cola', supId: 'sup-2', priceBase: 38, volumes: ['250ml', '330ml', '1L'], desc: 'Crisp sparkling cola served chilled in classic glass or bottle.', ingredients: 'Carbonated water, sugar, caramel color, natural flavors', cal: 138, sugar: '35g', caff: '32mg', tags: ['Classic'], soldCount: 520, rating: 4.8 },
  { name: 'Sprite Lemon-Lime Crisp', catId: 'cat-5', sub: 'Lemon-Lime', supId: 'sup-2', priceBase: 36, volumes: ['330ml', '500ml', '1L'], desc: 'Clear citrus fizz that cuts through afternoon heat.', ingredients: 'Carbonated water, sugar, citric acid, lemon-lime oils', cal: 130, sugar: '33g', caff: '0mg', tags: ['Caffeine-Free'], soldCount: 410, rating: 4.7 },
  { name: 'Royal Tru-Orange Sparkle', catId: 'cat-5', sub: 'Orange Soda', supId: 'sup-2', priceBase: 36, volumes: ['330ml', '1L'], desc: 'Bright sun-kissed orange soda with playful effervescence.', ingredients: 'Carbonated water, cane sugar, orange juice concentrate', cal: 140, sugar: '36g', caff: '0mg', tags: ['Citrus'], soldCount: 305, rating: 4.6 },
  { name: 'Sarsaparilla Heritage Root Beer', catId: 'cat-5', sub: 'Root Beer', supId: 'sup-2', priceBase: 55, volumes: ['330ml', '500ml'], desc: 'Vanilla bean, wintergreen, and botanical sarsaparilla fizz.', ingredients: 'Carbonated water, cane sugar, sarsaparilla root extract', cal: 145, sugar: '34g', caff: '0mg', tags: ['Botanical'], soldCount: 188, rating: 4.8 },

  // Cat 6: Energy Drinks (3)
  { name: 'Oasis Citrus Guarana Lift', catId: 'cat-6', sub: 'Tropical Boost', supId: 'sup-2', priceBase: 88, volumes: ['250ml', '330ml'], desc: 'Clean botanical lift powered by Amazonian guarana and yuzu.', ingredients: 'Sparkling water, guarana extract, yuzu, B-vitamins', cal: 65, sugar: '12g', caff: '110mg', tags: ['Natural Energy'], soldCount: 190, rating: 4.7 },
  { name: 'Cobra Berry Zero', catId: 'cat-6', sub: 'Sugar-Free', supId: 'sup-2', priceBase: 48, volumes: ['250ml', '330ml'], desc: 'Crisp mixed berry vitality with zero sugar and B-complex.', ingredients: 'Water, taurine, caffeine, B3/B6/B12, berry flavor', cal: 10, sugar: '0g', caff: '95mg', tags: ['Sugar-Free'], soldCount: 245, rating: 4.5 },
  { name: 'Solaris Ginger Vitality Tonic', catId: 'cat-6', sub: 'Original', supId: 'sup-4', priceBase: 95, volumes: ['250ml', '330ml'], desc: 'Fiery pressed ginger with green tea caffeine for focused hours.', ingredients: 'Filtered water, ginger juice, green tea extract, honey', cal: 55, sugar: '10g', caff: '85mg', tags: ['Clean Focus'], soldCount: 142, rating: 4.8, lowStock: true },

  // Cat 7: Sports & Electrolyte Drinks (3)
  { name: 'Powerade Mountain Berry Blast', catId: 'cat-7', sub: 'Isotonic', supId: 'sup-2', priceBase: 48, volumes: ['330ml', '500ml'], desc: 'Replenishing ION4 electrolytes for humid tropical training.', ingredients: 'Water, sucrose, sodium, potassium, magnesium, B-vitamins', cal: 80, sugar: '19g', caff: '0mg', tags: ['Hydration'], soldCount: 315, rating: 4.6 },
  { name: 'Aquarius Calamansi Electrolytes', catId: 'cat-7', sub: 'Citrus Recovery', supId: 'sup-2', priceBase: 52, volumes: ['500ml', '1L'], desc: 'Light citrus-mineral isotonic balance with crisp finish.', ingredients: 'Water, calamansi extract, sea salt minerals, citric acid', cal: 60, sugar: '14g', caff: '0mg', tags: ['Recovery'], soldCount: 260, rating: 4.7 },
  { name: 'Oasis Sea Salt Lychee Ion', catId: 'cat-7', sub: 'Low-Calorie', supId: 'sup-5', priceBase: 72, volumes: ['330ml', '500ml'], desc: 'Mindoro sea salt minerals paired with floral lychee.', ingredients: 'Spring water, lychee essence, sea salt, potassium', cal: 35, sugar: '6g', caff: '0mg', tags: ['Low-Calorie'], soldCount: 178, rating: 4.8 },

  // Cat 8: Bottled Water (4)
  { name: 'Mt. Apo Spring Water', catId: 'cat-8', sub: 'Mineral', supId: 'sup-5', priceBase: 25, volumes: ['330ml', '500ml', '1L'], desc: 'Naturally filtered through volcanic basalt in Mindanao.', ingredients: '100% Natural volcanic spring water', cal: 0, sugar: '0g', caff: '0mg', tags: ['Best Seller', 'Pure'], soldCount: 680, rating: 4.9 },
  { name: 'Mt. Apo Alkaline pH 9.2', catId: 'cat-8', sub: 'Alkaline', supId: 'sup-5', priceBase: 38, volumes: ['500ml', '1L'], desc: 'Smooth high-alkalinity spring water balanced for daily calm.', ingredients: 'Alkaline spring water with natural electrolytes', cal: 0, sugar: '0g', caff: '0mg', tags: ['Alkaline'], soldCount: 390, rating: 4.8 },
  { name: 'Wilkins Distilled Pure', catId: 'cat-8', sub: 'Purified', supId: 'sup-2', priceBase: 22, volumes: ['500ml', '1L'], desc: 'Steam-distilled purity trusted across every household.', ingredients: '100% Steam-distilled purified water', cal: 0, sugar: '0g', caff: '0mg', tags: ['Essential'], soldCount: 540, rating: 4.8 },
  { name: 'Sierra Madre Sparkling Glass', catId: 'cat-8', sub: 'Sparkling', supId: 'sup-5', priceBase: 65, volumes: ['330ml', '750ml'], desc: 'Fine champagne-like effervescence from protected mountain springs.', ingredients: 'Carbonated natural mineral spring water', cal: 0, sugar: '0g', caff: '0mg', tags: ['Table Water'], soldCount: 224, rating: 4.9 },

  // Cat 9: Smoothies & Shakes (3)
  { name: 'Mango Chia Sun Smoothie', catId: 'cat-9', sub: 'Fruit Smoothies', supId: 'sup-3', priceBase: 145, volumes: ['330ml', '500ml'], desc: 'Ripe Carabao mango whirled with soaked chia and coconut cream.', ingredients: 'Mango, coconut cream, organic chia seeds, lime', cal: 210, sugar: '22g', caff: '0mg', tags: ['Fiber Rich'], soldCount: 198, rating: 4.8, expiringSoon: true },
  { name: 'Avocado Pandan Velvet Shake', catId: 'cat-9', sub: 'Green Blends', supId: 'sup-4', priceBase: 160, volumes: ['330ml', '500ml'], desc: 'Creamy Davao avocado infused with fragrant pandan leaf.', ingredients: 'Avocado, oat milk, pandan extract, cane honey', cal: 240, sugar: '14g', caff: '0mg', tags: ['Signature'], soldCount: 225, rating: 4.9 },
  { name: 'Cacao Banana Protein Shake', catId: 'cat-9', sub: 'Protein Shakes', supId: 'sup-1', priceBase: 170, volumes: ['330ml', '500ml'], desc: '22g plant protein blended with roasted cacao and Saba banana.', ingredients: 'Pea protein, banana, cacao, almond milk', cal: 260, sugar: '11g', caff: '12mg', tags: ['22g Protein'], soldCount: 184, rating: 4.8 },

  // Cat 10: Milk & Dairy Drinks (4)
  { name: 'Batangas Farm Fresh Milk', catId: 'cat-10', sub: 'Fresh Milk', supId: 'sup-1', priceBase: 95, volumes: ['250ml', '500ml', '1L'], desc: 'Pasture-raised whole milk gently pasteurized for sweet creaminess.', ingredients: '100% Pure fresh cow milk', cal: 150, sugar: '12g', caff: '0mg', tags: ['Farm Fresh'], soldCount: 330, rating: 4.9, expiringSoon: true },
  { name: 'Chuckie Belgian Chocolate Milk', catId: 'cat-10', sub: 'Chocolate Milk', supId: 'sup-1', priceBase: 45, volumes: ['250ml', '500ml'], desc: 'Smooth chocolate milk loved across quiet afternoons.', ingredients: 'Milk, cocoa powder, cane sugar, vitamins', cal: 170, sugar: '21g', caff: '5mg', tags: ['Classic'], soldCount: 410, rating: 4.8 },
  { name: 'Oasis Barista Oat Milk', catId: 'cat-10', sub: 'Plant Milk', supId: 'sup-4', priceBase: 140, volumes: ['500ml', '1L'], desc: 'Velvety whole-grain oat milk formulated to micro-foam effortlessly.', ingredients: 'Water, organic oats, cold-pressed sunflower oil, sea salt', cal: 120, sugar: '4g', caff: '0mg', tags: ['Dairy-Free'], soldCount: 295, rating: 4.9 },
  { name: 'Yakult Probiotic Cultured Drink', catId: 'cat-10', sub: 'Yogurt Drinks', supId: 'sup-1', priceBase: 60, volumes: ['325ml (5-pack)', '650ml (10-pack)'], desc: 'Live Shirota strains supporting serene daily digestion.', ingredients: 'Skimmed milk, sugar, L. casei Shirota', cal: 50, sugar: '10g', caff: '0mg', tags: ['Probiotic'], soldCount: 375, rating: 4.9 },

  // Cat 11: Coconut Drinks (3)
  { name: 'Siargao Pure Buko Juice', catId: 'cat-11', sub: 'Buko Juice', supId: 'sup-5', priceBase: 75, volumes: ['330ml', '500ml', '1L'], desc: 'Tender young coconut water with delicate translucent pulp.', ingredients: '100% Young green coconut water and pulp', cal: 65, sugar: '11g', caff: '0mg', tags: ['Island Pure'], soldCount: 360, rating: 4.9 },
  { name: 'Oasis Pressed Coconut Water', catId: 'cat-11', sub: 'Coconut Water', supId: 'sup-3', priceBase: 65, volumes: ['330ml', '500ml', '1L'], desc: 'Crisp electrolyte-rich coconut hydration chilled in glass.', ingredients: '100% Pure coconut water, vitamin C', cal: 45, sugar: '9g', caff: '0mg', tags: ['Electrolytes'], soldCount: 310, rating: 4.8 },
  { name: 'Velvet Drinking Coconut Milk', catId: 'cat-11', sub: 'Coconut Milk', supId: 'sup-3', priceBase: 115, volumes: ['330ml', '1L'], desc: 'Lightly pressed coconut milk crafted for smoothies and matcha.', ingredients: 'Filtered water, coconut cream, sea salt', cal: 80, sugar: '2g', caff: '0mg', tags: ['Keto-Friendly'], soldCount: 155, rating: 4.7 },

  // Cat 12: Hot Chocolate & Cocoa (3)
  { name: 'Davao Heirloom Tablea Cocoa', catId: 'cat-12', sub: 'Tablea Cocoa', supId: 'sup-4', priceBase: 140, volumes: ['250ml', '500ml'], desc: 'Stone-ground Davao cacao nibs whisked into rich comforting nectar.', ingredients: 'Oat-dairy blend, 70% Davao tablea cacao, muscovado', cal: 190, sugar: '15g', caff: '18mg', tags: ['Single-Origin'], soldCount: 215, rating: 4.9 },
  { name: 'Milo Activ-Go Ready Pour', catId: 'cat-12', sub: 'Dark Chocolate', supId: 'sup-1', priceBase: 42, volumes: ['250ml', '500ml'], desc: 'Malted barley and cocoa crafted for active mornings.', ingredients: 'Water, malt extract, cocoa, milk solids, vitamins', cal: 150, sugar: '16g', caff: '8mg', tags: ['Classic'], soldCount: 430, rating: 4.8 },
  { name: 'Cinnamon Cardamom Spiced Cocoa', catId: 'cat-12', sub: 'Spiced Cocoa', supId: 'sup-4', priceBase: 155, volumes: ['250ml', '330ml'], desc: 'Warm dark chocolate steeped with Ceylon cinnamon and green cardamom.', ingredients: 'Dark cacao, whole milk, cinnamon, cardamom, vanilla', cal: 195, sugar: '14g', caff: '16mg', tags: ['Artisanal'], soldCount: 130, rating: 4.8, lowStock: true },

  // Cat 13: Frappes & Blended Drinks (3)
  { name: 'Caramel Salt Coffee Frappe', catId: 'cat-13', sub: 'Coffee Frappe', supId: 'sup-4', priceBase: 165, volumes: ['330ml', '500ml'], desc: 'Blended Arabica, burnt caramel ribbon, and Bohol sea salt.', ingredients: 'Espresso, milk, burnt caramel, sea salt', cal: 250, sugar: '26g', caff: '95mg', tags: ['Indulgent'], soldCount: 240, rating: 4.8 },
  { name: 'Dark Mocha Java Blend', catId: 'cat-13', sub: 'Mocha Blend', supId: 'sup-1', priceBase: 160, volumes: ['330ml', '500ml'], desc: 'Chilled espresso folded with dark cocoa nibs and cream.', ingredients: 'Arabica coffee, dark cocoa, milk, cane sugar', cal: 240, sugar: '24g', caff: '105mg', tags: ['Popular'], soldCount: 215, rating: 4.7 },
  { name: 'Kyoto Matcha Cream Frappe', catId: 'cat-13', sub: 'Matcha Cream', supId: 'sup-4', priceBase: 175, volumes: ['330ml', '500ml'], desc: 'Velvety blended matcha finished with Madagascar vanilla cloud.', ingredients: 'Ceremonial matcha, whole milk, vanilla bean', cal: 230, sugar: '21g', caff: '60mg', tags: ['Signature'], soldCount: 268, rating: 4.9 },

  // Cat 14: Lemonades & Refreshers (3)
  { name: 'Courtyard Calamansi Mint Cooler', catId: 'cat-14', sub: 'Calamansi Cooler', supId: 'sup-3', priceBase: 85, volumes: ['330ml', '500ml', '1L'], desc: 'Freshly squeezed calamansi with muddled garden spearmint.', ingredients: 'Spring water, calamansi juice, cane syrup, mint', cal: 80, sugar: '15g', caff: '0mg', tags: ['Best Seller'], soldCount: 395, rating: 4.9 },
  { name: 'Sunlit Meyer Lemonade', catId: 'cat-14', sub: 'Classic Lemonade', supId: 'sup-3', priceBase: 95, volumes: ['330ml', '500ml'], desc: 'Bright tart-sweet lemon press with botanical clarity.', ingredients: 'Spring water, Meyer lemon juice, raw cane sugar', cal: 95, sugar: '18g', caff: '0mg', tags: ['Crisp'], soldCount: 250, rating: 4.8 },
  { name: 'Crimson Hibiscus Berry Refresher', catId: 'cat-14', sub: 'Hibiscus Refresher', supId: 'sup-4', priceBase: 110, volumes: ['330ml', '500ml'], desc: 'Ruby hibiscus petals steeped with lime zest and raspberry.', ingredients: 'Hibiscus flower tea, raspberry puree, lime', cal: 70, sugar: '12g', caff: '0mg', tags: ['Botanical'], soldCount: 220, rating: 4.8 },

  // Cat 15: Kombucha & Fermented Drinks (3)
  { name: 'Ginger Turmeric Living Kombucha', catId: 'cat-15', sub: 'Ginger Turmeric', supId: 'sup-4', priceBase: 135, volumes: ['330ml', '500ml'], desc: 'Effervescent 14-day ferment with wild turmeric and ginger root.', ingredients: 'Fermented green tea, ginger, turmeric, raw cane', cal: 45, sugar: '6g', caff: '12mg', tags: ['Probiotic', 'Raw'], soldCount: 235, rating: 4.9 },
  { name: 'Roselle Hibiscus Kombucha', catId: 'cat-15', sub: 'Berry Hibiscus', supId: 'sup-4', priceBase: 135, volumes: ['330ml', '500ml'], desc: 'Tart ruby ferment balanced with subtle floral sweetness.', ingredients: 'Fermented oolong tea, roselle hibiscus, berry', cal: 48, sugar: '7g', caff: '14mg', tags: ['Gut Health'], soldCount: 189, rating: 4.8, expiringSoon: true },
  { name: 'High-Mountain Oolong Raw Booch', catId: 'cat-15', sub: 'Oolong Raw', supId: 'sup-4', priceBase: 130, volumes: ['330ml', '500ml'], desc: 'Crisp unflavored oolong kombucha with champagne effervescence.', ingredients: 'Organic oolong tea, living SCOBY culture', cal: 35, sugar: '4g', caff: '18mg', tags: ['Low Sugar'], soldCount: 162, rating: 4.7 },

  // Cat 16: Mocktails & Specialty Drinks (3)
  { name: 'Yuzu Rosemary Botanical Spritz', catId: 'cat-16', sub: 'Yuzu Tonic', supId: 'sup-2', priceBase: 140, volumes: ['250ml', '330ml'], desc: 'Zero-proof citrus aperitif layered with aromatic rosemary.', ingredients: 'Sparkling spring water, yuzu juice, rosemary extract, quinine', cal: 55, sugar: '10g', caff: '0mg', tags: ['Zero-Proof'], soldCount: 205, rating: 4.9 },
  { name: 'Garden Cucumber Virgin Mojito', catId: 'cat-16', sub: 'Virgin Mojito', supId: 'sup-2', priceBase: 130, volumes: ['250ml', '330ml'], desc: 'Cool pressed cucumber, lime, and crushed mint sparkle.', ingredients: 'Sparkling water, cucumber juice, lime, spearmint', cal: 50, sugar: '9g', caff: '0mg', tags: ['Courtyard Favorite'], soldCount: 218, rating: 4.8 },
  { name: 'Blood Orange Elderflower Tonic', catId: 'cat-16', sub: 'Botanical Spritz', supId: 'sup-4', priceBase: 148, volumes: ['250ml', '330ml'], desc: 'Bittersweet Sicilian orange notes with delicate elderflower.', ingredients: 'Sparkling water, blood orange, elderflower, gentian root', cal: 65, sugar: '11g', caff: '0mg', tags: ['Aperitif'], soldCount: 174, rating: 4.9, lowStock: true },

  // Cat 17: Beer & Craft Beverages (3 - ageRestricted)
  { name: 'San Miguel Pale Pilsen Craft Can', catId: 'cat-17', sub: 'Craft Pale Ale', supId: 'sup-2', priceBase: 78, volumes: ['330ml', '500ml'], desc: 'Crisp heritage lager brewed with golden malted barley and hops.', ingredients: 'Water, malted barley, hops, brewer yeast', cal: 145, sugar: '0g', caff: '0mg', tags: ['18+ Verified'], age: true, soldCount: 310, rating: 4.8 },
  { name: 'Engkanto Mango Nation Hazy IPA', catId: 'cat-17', sub: 'Craft Pale Ale', supId: 'sup-4', priceBase: 165, volumes: ['330ml'], desc: 'Philippine craft IPA bursting with real green mango aroma.', ingredients: 'Malted barley, oats, wheat, mango puree, Citra hops', cal: 190, sugar: '3g', caff: '0mg', tags: ['Craft', '18+ Verified'], age: true, soldCount: 225, rating: 4.9 },
  { name: 'Heineken 0.0 Non-Alcoholic Malt', catId: 'cat-17', sub: 'Non-Alcoholic Malt', supId: 'sup-2', priceBase: 85, volumes: ['330ml'], desc: 'Refreshing malted brew with 0.0% alcohol and fruity undertones.', ingredients: 'Water, malted barley, hop extract', cal: 69, sugar: '4g', caff: '0mg', tags: ['0.0% ABV', '18+ Verified'], age: true, soldCount: 160, rating: 4.7 },

  // Cat 18: Wine & Spirits (3 - ageRestricted)
  { name: 'Sanctuary Reserve Cabernet Sauvignon', catId: 'cat-18', sub: 'Red Wine', supId: 'sup-3', priceBase: 780, volumes: ['750ml'], desc: 'Velvety dark plum and cedarwood aged in French oak.', ingredients: '100% Fermented Cabernet Sauvignon grapes, sulfites', cal: 620, sugar: '2g', caff: '0mg', tags: ['Cellar', '18+ Verified'], age: true, soldCount: 112, rating: 4.9 },
  { name: 'Coastal Breeze Sauvignon Blanc', catId: 'cat-18', sub: 'White Wine', supId: 'sup-3', priceBase: 720, volumes: ['750ml'], desc: 'Crisp gooseberry, lime zest, and wet stone minerality.', ingredients: '100% Fermented Sauvignon Blanc grapes, sulfites', cal: 590, sugar: '3g', caff: '0mg', tags: ['Chilled', '18+ Verified'], age: true, soldCount: 98, rating: 4.8 },
  { name: 'Archipelago Botanical Dry Gin', catId: 'cat-18', sub: 'Botanical Gin', supId: 'sup-4', priceBase: 1250, volumes: ['700ml'], desc: 'Small-batch gin distilled with calamansi peel, sampaguita, and juniper.', ingredients: 'Grain spirit, juniper, calamansi peel, pomelo, sampaguita', cal: 680, sugar: '0g', caff: '0mg', tags: ['Artisanal', '18+ Verified'], age: true, soldCount: 84, rating: 4.9, lowStock: true },

  // Cat 19: Drink Mixes & Powders (3)
  { name: 'Nestle Nestea Lemon Sachet Pack', catId: 'cat-19', sub: 'Sachets', supId: 'sup-1', priceBase: 145, volumes: ['250g (10-pack)', '500g'], desc: 'Instant iced tea crystals brightened with sunlit lemon.', ingredients: 'Sugar, tea extract, citric acid, vitamin C', cal: 70, sugar: '16g', caff: '15mg', tags: ['Pantry'], soldCount: 280, rating: 4.7 },
  { name: 'Oasis Whey Vanilla Isolate', catId: 'cat-19', sub: 'Protein Shakes', supId: 'sup-1', priceBase: 980, volumes: ['500g', '1kg'], desc: 'Clean grass-fed vanilla protein powder for effortless recovery.', ingredients: 'Whey protein isolate, natural vanilla bean, stevia', cal: 115, sugar: '1g', caff: '0mg', tags: ['25g Protein'], soldCount: 145, rating: 4.8 },
  { name: 'Ceremonial Matcha Tin Powder', catId: 'cat-19', sub: 'Instant Mix', supId: 'sup-4', priceBase: 540, volumes: ['50g', '100g'], desc: 'First-harvest shade-grown Japanese matcha sealed in amber tin.', ingredients: '100% Stone-ground organic green tea leaves', cal: 5, sugar: '0g', caff: '68mg', tags: ['Ceremonial'], soldCount: 192, rating: 4.9 },

  // Cat 20: Syrups, Sweeteners & Toppings (3)
  { name: 'Madagascar Vanilla Bean Syrup', catId: 'cat-20', sub: 'Flavored Syrup', supId: 'sup-4', priceBase: 320, volumes: ['330ml', '750ml'], desc: 'Pure cane syrup infused with split Madagascar vanilla pods.', ingredients: 'Pure cane sugar, spring water, vanilla bean extract', cal: 60, sugar: '15g', caff: '0mg', tags: ['Barista'], soldCount: 210, rating: 4.8 },
  { name: 'Muscovado Brown Sugar Pearls', catId: 'cat-20', sub: 'Pearls/Boba', supId: 'sup-1', priceBase: 185, volumes: ['500g', '1kg'], desc: 'Chewy tapioca pearls ready in 5 minutes for courtyard milk teas.', ingredients: 'Tapioca starch, water, dark muscovado sugar', cal: 130, sugar: '12g', caff: '0mg', tags: ['Boba'], soldCount: 265, rating: 4.7 },
  { name: 'Oat Creamer Barista Silk', catId: 'cat-20', sub: 'Creamer', supId: 'sup-1', priceBase: 175, volumes: ['500ml', '1L'], desc: 'Rich plant-based creamer with subtle caramel warmth.', ingredients: 'Oat base, coconut cream, cane sugar', cal: 45, sugar: '3g', caff: '0mg', tags: ['Plant-Based'], soldCount: 180, rating: 4.8 },

  // Cat 21: Gift Sets & Bundles (3)
  { name: 'Sunlit Morning Ritual Flight', catId: 'cat-21', sub: 'Morning Ritual Sets', supId: 'sup-4', priceBase: 580, volumes: ['4 x 330ml Box'], desc: 'Cold Brew, Matcha Latte, Mango Press, and Calamansi Cooler in linen box.', ingredients: 'Assorted Cafe Verde & Oasis House signature bottles', cal: 100, sugar: '12g', caff: '65mg', tags: ['Gift Ready', 'Best Seller'], soldCount: 165, rating: 5.0 },
  { name: 'Courtyard Botanical Aperitif Set', catId: 'cat-21', sub: 'Tasting Flights', supId: 'sup-4', priceBase: 690, volumes: ['4 x 330ml Box'], desc: 'Four zero-proof botanical tonics curated for unhurried evenings.', ingredients: 'Yuzu Tonic, Cucumber Mojito, Blood Orange Spritz, Kombucha', cal: 55, sugar: '9g', caff: '0mg', tags: ['Gift Ready'], soldCount: 128, rating: 4.9 },
  { name: 'Island Hydration Trio', catId: 'cat-21', sub: 'Tasting Flights', supId: 'sup-5', priceBase: 280, volumes: ['3 x 500ml Box'], desc: 'Mt. Apo Spring, Siargao Buko Juice, and Sea Salt Lychee Ion.', ingredients: 'Natural spring water, coconut water, electrolytes', cal: 35, sugar: '6g', caff: '0mg', tags: ['Wellness'], soldCount: 150, rating: 4.8 },

  // Cat 22: Seasonal Specials (3)
  { name: 'Solstice Pomelo Rose Spritz', catId: 'cat-22', sub: 'Solstice Citrus', supId: 'sup-3', priceBase: 145, volumes: ['330ml', '500ml'], desc: 'Davao pink pomelo sparkling with Damascus rosewater.', ingredients: 'Sparkling water, Davao pomelo juice, rosewater, agave', cal: 75, sugar: '14g', caff: '0mg', tags: ['Limited Harvest'], soldCount: 190, rating: 4.9 },
  { name: 'Monsoon Spiced Chai Latte', catId: 'cat-22', sub: 'Monsoon Spice', supId: 'sup-4', priceBase: 150, volumes: ['330ml', '500ml'], desc: 'Black tea simmered with star anise, clove, ginger, and oat milk.', ingredients: 'Assam tea, oat milk, ginger, cardamom, star anise', cal: 140, sugar: '12g', caff: '45mg', tags: ['Seasonal'], soldCount: 175, rating: 4.8 },
  { name: 'Summer Sun Mango Matcha', catId: 'cat-22', sub: 'Solstice Citrus', supId: 'sup-4', priceBase: 165, volumes: ['330ml', '500ml'], desc: 'Layered Carabao mango nectar beneath vibrant Uji matcha.', ingredients: 'Guimaras mango puree, oat milk, ceremonial matcha', cal: 165, sugar: '19g', caff: '60mg', tags: ['Seasonal', 'Limited'], soldCount: 230, rating: 4.9 },

  // Cat 23: Bulk / Wholesale (3)
  { name: 'Mt. Apo Spring Case (24 Bottles)', catId: 'cat-23', sub: 'Pantry Packs', supId: 'sup-5', priceBase: 520, volumes: ['24 x 500ml Case'], desc: 'Hospitality case of volcanic spring water for studios and retreats.', ingredients: '100% Natural volcanic spring water', cal: 0, sugar: '0g', caff: '0mg', tags: ['Wholesale'], soldCount: 140, rating: 4.9 },
  { name: 'Cafe Verde Cold Brew Barista Case', catId: 'cat-23', sub: 'Cafe Cases', supId: 'sup-4', priceBase: 1280, volumes: ['12 x 330ml Case'], desc: 'Cafe-ready chilled cold brew bottles at wholesale margin.', ingredients: 'Filtered spring water, 100% Benguet Arabica', cal: 10, sugar: '0g', caff: '165mg', tags: ['Wholesale'], soldCount: 95, rating: 4.9 },
  { name: 'Del Monte Juice Pantry Assortment', catId: 'cat-23', sub: 'Pantry Packs', supId: 'sup-3', priceBase: 720, volumes: ['12 x 1L Case'], desc: 'Assorted Mango, Pineapple, and Four Seasons 1L packs.', ingredients: 'Fruit purees, water, vitamin C', cal: 125, sugar: '22g', caff: '0mg', tags: ['Wholesale'], soldCount: 110, rating: 4.8 },
];

function buildProducts(): Product[] {
  const now = new Date('2026-12-12T07:00:00Z');
  return PRODUCT_SPECS.map((spec, idx) => {
    const id = `prod-${idx + 1}`;
    const sku = `OHB-${String(idx + 101).padStart(4, '0')}`;
    const imgs = IMG[spec.catId] || IMG['cat-1'];
    const imgUrl = imgs[idx % imgs.length];
    const altImg = imgs[(idx + 1) % imgs.length];

    const createdOffsetDays = (idx * 7) % 900;
    const createdDate = new Date(now.getTime() - createdOffsetDays * 86400000);

    const variants = spec.volumes.map((vol, vIdx) => {
      const mult = vIdx === 0 ? 1 : vIdx === 1 ? 1.38 : 2.15;
      const price = Math.round((spec.priceBase * mult) / 5) * 5;
      const cost = Math.round(price * 0.54);
      const reorderLevel = spec.catId === 'cat-23' ? 5 : 12;
      let stock = 34 + ((idx * 13 + vIdx * 17) % 65);
      if (spec.lowStock && vIdx === 0) stock = 4 + (idx % 5);
      if (idx === 17 && vIdx === 0) stock = 0; // Ensure one variant OOS for demo variety

      const expDays = spec.expiringSoon ? 8 + ((idx + vIdx * 4) % 18) : spec.catId === 'cat-1' ? 180 : 240;
      const expiryDate = new Date(now.getTime() + expDays * 86400000).toISOString().slice(0, 10);
      const locations = ['Main Warehouse', 'Cold Storage', 'Store Shelf'] as const;

      return {
        volume: vol,
        price,
        cost,
        stock,
        reorderLevel,
        location: locations[(idx + vIdx) % 3],
        expiryDate,
      };
    });

    const totalStock = variants.reduce((s, v) => s + v.stock, 0);

    return {
      id,
      sku,
      name: spec.name,
      categoryId: spec.catId,
      subcategory: spec.sub,
      description: spec.desc,
      variants,
      supplierId: spec.supId,
      shelfLifeDays: spec.expiringSoon ? 30 : 270,
      ingredients: spec.ingredients,
      nutrition: { calories: spec.cal, sugar: spec.sugar, caffeine: spec.caff },
      tags: spec.tags,
      ageRestricted: Boolean(spec.age),
      status: totalStock === 0 ? 'Out of Stock' : 'Active',
      images: [imgUrl, altImg],
      createdAt: createdDate.toISOString(),
      soldCount: spec.soldCount,
      ratingAvg: spec.rating,
    };
  });
}

export const SEED_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    name: 'Maria Santos',
    email: 'maria.santos@oasishouse.ph',
    phone: '+63 917 823 4109',
    addresses: ['48 Lacson St, Mandalagan, Bacolod City', '12 Burgos Extension, Villamonte, Bacolod City'],
    savedAddresses: [
      { id: 'addr-1', label: 'Home · Mandalagan', street: '48 Lacson St, Mandalagan', city: 'Bacolod City', region: 'Bacolod City', isDefault: true },
      { id: 'addr-2', label: 'Studio · Villamonte', street: '12 Burgos Extension, Villamonte', city: 'Bacolod City', region: 'Bacolod City', isDefault: false },
    ],
    region: 'Bacolod City',
    loyaltyPoints: 1420,
    joinDate: '2024-02-14T08:00:00Z',
    status: 'Active',
  },
  {
    id: 'cust-2',
    name: 'Juan Dela Cruz',
    email: 'juan.delacruz@example.ph',
    phone: '+63 918 442 1920',
    addresses: ['214 Circumferential Rd, Zone 12, Talisay City'],
    region: 'Talisay City',
    loyaltyPoints: 890,
    joinDate: '2024-05-03T10:00:00Z',
    status: 'Active',
  },
  {
    id: 'cust-3',
    name: 'Angela Reyes',
    email: 'angela.reyes@example.ph',
    phone: '+63 927 610 3345',
    addresses: ['88 Rizal St, Heritage District, Silay City'],
    region: 'Silay City',
    loyaltyPoints: 1180,
    joinDate: '2024-07-19T09:30:00Z',
    status: 'Active',
  },
  {
    id: 'cust-4',
    name: 'Mateo Soriano',
    email: 'mateo.soriano@example.ph',
    phone: '+63 915 789 2211',
    addresses: ['19 Provincial Rd, Poblacion II, E.B. Magalona'],
    region: 'E.B. Magalona',
    loyaltyPoints: 640,
    joinDate: '2024-11-11T14:00:00Z',
    status: 'Active',
  },
  {
    id: 'cust-5',
    name: 'Camille Navarro',
    email: 'camille.navarro@example.ph',
    phone: '+63 920 334 9012',
    addresses: ['7 Araneta Ave, Singcang, Bacolod City'],
    region: 'Bacolod City',
    loyaltyPoints: 950,
    joinDate: '2025-01-22T11:15:00Z',
    status: 'Active',
  },
  {
    id: 'cust-6',
    name: 'Gabriel Lim',
    email: 'gabriel.lim@example.ph',
    phone: '+63 917 501 7744',
    addresses: ['305 Matab-ang Coastal Rd, Talisay City'],
    region: 'Talisay City',
    loyaltyPoints: 510,
    joinDate: '2025-04-08T16:00:00Z',
    status: 'Active',
  },
  {
    id: 'cust-7',
    name: 'Sofia Mendoza',
    email: 'sofia.mendoza@example.ph',
    phone: '+63 998 214 6670',
    addresses: ['64 East Homes 4, Estefania, Bacolod City'],
    region: 'Bacolod City',
    loyaltyPoints: 320,
    joinDate: '2025-09-14T13:20:00Z',
    status: 'Blocked',
  },
  {
    id: 'cust-8',
    name: 'Lorenzo Tan',
    email: 'lorenzo.tan@example.ph',
    phone: '+63 917 902 5531',
    addresses: ['102 Mabini Ave, Guinhalaran, Silay City'],
    region: 'Silay City',
    loyaltyPoints: 775,
    joinDate: '2026-01-09T09:00:00Z',
    status: 'Active',
  },
];

export const SEED_PROMOTIONS: Promotion[] = [
  { id: 'promo-1', name: 'Courtyard Welcome', code: 'WELCOME10', type: 'percent', value: 10, minSpend: 200, startDate: '2024-01-01', endDate: '2027-12-31', active: true },
  { id: 'promo-2', name: 'Oasis Peso Privilege', code: 'OASIS50', type: 'fixed', value: 50, minSpend: 500, startDate: '2025-01-01', endDate: '2027-06-30', active: true },
  { id: 'promo-3', name: 'Solstice Citrus 15%', code: 'SUMMER15', type: 'percent', value: 15, minSpend: 400, categoryId: 'cat-3', startDate: '2026-01-01', endDate: '2027-03-31', active: true },
  { id: 'promo-4', name: 'Roastery Morning 20%', code: 'CAFE20', type: 'percent', value: 20, minSpend: 350, categoryId: 'cat-1', startDate: '2026-06-01', endDate: '2027-01-31', active: true },
  { id: 'promo-5', name: 'Spring Monsoon Past', code: 'MONSOON100', type: 'fixed', value: 100, minSpend: 800, startDate: '2025-06-01', endDate: '2025-10-31', active: true },
  { id: 'promo-6', name: 'New Year Botanical 2027', code: 'SOLSTICE27', type: 'percent', value: 12, minSpend: 600, startDate: '2027-01-01', endDate: '2027-02-28', active: true },
];

function buildThreeYearOrders(products: Product[], customers: Customer[]): Order[] {
  const orders: Order[] = [];
  const endTs = new Date('2026-12-12T06:30:00Z').getTime();
  const payments: PaymentMethod[] = ['GCash', 'Maya', 'Bank Card', 'COD', 'Cash'];
  const orderTypes = ['Delivery', 'Dine-In', 'Take-Out'] as const;
  const slots = ['Morning (9AM - 12PM)', 'Afternoon (1PM - 4PM)', 'Dusk (5PM - 8PM)'];

  // 132 deterministic orders spanning 2024, 2025, and 2026 (including today and last 90 days)
  for (let i = 0; i < 132; i++) {
    const orderNum = 1001 + i;
    const id = `OH-BEV-${orderNum}`;
    const customer = customers[i % customers.length];

    // Distribute across 3 years: last 50 orders in last 90 days, remaining 82 across 2024–mid 2026
    let daysAgo = 0;
    if (i < 3) {
      daysAgo = 0; // Today
    } else if (i < 48) {
      daysAgo = 1 + ((i * 2) % 88);
    } else {
      daysAgo = 92 + Math.round(((i - 48) / 84) * 980);
    }

    const createdAt = new Date(endTs - daysAgo * 86400000 - (i % 9) * 3600000);
    const itemCount = 1 + (i % 3);
    const items = [];
    let subtotal = 0;

    for (let j = 0; j < itemCount; j++) {
      const pIdx = (i * 5 + j * 11) % products.length;
      const prod = products[pIdx];
      const variant = prod.variants[j % prod.variants.length];
      const qty = 1 + ((i + j) % 3);
      items.push({
        productId: prod.id,
        volume: variant.volume,
        qty,
        price: variant.price,
        cost: variant.cost,
      });
      subtotal += variant.price * qty;
    }

    const promoCode = i % 5 === 0 ? 'WELCOME10' : i % 9 === 0 ? 'OASIS50' : undefined;
    const discount =
      promoCode === 'WELCOME10'
        ? Math.round(subtotal * 0.1 * 100) / 100
        : promoCode === 'OASIS50' && subtotal >= 500
        ? 50
        : 0;
    const net = Math.max(0, subtotal - discount);
    const vat = Math.round(net * 0.12 * 100) / 100;
    const deliveryFee = net >= 1000 ? 0 : 50;
    const total = Math.round((net + vat + deliveryFee) * 100) / 100;

    let status: OrderStatus = 'Completed';
    if (i === 0 || i === 4) status = 'Pending';
    else if (i === 1 || i === 5 || i === 9) status = 'Processing';
    else if (i === 2 || i === 7 || i === 12) status = 'Out for Delivery';
    else if (i % 19 === 0) status = 'Cancelled';

    const statusHistory: { status: OrderStatus; at: string }[] = [
      { status: 'Pending', at: createdAt.toISOString() },
    ];
    if (status === 'Processing' || status === 'Out for Delivery' || status === 'Completed') {
      statusHistory.push({
        status: 'Processing',
        at: new Date(createdAt.getTime() + 3600000 * 2).toISOString(),
      });
    }
    if (status === 'Out for Delivery' || status === 'Completed') {
      statusHistory.push({
        status: 'Out for Delivery',
        at: new Date(createdAt.getTime() + 3600000 * 6).toISOString(),
      });
    }
    if (status === 'Completed') {
      statusHistory.push({
        status: 'Completed',
        at: new Date(createdAt.getTime() + 3600000 * 14).toISOString(),
      });
    }
    if (status === 'Cancelled') {
      statusHistory.push({
        status: 'Cancelled',
        at: new Date(createdAt.getTime() + 3600000 * 1).toISOString(),
      });
    }

    orders.push({
      id,
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      orderType: orderTypes[i % orderTypes.length],
      items,
      subtotal,
      discount,
      promoCode: discount > 0 ? promoCode : undefined,
      vat,
      deliveryFee,
      total,
      paymentMethod: payments[i % payments.length],
      address: customer.addresses[0],
      region: customer.region,
      timeSlot: slots[i % slots.length],
      trackingNumber: `OH-TRK-${202600 + i}`,
      status,
      statusHistory,
      createdAt: createdAt.toISOString(),
    });
  }

  return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

function buildReviews(products: Product[], customers: Customer[]): Review[] {
  const comments = [
    'Bright, balanced, and deeply refreshing over ice in the afternoon sun.',
    'Arrived chilled and carefully packed. A quiet luxury in a glass bottle.',
    'Clean sweetness without artificial aftertaste—my daily courtyard ritual.',
    'Our studio keeps a crate of these in cold storage every single week.',
    'Velvety texture and unmistakable island character. Will reorder.',
    'Subtle floral aroma that pairs effortlessly with brunch.',
    'Crisp finish and thoughtfully balanced acidity. Truly well crafted.',
  ];
  return Array.from({ length: 28 }, (_, i) => {
    const prod = products[(i * 3) % products.length];
    const cust = customers[i % customers.length];
    const date = new Date(Date.parse('2026-12-10T09:00:00Z') - i * 4 * 86400000);
    return {
      id: `rev-${i + 1}`,
      productId: prod.id,
      customerName: cust.name,
      rating: i % 6 === 0 ? 4 : 5,
      comment: comments[i % comments.length],
      createdAt: date.toISOString(),
    };
  });
}

function buildPurchaseOrders(products: Product[]): PurchaseOrder[] {
  return [
    {
      id: 'PO-1001',
      supplierId: 'sup-4',
      items: [
        { productId: products[0].id, volume: products[0].variants[0].volume, qty: 40, unitCost: products[0].variants[0].cost },
        { productId: products[2].id, volume: products[2].variants[0].volume, qty: 30, unitCost: products[2].variants[0].cost },
      ],
      total: 40 * products[0].variants[0].cost + 30 * products[2].variants[0].cost,
      status: 'Received',
      createdAt: '2026-11-18T08:00:00Z',
      receivedAt: '2026-11-20T14:30:00Z',
    },
    {
      id: 'PO-1002',
      supplierId: 'sup-5',
      items: [
        { productId: products[24].id, volume: products[24].variants[1].volume, qty: 100, unitCost: products[24].variants[1].cost },
      ],
      total: 100 * products[24].variants[1].cost,
      status: 'Received',
      createdAt: '2026-11-28T09:15:00Z',
      receivedAt: '2026-12-03T11:00:00Z',
    },
    {
      id: 'PO-1003',
      supplierId: 'sup-3',
      items: [
        { productId: products[10].id, volume: products[10].variants[0].volume, qty: 35, unitCost: products[10].variants[0].cost },
      ],
      total: 35 * products[10].variants[0].cost,
      status: 'Sent',
      createdAt: '2026-12-08T10:00:00Z',
    },
    {
      id: 'PO-1004',
      supplierId: 'sup-2',
      items: [
        { productId: products[18].id, volume: products[18].variants[0].volume, qty: 50, unitCost: products[18].variants[0].cost },
      ],
      total: 50 * products[18].variants[0].cost,
      status: 'Draft',
      createdAt: '2026-12-11T15:30:00Z',
    },
  ];
}

export const SEED_SHIPPING_ZONES: ShippingZone[] = [
  { id: 'zone-1', name: 'Bacolod City Courtyard Express', region: 'Bacolod City', fee: 45, freeThreshold: 1000, estimatedDays: '30 – 60 mins', active: true },
  { id: 'zone-2', name: 'Talisay City North Corridor', region: 'Talisay City', fee: 60, freeThreshold: 1200, estimatedDays: '45 – 75 mins', active: true },
  { id: 'zone-3', name: 'Silay City Heritage Run', region: 'Silay City', fee: 75, freeThreshold: 1500, estimatedDays: '60 – 90 mins', active: true },
  { id: 'zone-4', name: 'E.B. Magalona Coastal Dispatch', region: 'E.B. Magalona', fee: 95, freeThreshold: 1800, estimatedDays: '75 – 120 mins', active: true },
];

export const SEED_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-204',
    customerId: 'cust-1',
    customerName: 'Maria Santos',
    subject: 'Cold Brew morning delivery window',
    message: 'Could my Salcedo delivery arrive before 10:30 AM for our courtyard brunch?',
    status: 'Open',
    createdAt: '2026-12-11T18:20:00Z',
    replies: [],
  },
  {
    id: 'TKT-203',
    customerId: 'cust-3',
    customerName: 'Angela Reyes',
    subject: 'Wholesale case pricing for Cebu studio',
    message: 'We would love 6 monthly cases of Oasis Matcha Latte for our pilates lounge.',
    status: 'Replied',
    createdAt: '2026-12-09T11:10:00Z',
    replies: [
      { sender: 'Regila Marie Conlu', text: 'Warm greetings Angela — we have reserved wholesale pricing under Category 23 and will email your Cebu freight quote today.', at: '2026-12-09T13:45:00Z' },
    ],
  },
];

export const SEED_RETURNS: ReturnRecord[] = [
  { id: 'RET-301', orderId: 'OH-BEV-1019', productId: 'prod-11', volume: '500ml', qty: 2, reason: 'Damaged in Transit', refundAmount: 310, status: 'Refunded', at: '2026-12-04T15:00:00Z' },
  { id: 'RET-302', orderId: 'OH-BEV-1038', productId: 'prod-9', volume: '330ml', qty: 1, reason: 'Expired', refundAmount: 95, status: 'Restocked', at: '2026-11-26T10:30:00Z' },
];

export const SEED_SIGN_IN_ATTEMPTS: SignInAttempt[] = [
  { id: 'auth-1', email: 'manager@oasishouse.com', success: true, ip: '192.168.1.24', at: '2026-12-12T06:45:00Z' },
  { id: 'auth-2', email: 'manager@oasishouse.com', success: true, ip: '192.168.1.24', at: '2026-12-11T08:12:00Z' },
  { id: 'auth-3', email: 'guest@unknown.ph', success: false, reason: 'Invalid credentials', ip: '203.177.12.88', at: '2026-12-10T22:40:00Z' },
];

export const SEED_OLAP_LOGS: OlapLogEntry[] = [
  { id: 'olap-1', operation: 'Refresh', details: 'Synchronized 3-year Star Schema Fact_Sales cube (2024–2026)', engineMode: 'HOLAP', at: '2026-12-12T06:50:00Z' },
  { id: 'olap-2', operation: 'Roll-Up', details: 'Time hierarchy rolled up from Month to Year across all regions', engineMode: 'MOLAP', at: '2026-12-11T16:20:00Z' },
];

export function createSeedState(): StoreState {
  const products = buildProducts();
  const orders = buildThreeYearOrders(products, SEED_CUSTOMERS);
  const reviews = buildReviews(products, SEED_CUSTOMERS);
  const purchaseOrders = buildPurchaseOrders(products);

  const stockMovements: StockMovement[] = [
    { id: 'mov-1', productId: products[0].id, volume: products[0].variants[0].volume, change: 40, reason: 'Received', location: 'Cold Storage', note: 'PO-1001 Benguet batch', at: '2026-11-20T14:30:00Z' },
    { id: 'mov-2', productId: products[24].id, volume: products[24].variants[1].volume, change: 100, reason: 'Received', location: 'Main Warehouse', note: 'PO-1002 Spring replenishment', at: '2026-12-03T11:00:00Z' },
    { id: 'mov-3', productId: products[2].id, volume: products[2].variants[0].volume, change: -2, reason: 'Sold', location: 'Cold Storage', note: 'OH-BEV-1001', at: '2026-12-12T05:10:00Z' },
    { id: 'mov-4', productId: products[10].id, volume: products[10].variants[0].volume, change: -2, reason: 'Damaged', location: 'Cold Storage', note: 'Transit seal leak', at: '2026-12-04T15:00:00Z' },
    { id: 'mov-5', productId: products[8].id, volume: products[8].variants[0].volume, change: -3, reason: 'Expired', location: 'Store Shelf', note: 'Shelf rotation check', at: '2026-12-07T09:00:00Z' },
  ];

  const notifications: Notification[] = [
    { id: 'notif-1', text: 'New order OH-BEV-1001 awaiting courtyard dispatch.', type: 'order', read: false, at: '2026-12-12T06:15:00Z', link: '/manager/orders/OH-BEV-1001' },
    { id: 'notif-2', text: 'Low stock: Oasis Oat Iced Latte (330ml) is below reorder level.', type: 'low_stock', read: false, at: '2026-12-12T05:45:00Z', link: '/manager/inventory' },
    { id: 'notif-3', text: 'Expiry watch: 5 chilled batches approach 30-day shelf horizon.', type: 'expiry', read: false, at: '2026-12-11T17:00:00Z', link: '/manager/inventory' },
    { id: 'notif-4', text: 'Purchase Order PO-1002 from Mt. Apo Spring Water Co. marked Received.', type: 'system', read: true, at: '2026-12-03T11:05:00Z', link: '/manager/suppliers' },
  ];

  return {
    products,
    categories: SEED_CATEGORIES,
    suppliers: SEED_SUPPLIERS,
    purchaseOrders,
    orders,
    customers: SEED_CUSTOMERS,
    reviews,
    promotions: SEED_PROMOTIONS,
    stockMovements,
    notifications,
    shippingZones: SEED_SHIPPING_ZONES,
    supportTickets: SEED_TICKETS,
    returns: SEED_RETURNS,
    signInAttempts: SEED_SIGN_IN_ATTEMPTS,
    olapLogs: SEED_OLAP_LOGS,
    settings: {
      storeName: 'Oasis House Beverage',
      vatPercent: 12,
      deliveryFee: 50,
      freeDeliveryThreshold: 1000,
      lowStockDefault: 10,
      notifyLowStock: true,
      notifyNewOrders: true,
      notifyExpiring: true,
      mfaEnabled: false,
      maxLoginAttempts: 3,
      lockoutMinutes: 5,
    },
    session: {
      isAuthenticated: false,
      pov: 'manager',
      rememberMe: true,
      failedAttempts: 0,
      lockedUntil: null,
      manager: {
        name: 'Regila Marie Conlu',
        email: 'manager@oasishouse.com',
        phone: '+63 917 400 8820',
        role: 'Manager',
        password: 'Manager123!',
      },
      customerAuth: {
        isAuthenticated: false,
        customerId: null,
      },
    },
    cart: [],
    appliedPromoCode: '',
    wishlist: ['prod-1', 'prod-6', 'prod-11'],
    activeCustomerId: 'cust-1',
  };
}
