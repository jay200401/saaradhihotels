import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { User } from '../models/User';
import { MenuCategory } from '../models/MenuCategory';
import { MenuItem } from '../models/MenuItem';
import { Table } from '../models/Table';
import { TableReservation } from '../models/TableReservation';
import { Order } from '../models/Order';
import { WaitlistEntry } from '../models/WaitlistEntry';
import { BanquetHall } from '../models/BanquetHall';
import { BanquetPackageTemplate } from '../models/BanquetPackageTemplate';
import { BanquetBooking } from '../models/BanquetBooking';
import { BanquetInquiry } from '../models/BanquetInquiry';
import { Coupon } from '../models/Coupon';
import { Payment } from '../models/Payment';
import { Review } from '../models/Review';
import { Settings } from '../models/Settings';
import { hashPassword } from './password';
import { ROLES } from './constants';

const RESET = process.argv.includes('--reset');

async function seed() {
  await mongoose.connect(env.mongoUri);
  logger.info('Connected to MongoDB for seeding');

  if (RESET) {
    logger.info('--reset flag: dropping all collections');
    await Promise.all([
      Settings.deleteMany({}),
      User.deleteMany({}),
      MenuCategory.deleteMany({}),
      MenuItem.deleteMany({}),
      Table.deleteMany({}),
      TableReservation.deleteMany({}),
      Order.deleteMany({}),
      WaitlistEntry.deleteMany({}),
      BanquetHall.deleteMany({}),
      BanquetPackageTemplate.deleteMany({}),
      BanquetBooking.deleteMany({}),
      BanquetInquiry.deleteMany({}),
      Coupon.deleteMany({}),
      Payment.deleteMany({}),
      Review.deleteMany({}),
    ]);
    logger.info('All collections cleared');
  }

  // ─── Settings ────────────────────────────────────────────────────────────────
  const settingsExists = await Settings.findOne();
  if (!settingsExists) {
    await Settings.create({
      restaurantName: 'Saaradhi Restaurant',
      contactEmail: 'hello@saaradhi.in',
      contactPhone: '9000000001',
      address: '12, Jubilee Hills Road No. 36, Hyderabad, Telangana 500033',
      gstPercent: 5,
      serviceChargePercent: 0,
      packagingFee: 20,
      deliveryZones: [
        { label: 'Zone A – Central', pincodes: ['500001', '500002', '500003'], deliveryFee: 40, minOrderAmount: 150, freeDeliveryThreshold: 500 },
        { label: 'Zone B – Extended', pincodes: ['500004', '500005', '500006'], deliveryFee: 70, minOrderAmount: 200, freeDeliveryThreshold: 700 },
      ],
      openingHours: [
        { day: 'MON', open: '11:00', close: '22:00', closed: false },
        { day: 'TUE', open: '11:00', close: '22:00', closed: false },
        { day: 'WED', open: '11:00', close: '22:00', closed: false },
        { day: 'THU', open: '11:00', close: '22:00', closed: false },
        { day: 'FRI', open: '11:00', close: '23:00', closed: false },
        { day: 'SAT', open: '10:00', close: '23:00', closed: false },
        { day: 'SUN', open: '10:00', close: '22:00', closed: false },
      ],
      reservationAutoConfirm: true,
      reservationDefaultDurationMinutes: 90,
      loyaltyPointsPerCurrency: 1,
      loyaltyRedemptionCapPercent: 20,
    });
    logger.info('Settings created');
  }

  // ─── Users ───────────────────────────────────────────────────────────────────
  const staffPwd = await hashPassword('Staff@1234');
  const customerPwd = await hashPassword('Customer@1234');

  const staffSeeds = [
    { name: 'Super Admin',    email: 'admin@saaradhi.in',       phone: '9000000000', roles: [ROLES.ADMIN],          pwd: await hashPassword('Admin@1234') },
    { name: 'Ravi Shankar',   email: 'manager@saaradhi.in',     phone: '9000000002', roles: [ROLES.MANAGER],        pwd: staffPwd },
    { name: 'Kiran Kumar',    email: 'kitchen@saaradhi.in',     phone: '9000000003', roles: [ROLES.KITCHEN_STAFF],  pwd: staffPwd },
    { name: 'Priya Nair',     email: 'frontdesk@saaradhi.in',   phone: '9000000004', roles: [ROLES.FRONT_DESK],     pwd: staffPwd },
    { name: 'Suresh Babu',    email: 'delivery@saaradhi.in',    phone: '9000000005', roles: [ROLES.DELIVERY_STAFF], pwd: staffPwd },
  ];

  const staffUsers: { [email: string]: mongoose.Types.ObjectId } = {};
  for (const s of staffSeeds) {
    const existing = await User.findOne({ email: s.email });
    if (!existing) {
      const u = await User.create({ name: s.name, email: s.email, phone: s.phone, passwordHash: s.pwd, roles: s.roles });
      staffUsers[s.email] = u._id as mongoose.Types.ObjectId;
      logger.info(`Staff user: ${s.email} / ${s.email === 'admin@saaradhi.in' ? 'Admin@1234' : 'Staff@1234'}`);
    } else {
      staffUsers[s.email] = existing._id as mongoose.Types.ObjectId;
    }
  }

  const customerSeeds = [
    { name: 'Arjun Reddy',   email: 'arjun@example.com',   phone: '9111111001', loyaltyPoints: 850,  loyaltyTier: 'GOLD'     as const },
    { name: 'Meera Pillai',  email: 'meera@example.com',   phone: '9111111002', loyaltyPoints: 320,  loyaltyTier: 'SILVER'   as const },
    { name: 'Dev Anand',     email: 'dev@example.com',      phone: '9111111003', loyaltyPoints: 1400, loyaltyTier: 'PLATINUM' as const },
    { name: 'Lakshmi Devi',  email: 'lakshmi@example.com', phone: '9111111004', loyaltyPoints: 50,   loyaltyTier: 'BRONZE'   as const },
    { name: 'Rohit Sharma',  email: 'rohit@example.com',   phone: '9111111005', loyaltyPoints: 200,  loyaltyTier: 'SILVER'   as const },
  ];

  const customers: mongoose.Types.ObjectId[] = [];
  for (const c of customerSeeds) {
    const existing = await User.findOne({ email: c.email });
    if (!existing) {
      const u = await User.create({
        name: c.name, email: c.email, phone: c.phone,
        passwordHash: customerPwd,
        roles: [ROLES.CUSTOMER],
        loyaltyPoints: c.loyaltyPoints,
        loyaltyTier: c.loyaltyTier,
        marketingConsent: true,
      });
      customers.push(u._id as mongoose.Types.ObjectId);
      logger.info(`Customer: ${c.email} / Customer@1234`);
    } else {
      customers.push(existing._id as mongoose.Types.ObjectId);
    }
  }

  // ─── Menu categories + items ──────────────────────────────────────────────────
  let menuItems: any[] = await MenuItem.find({}).lean();
  const catExists = await MenuCategory.countDocuments();
  if (!catExists) {
    const catImg = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=78`;
    const [starters, mains, breads, desserts, drinks] = await MenuCategory.create([
      { name: 'Starters',     slug: 'starters',     sortOrder: 1, imageUrl: catImg('1599487488170-d11ec9c172f0'), description: 'Tandoor-grilled kebabs, crisp fritters and small plates to begin.' },
      { name: 'Main Course',  slug: 'main-course',  sortOrder: 2, imageUrl: catImg('1588166524941-3bf61a9c41db'), description: 'Rich curries, dum biryanis and slow-cooked house specials.' },
      { name: 'Breads',       slug: 'breads',       sortOrder: 3, imageUrl: catImg('1631452180519-c014fe946bc7'), description: 'Fresh tandoor breads baked to order.' },
      { name: 'Desserts',     slug: 'desserts',     sortOrder: 4, imageUrl: catImg('1601303516361-e4a5e1a67f0d'), description: 'Traditional Indian sweets and chilled treats.' },
      { name: 'Drinks',       slug: 'drinks',       sortOrder: 5, imageUrl: catImg('1544145945-f90425340c7e'), description: 'Lassis, fresh coolers and hot beverages.' },
    ]);
    logger.info('Menu categories created');

    // Curated real photography (Unsplash CDN) — verified IDs shared with the client.
    const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=78`;
    const IMG = {
      paneer: U('1596797038530-2c107229654b'),
      butterChicken: U('1588166524941-3bf61a9c41db'),
      biryani: U('1563379091339-03b21ab4a4f8'),
      tandoori: U('1599487488170-d11ec9c172f0'),
      thali: U('1631452180519-c014fe946bc7'),
      dessert: U('1601303516361-e4a5e1a67f0d'),
      drinks: U('1544145945-f90425340c7e'),
    };

    menuItems = await MenuItem.create([
      // ── Starters ──────────────────────────────────────────────────────────────
      {
        categoryId: starters._id, name: 'Paneer Tikka', slug: 'paneer-tikka', basePrice: 260,
        tags: ['VEG', 'SPICY'], isRecommended: true, preparationTimeMinutes: 20, spiceLevel: 2, serves: 2, imageUrl: IMG.paneer,
        description: 'Cubes of cottage cheese marinated in spiced hung curd and char-grilled in the tandoor until smoky and golden.',
        ingredients: ['Paneer', 'Hung curd', 'Ginger-garlic paste', 'Kashmiri red chilli', 'Bell peppers', 'Onion', 'Gram flour', 'Mustard oil', 'Chaat masala'],
        cookingSteps: ['Marinate paneer in spiced yogurt for 2 hours', 'Skewer with peppers and onion', 'Char-grill in the tandoor until edges blister', 'Baste with butter', 'Finish with chaat masala and a squeeze of lime'],
        allergens: ['Dairy', 'Mustard'],
        nutrition: { calories: 280, protein: 18, carbs: 9, fat: 20 },
        chefNote: 'Best paired with mint chutney and a squeeze of lime.',
        variants: [{ name: 'Half Plate', priceDelta: -60 }, { name: 'Family Platter', priceDelta: 180 }],
        addOns: [{ name: 'Extra Mint Chutney', price: 20 }, { name: 'Extra Paneer', price: 60 }],
        customFields: [{ label: 'Cooking style', value: 'Tandoor-grilled' }],
      },
      {
        categoryId: starters._id, name: 'Chicken 65', slug: 'chicken-65', basePrice: 300,
        tags: ['NON_VEG', 'SPICY'], isRecommended: true, preparationTimeMinutes: 20, spiceLevel: 3, serves: 2, imageUrl: IMG.tandoori,
        description: 'Fiery South-Indian fried chicken tossed with curry leaves, red chilli and garlic.',
        ingredients: ['Chicken', 'Curry leaves', 'Red chilli', 'Ginger-garlic', 'Yogurt', 'Rice flour', 'Corn flour', 'Green chilli'],
        cookingSteps: ['Marinate chicken in chilli-yogurt', 'Coat in rice and corn flour', 'Deep-fry until crisp', 'Temper curry leaves and garlic', 'Toss fried chicken in the tempering'],
        allergens: ['Gluten', 'Dairy'],
        nutrition: { calories: 330, protein: 26, carbs: 12, fat: 20 },
        variants: [{ name: 'Boneless', priceDelta: 40 }],
        addOns: [{ name: 'Extra Curry-Leaf Tempering', price: 20 }],
      },
      {
        categoryId: starters._id, name: 'Veg Spring Rolls', slug: 'veg-spring-rolls', basePrice: 180,
        tags: ['VEG'], preparationTimeMinutes: 15, spiceLevel: 1, serves: 2, imageUrl: IMG.paneer,
        description: 'Crisp golden rolls stuffed with stir-fried garden vegetables and noodles.',
        ingredients: ['Cabbage', 'Carrot', 'Capsicum', 'Spring onion', 'Noodles', 'Soy sauce', 'Flour wrappers'],
        cookingSteps: ['Stir-fry shredded vegetables on high heat', 'Roll tightly in wrappers', 'Seal the edges and deep-fry golden', 'Serve with schezwan dip'],
        allergens: ['Gluten', 'Soy'],
        nutrition: { calories: 220, protein: 6, carbs: 30, fat: 9 },
        addOns: [{ name: 'Extra Schezwan Dip', price: 20 }],
      },
      {
        categoryId: starters._id, name: 'Seekh Kebab', slug: 'seekh-kebab', basePrice: 340,
        tags: ['NON_VEG'], preparationTimeMinutes: 25, spiceLevel: 2, serves: 2, imageUrl: IMG.tandoori,
        description: 'Minced lamb blended with herbs and spices, hand-pressed onto skewers and grilled.',
        ingredients: ['Minced lamb', 'Onion', 'Green chilli', 'Coriander', 'Garam masala', 'Ginger-garlic'],
        cookingSteps: ['Mix mince with herbs and spices', 'Press firmly onto skewers', 'Grill in the tandoor', 'Baste with butter', 'Serve with onion rings and lime'],
        allergens: ['Dairy'],
        nutrition: { calories: 320, protein: 24, carbs: 4, fat: 22 },
      },
      {
        categoryId: starters._id, name: 'Hara Bhara Kebab', slug: 'hara-bhara-kebab', basePrice: 220,
        tags: ['VEG'], preparationTimeMinutes: 20, spiceLevel: 1, serves: 2, imageUrl: IMG.paneer,
        description: 'Spinach, peas and potato patties, pan-seared to a crisp green delight.',
        ingredients: ['Spinach', 'Green peas', 'Potato', 'Paneer', 'Ginger', 'Green chilli', 'Breadcrumbs'],
        cookingSteps: ['Blanch spinach and peas', 'Mash with boiled potato and paneer', 'Shape into patties', 'Pan-sear until crisp on both sides'],
        allergens: ['Gluten', 'Dairy'],
        nutrition: { calories: 210, protein: 8, carbs: 24, fat: 9 },
      },
      // ── Main Course ───────────────────────────────────────────────────────────
      {
        categoryId: mains._id, name: 'Butter Chicken', slug: 'butter-chicken', basePrice: 380,
        tags: ['NON_VEG'], isRecommended: true, preparationTimeMinutes: 30, spiceLevel: 1, serves: 2, imageUrl: IMG.butterChicken,
        description: 'Tandoor-roasted chicken simmered in a velvety tomato, butter and cream gravy.',
        ingredients: ['Chicken', 'Tomato', 'Butter', 'Fresh cream', 'Cashew', 'Kasuri methi', 'Ginger-garlic', 'Kashmiri chilli'],
        cookingSteps: ['Roast marinated chicken in the tandoor', 'Simmer a tomato-cashew gravy', 'Blend until silky smooth', 'Fold in butter and cream', 'Add chicken and crushed kasuri methi'],
        allergens: ['Dairy', 'Nuts'],
        nutrition: { calories: 490, protein: 30, carbs: 14, fat: 34 },
        chefNote: 'Our most-loved dish — mop it up with butter naan.',
        variants: [{ name: 'Half', priceDelta: -80 }, { name: 'Family (serves 4)', priceDelta: 260 }],
        addOns: [{ name: 'Extra Gravy', price: 40 }, { name: 'Butter Naan', price: 60 }],
        customFields: [{ label: 'Origin', value: 'Delhi, 1950s' }, { label: 'Gravy', value: 'Makhani' }],
      },
      {
        categoryId: mains._id, name: 'Dal Makhani', slug: 'dal-makhani', basePrice: 260,
        tags: ['VEG'], isRecommended: true, preparationTimeMinutes: 40, spiceLevel: 1, serves: 3, imageUrl: IMG.butterChicken,
        description: 'Black lentils slow-cooked overnight with butter and cream for a rich, silky finish.',
        ingredients: ['Black urad dal', 'Rajma', 'Butter', 'Fresh cream', 'Tomato', 'Ginger-garlic'],
        cookingSteps: ['Soak dal and rajma overnight', 'Pressure-cook until soft', 'Simmer with tomato and butter for hours', 'Finish with a swirl of cream'],
        allergens: ['Dairy'],
        nutrition: { calories: 350, protein: 14, carbs: 30, fat: 20 },
        variants: [{ name: 'Family (serves 4)', priceDelta: 160 }],
        customFields: [{ label: 'Slow-cooked', value: '8 hours' }],
      },
      {
        categoryId: mains._id, name: 'Veg Dum Biryani', slug: 'biryani-veg', basePrice: 280,
        tags: ['VEG'], preparationTimeMinutes: 30, spiceLevel: 2, serves: 1, imageUrl: IMG.biryani,
        description: 'Fragrant aged basmati rice dum-cooked with spiced seasonal vegetables and saffron.',
        ingredients: ['Aged basmati rice', 'Mixed vegetables', 'Saffron', 'Fried onion', 'Mint', 'Yogurt', 'Biryani masala', 'Ghee'],
        cookingSteps: ['Par-boil spiced rice', 'Layer with vegetable curry', 'Add saffron milk and fried onion', 'Seal the pot and dum-cook 25 minutes'],
        allergens: ['Dairy'],
        nutrition: { calories: 420, protein: 10, carbs: 68, fat: 12 },
        variants: [{ name: 'Double (serves 2)', priceDelta: 80 }, { name: 'Family (serves 4)', priceDelta: 220 }, { name: 'Jumbo (serves 6)', priceDelta: 360 }],
        addOns: [{ name: 'Extra Raita', price: 30 }, { name: 'Boiled Egg', price: 25 }, { name: 'Extra Gravy', price: 40 }],
        customFields: [{ label: 'Rice', value: 'Aged Basmati' }, { label: 'Style', value: 'Hyderabadi Dum' }],
      },
      {
        categoryId: mains._id, name: 'Chicken Dum Biryani', slug: 'biryani-chicken', basePrice: 340,
        tags: ['NON_VEG'], isRecommended: true, preparationTimeMinutes: 35, spiceLevel: 2, serves: 1, imageUrl: IMG.biryani,
        description: 'Classic Hyderabadi dum biryani with marinated chicken, saffron and whole spices.',
        ingredients: ['Aged basmati rice', 'Chicken', 'Saffron', 'Fried onion', 'Mint', 'Yogurt', 'Whole spices', 'Ghee'],
        cookingSteps: ['Marinate chicken in yogurt and spices', 'Par-boil the rice', 'Layer chicken and rice', 'Seal and dum-cook 30 minutes'],
        allergens: ['Dairy'],
        nutrition: { calories: 560, protein: 32, carbs: 60, fat: 20 },
        chefNote: 'Served with raita and mirchi ka salan.',
        variants: [{ name: 'Double (serves 2)', priceDelta: 100 }, { name: 'Family (serves 4)', priceDelta: 280 }, { name: 'Jumbo (serves 6)', priceDelta: 460 }],
        addOns: [{ name: 'Extra Raita', price: 30 }, { name: 'Boiled Egg', price: 25 }, { name: 'Mirchi Ka Salan', price: 40 }],
        customFields: [{ label: 'Rice', value: 'Aged Basmati' }, { label: 'Style', value: 'Hyderabadi Dum' }],
      },
      {
        categoryId: mains._id, name: 'Palak Paneer', slug: 'palak-paneer', basePrice: 280,
        tags: ['VEG'], preparationTimeMinutes: 25, spiceLevel: 1, serves: 2, imageUrl: IMG.paneer,
        description: 'Cottage cheese cubes in a smooth, garlicky spinach gravy.',
        ingredients: ['Spinach', 'Paneer', 'Garlic', 'Green chilli', 'Cream', 'Onion', 'Tomato'],
        cookingSteps: ['Blanch and puree the spinach', 'Saute onion and tomato', 'Add spinach puree and cream', 'Fold in paneer cubes'],
        allergens: ['Dairy'],
        nutrition: { calories: 330, protein: 16, carbs: 16, fat: 22 },
        variants: [{ name: 'Family (serves 4)', priceDelta: 150 }],
        addOns: [{ name: 'Extra Paneer', price: 60 }],
      },
      {
        categoryId: mains._id, name: 'Mutton Rogan Josh', slug: 'mutton-rogan-josh', basePrice: 480,
        tags: ['NON_VEG'], preparationTimeMinutes: 35, spiceLevel: 2, serves: 2, imageUrl: IMG.butterChicken,
        description: 'Kashmiri-style slow-braised mutton in an aromatic red chilli and yogurt gravy.',
        ingredients: ['Mutton', 'Kashmiri chilli', 'Yogurt', 'Fennel', 'Ginger', 'Onion', 'Whole spices'],
        cookingSteps: ['Brown the mutton pieces', 'Add yogurt and ground spices', 'Slow-braise until fork-tender', 'Finish with fennel and dried ginger'],
        allergens: ['Dairy'],
        nutrition: { calories: 520, protein: 34, carbs: 10, fat: 38 },
        variants: [{ name: 'Family (serves 4)', priceDelta: 260 }],
        customFields: [{ label: 'Region', value: 'Kashmir' }],
      },
      {
        categoryId: mains._id, name: 'Kadai Chicken', slug: 'kadai-chicken', basePrice: 360,
        tags: ['NON_VEG', 'SPICY'], preparationTimeMinutes: 25, spiceLevel: 3, serves: 2, imageUrl: IMG.tandoori,
        description: 'Chicken tossed with bell peppers in a bold, freshly-ground kadai masala.',
        ingredients: ['Chicken', 'Bell pepper', 'Onion', 'Tomato', 'Coriander seed', 'Kadai masala', 'Ginger-garlic'],
        cookingSteps: ['Dry-roast and grind the kadai masala', 'Saute peppers and onion', 'Add chicken and tomato', 'Toss in the freshly ground masala'],
        allergens: [],
        nutrition: { calories: 430, protein: 30, carbs: 12, fat: 28 },
        addOns: [{ name: 'Extra Gravy', price: 40 }],
      },
      // ── Breads ────────────────────────────────────────────────────────────────
      {
        categoryId: breads._id, name: 'Butter Naan', slug: 'butter-naan', basePrice: 60,
        tags: ['VEG'], preparationTimeMinutes: 10, spiceLevel: 0, serves: 1, imageUrl: IMG.thali,
        description: 'Soft leavened flatbread baked in the tandoor and brushed with butter.',
        ingredients: ['Refined flour', 'Yogurt', 'Butter', 'Yeast'],
        cookingSteps: ['Knead a soft dough and rest', 'Roll into teardrops', 'Bake against the tandoor wall', 'Brush with butter'],
        allergens: ['Gluten', 'Dairy'],
        nutrition: { calories: 260, protein: 6, carbs: 40, fat: 8 },
        addOns: [{ name: 'Extra Butter', price: 15 }],
      },
      {
        categoryId: breads._id, name: 'Garlic Naan', slug: 'garlic-naan', basePrice: 70,
        tags: ['VEG'], preparationTimeMinutes: 10, spiceLevel: 0, serves: 1, imageUrl: IMG.thali,
        description: 'Naan topped with roasted garlic and fresh coriander.',
        ingredients: ['Refined flour', 'Yogurt', 'Butter', 'Garlic', 'Coriander'],
        cookingSteps: ['Roll the rested dough', 'Press garlic and coriander on top', 'Bake in the tandoor', 'Brush with butter'],
        allergens: ['Gluten', 'Dairy'],
        nutrition: { calories: 280, protein: 7, carbs: 41, fat: 9 },
      },
      {
        categoryId: breads._id, name: 'Tandoori Roti', slug: 'tandoori-roti', basePrice: 40,
        tags: ['VEG'], preparationTimeMinutes: 8, spiceLevel: 0, serves: 1, imageUrl: IMG.thali,
        description: 'Whole-wheat flatbread baked crisp in the tandoor.',
        ingredients: ['Whole wheat flour', 'Water', 'Salt'],
        cookingSteps: ['Knead a firm wheat dough', 'Roll into discs', 'Bake against the tandoor wall'],
        allergens: ['Gluten'],
        nutrition: { calories: 170, protein: 6, carbs: 34, fat: 2 },
      },
      {
        categoryId: breads._id, name: 'Lachha Paratha', slug: 'lachha-paratha', basePrice: 80,
        tags: ['VEG'], preparationTimeMinutes: 12, spiceLevel: 0, serves: 1, imageUrl: IMG.thali,
        description: 'Flaky, multi-layered whole-wheat paratha.',
        ingredients: ['Whole wheat flour', 'Ghee', 'Salt'],
        cookingSteps: ['Knead dough with ghee', 'Pleat and coil to form layers', 'Roll out and griddle until flaky'],
        allergens: ['Gluten'],
        nutrition: { calories: 300, protein: 6, carbs: 38, fat: 14 },
      },
      // ── Desserts ──────────────────────────────────────────────────────────────
      {
        categoryId: desserts._id, name: 'Gulab Jamun', slug: 'gulab-jamun', basePrice: 120,
        tags: ['VEG'], preparationTimeMinutes: 15, spiceLevel: 0, serves: 2, imageUrl: IMG.dessert,
        description: 'Golden milk-solid dumplings soaked in rose and cardamom syrup.',
        ingredients: ['Khoya', 'Refined flour', 'Sugar', 'Rose water', 'Cardamom'],
        cookingSteps: ['Shape soft khoya dough into balls', 'Deep-fry on low heat until golden', 'Soak in warm sugar syrup'],
        allergens: ['Dairy', 'Gluten', 'Nuts'],
        nutrition: { calories: 300, protein: 4, carbs: 45, fat: 12 },
        variants: [{ name: '4 Pieces', priceDelta: 60 }],
      },
      {
        categoryId: desserts._id, name: 'Ice Cream (2 scoops)', slug: 'ice-cream', basePrice: 140,
        tags: ['VEG'], preparationTimeMinutes: 3, spiceLevel: 0, serves: 1, imageUrl: IMG.dessert,
        description: 'Two scoops of house-churned seasonal ice cream.',
        ingredients: ['Milk', 'Cream', 'Sugar', 'Seasonal flavour'],
        cookingSteps: ['Churn the base till creamy', 'Freeze and scoop to order'],
        allergens: ['Dairy'],
        nutrition: { calories: 240, protein: 4, carbs: 28, fat: 13 },
        variants: [{ name: 'Add a Scoop', priceDelta: 60 }],
        addOns: [{ name: 'Chocolate Sauce', price: 20 }, { name: 'Roasted Nuts', price: 25 }],
      },
      {
        categoryId: desserts._id, name: 'Kheer', slug: 'kheer', basePrice: 100,
        tags: ['VEG'], preparationTimeMinutes: 25, spiceLevel: 0, serves: 2, imageUrl: IMG.dessert,
        description: 'Slow-cooked rice pudding with cardamom, saffron and nuts.',
        ingredients: ['Rice', 'Full-cream milk', 'Sugar', 'Cardamom', 'Almond', 'Pistachio', 'Saffron'],
        cookingSteps: ['Simmer rice in milk until thick', 'Sweeten and add cardamom', 'Garnish with saffron and slivered nuts'],
        allergens: ['Dairy', 'Nuts'],
        nutrition: { calories: 260, protein: 6, carbs: 40, fat: 9 },
      },
      {
        categoryId: desserts._id, name: 'Jalebi', slug: 'jalebi', basePrice: 90,
        tags: ['VEG'], preparationTimeMinutes: 15, spiceLevel: 0, serves: 2, imageUrl: IMG.dessert,
        description: 'Crisp coil-shaped sweets soaked in saffron syrup.',
        ingredients: ['Refined flour', 'Sugar', 'Saffron', 'Ghee'],
        cookingSteps: ['Ferment a light batter', 'Pipe coils into hot ghee', 'Fry crisp and soak in warm syrup'],
        allergens: ['Gluten'],
        nutrition: { calories: 250, protein: 2, carbs: 50, fat: 6 },
      },
      // ── Drinks ────────────────────────────────────────────────────────────────
      {
        categoryId: drinks._id, name: 'Mango Lassi', slug: 'mango-lassi', basePrice: 100,
        tags: ['VEG'], preparationTimeMinutes: 5, spiceLevel: 0, serves: 1, imageUrl: IMG.drinks,
        description: 'Thick yogurt smoothie blended with sweet Alphonso mango.',
        ingredients: ['Yogurt', 'Alphonso mango pulp', 'Sugar', 'Cardamom'],
        cookingSteps: ['Blend yogurt, mango and sugar', 'Chill and serve with a pinch of cardamom'],
        allergens: ['Dairy'],
        nutrition: { calories: 220, protein: 6, carbs: 38, fat: 5 },
        variants: [{ name: 'Large', priceDelta: 40 }],
      },
      {
        categoryId: drinks._id, name: 'Fresh Lime Soda', slug: 'fresh-lime-soda', basePrice: 80,
        tags: ['VEG'], preparationTimeMinutes: 4, spiceLevel: 0, serves: 1, imageUrl: IMG.drinks,
        description: 'Chilled soda with fresh lime — sweet, salted or mixed.',
        ingredients: ['Fresh lime', 'Soda', 'Sugar', 'Black salt'],
        cookingSteps: ['Squeeze fresh lime', 'Top with chilled soda', 'Sweeten or salt to taste'],
        allergens: [],
        nutrition: { calories: 90, protein: 0, carbs: 22, fat: 0 },
        customFields: [{ label: 'Choice', value: 'Sweet / Salted / Mixed' }],
      },
      {
        categoryId: drinks._id, name: 'Masala Chai', slug: 'masala-chai', basePrice: 60,
        tags: ['VEG'], preparationTimeMinutes: 6, spiceLevel: 0, serves: 1, imageUrl: IMG.drinks,
        description: 'Spiced Indian tea simmered with milk, ginger and cardamom.',
        ingredients: ['Tea leaves', 'Milk', 'Ginger', 'Cardamom', 'Sugar'],
        cookingSteps: ['Simmer tea with ginger and cardamom', 'Add milk and sugar', 'Bring to a rolling boil and strain'],
        allergens: ['Dairy'],
        nutrition: { calories: 90, protein: 2, carbs: 12, fat: 3 },
      },
      {
        categoryId: drinks._id, name: 'Cold Coffee', slug: 'cold-coffee', basePrice: 120,
        tags: ['VEG'], preparationTimeMinutes: 5, spiceLevel: 0, serves: 1, imageUrl: IMG.drinks,
        description: 'Creamy blended cold coffee topped with ice cream.',
        ingredients: ['Coffee', 'Milk', 'Sugar', 'Ice cream'],
        cookingSteps: ['Blend coffee, milk and sugar with ice', 'Top with a scoop of ice cream'],
        allergens: ['Dairy'],
        nutrition: { calories: 210, protein: 5, carbs: 28, fat: 9 },
        variants: [{ name: 'With Ice Cream', priceDelta: 40 }],
      },
    ]);
    logger.info(`${(menuItems as any[]).length} menu items created`);
  }

  // ─── Customer profiles: addresses, payment methods, wishlist ──────────────────
  // Seeded once (guarded on the first customer having no addresses yet) so demo
  // accounts have real data for the checkout address picker, saved-cards list,
  // the wishlist page, and the admin invoice map view.
  const firstCustomer = await User.findById(customers[0]);
  if (firstCustomer && !firstCustomer.addresses.length) {
    const bySlug = (slug: string) => (menuItems as any[]).find((i: any) => i.slug === slug);
    const wishlistPicks = ['butter-chicken', 'biryani-chicken', 'paneer-tikka', 'gulab-jamun', 'dal-makhani']
      .map(bySlug)
      .filter(Boolean);

    const customerProfiles = [
      { // Arjun Reddy
        addresses: [
          { label: 'Home', line1: '42 Banjara Hills Road No. 3', city: 'Hyderabad', state: 'Telangana', pincode: '500034', isDefault: true, coordinates: { lat: 17.4126, lng: 78.4479 } },
          { label: 'Office', line1: 'Cyber Towers, Hitech City', city: 'Hyderabad', state: 'Telangana', pincode: '500081', isDefault: false, coordinates: { lat: 17.4483, lng: 78.3915 } },
        ],
        paymentMethods: [
          { label: 'Personal Visa', brand: 'Visa', last4: '4242', isDefault: true },
          { label: 'Work Card', brand: 'Mastercard', last4: '8831', isDefault: false },
        ],
        favorites: wishlistPicks.slice(0, 3).map((i: any) => i._id),
      },
      { // Meera Pillai
        addresses: [
          { label: 'Home', line1: 'Flat 3B, Kondapur Main Road', city: 'Hyderabad', state: 'Telangana', pincode: '500084', isDefault: true, coordinates: { lat: 17.4615, lng: 78.3517 } },
        ],
        paymentMethods: [
          { label: 'Primary Card', brand: 'RuPay', last4: '1190', isDefault: true },
        ],
        favorites: wishlistPicks.slice(1, 4).map((i: any) => i._id),
      },
      { // Dev Anand
        addresses: [
          { label: 'Home', line1: 'Villa 12, Jubilee Hills', city: 'Hyderabad', state: 'Telangana', pincode: '500033', isDefault: true, coordinates: { lat: 17.4326, lng: 78.4071 } },
        ],
        paymentMethods: [
          { label: 'Platinum Card', brand: 'Amex', last4: '5007', isDefault: true },
        ],
        favorites: wishlistPicks.map((i: any) => i._id),
      },
    ];

    for (let i = 0; i < customerProfiles.length && i < customers.length; i++) {
      await User.findByIdAndUpdate(customers[i], customerProfiles[i]);
    }
    logger.info('Customer addresses, payment methods and wishlist seeded');
  }

  // ─── Tables ───────────────────────────────────────────────────────────────────
  let tables: any[] = await Table.find({}).lean();
  const tableCount = await Table.countDocuments();
  if (!tableCount) {
    const tableSeeds: { label: string; capacity: number; zone: string }[] = [];
    for (let i = 1; i <= 8; i++)  tableSeeds.push({ label: `T${i}`,     capacity: 4, zone: 'INDOOR' });
    for (let i = 9; i <= 12; i++) tableSeeds.push({ label: `T${i}`,     capacity: 6, zone: 'INDOOR' });
    for (let i = 1; i <= 4; i++)  tableSeeds.push({ label: `OUT-${i}`,  capacity: 4, zone: 'OUTDOOR' });
    for (let i = 1; i <= 2; i++)  tableSeeds.push({ label: `TER-${i}`,  capacity: 6, zone: 'TERRACE' });
    tables = await Table.create(tableSeeds);
    logger.info(`${tables.length} tables created`);
  }

  // ─── Banquet halls + packages ─────────────────────────────────────────────────
  let halls: any[] = await BanquetHall.find({}).lean();
  const hallCount = await BanquetHall.countDocuments();
  if (!hallCount) {
    halls = await BanquetHall.create([
      {
        name: 'Grand Ballroom', slug: 'grand-ballroom',
        description: 'Our crown jewel — a magnificent 600-seat ballroom adorned with Italian marble, crystal chandeliers and state-of-the-art AV. Ideal for grand weddings and gala evenings.',
        capacityMin: 100, capacityMax: 600, basePrice: 50000, perHeadPrice: 800,
        images: [
          'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1400&q=78',
          'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1400&q=78',
        ],
        availableTimeSlots: [
          { label: 'Morning (8AM–1PM)',   startTime: '08:00', endTime: '13:00' },
          { label: 'Evening (6PM–11PM)',  startTime: '18:00', endTime: '23:00' },
          { label: 'Full Day (8AM–11PM)', startTime: '08:00', endTime: '23:00' },
        ],
        venueType: 'INDOOR', floorAreaSqft: 8000, parkingCapacity: 150,
        amenities: ['Central AC', 'Valet Parking', 'Dance Floor', 'Elevated Stage', 'Premium Sound System', 'LED Wall & Projector', 'Bridal Room', 'Generator Backup', 'Elevator Access', 'Wheelchair Accessible'],
        suitedFor: ['Weddings', 'Receptions', 'Corporate Galas', 'Anniversaries'],
        decorIncluded: false, inHouseCateringOnly: true, alcoholPolicy: 'IN_HOUSE_BAR',
        securityDepositAmount: 50000, noiseCutoffTime: '11:30 PM',
        policies: { advancePercentageRequired: 30, cancellationPolicy: '50% refund if cancelled 7 days prior' },
        customFields: [{ label: 'Bridal room', value: 'Attached, with private washroom' }],
      },
      {
        name: 'Crystal Suite', slug: 'crystal-suite',
        description: 'An intimate 120-seat hall with floor-to-ceiling glass panels and a private garden terrace. Perfect for corporate dinners, milestone birthdays and elegant cocktail evenings.',
        capacityMin: 20, capacityMax: 120, basePrice: 15000, perHeadPrice: 600,
        images: [
          'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1400&q=78',
          'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=78',
        ],
        availableTimeSlots: [
          { label: 'Morning (9AM–1PM)',    startTime: '09:00', endTime: '13:00' },
          { label: 'Afternoon (2PM–6PM)',  startTime: '14:00', endTime: '18:00' },
          { label: 'Evening (7PM–11PM)',   startTime: '19:00', endTime: '23:00' },
        ],
        venueType: 'INDOOR', floorAreaSqft: 2500, parkingCapacity: 40,
        amenities: ['Central AC', 'Private Terrace', 'Sound System', 'Projector', 'Outside Catering Allowed', 'Natural Daylight'],
        suitedFor: ['Corporate Dinners', 'Birthdays', 'Engagements', 'Cocktail Evenings'],
        decorIncluded: true, inHouseCateringOnly: false, alcoholPolicy: 'BYO_WITH_PERMIT',
        securityDepositAmount: 15000, noiseCutoffTime: '11:00 PM',
        policies: { advancePercentageRequired: 25, cancellationPolicy: '100% refund if cancelled 3 days prior' },
        customFields: [{ label: 'Terrace capacity', value: '40 additional standing guests' }],
      },
      {
        name: 'Sunset Lawn', slug: 'sunset-lawn',
        description: 'An open-air garden lawn strung with fairy lights, framed by mature trees — built for golden-hour weddings and sundowner receptions under the sky.',
        capacityMin: 150, capacityMax: 400, basePrice: 35000, perHeadPrice: 700,
        images: [
          'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1400&q=78',
          'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=78',
        ],
        availableTimeSlots: [
          { label: 'Evening (5PM–10PM)', startTime: '17:00', endTime: '22:00' },
          { label: 'Night (7PM–12AM)',   startTime: '19:00', endTime: '00:00' },
        ],
        venueType: 'LAWN', floorAreaSqft: 12000, parkingCapacity: 100,
        amenities: ['Fairy-Lit Canopy', 'Open-Air Stage', 'Generator Backup', 'Restroom Trailers', 'Parking Attendants', 'Rain Contingency Tent'],
        suitedFor: ['Outdoor Weddings', 'Sundowner Receptions', 'Festival Celebrations'],
        decorIncluded: true, inHouseCateringOnly: true, alcoholPolicy: 'IN_HOUSE_BAR',
        securityDepositAmount: 30000, noiseCutoffTime: '10:30 PM',
        policies: { advancePercentageRequired: 30, cancellationPolicy: '40% refund if cancelled 10 days prior — weather-dependent venue' },
        customFields: [{ label: 'Rain backup', value: 'Crystal Suite held at no extra cost' }],
      },
    ]);
    logger.info('Banquet halls created');

    await BanquetPackageTemplate.create([
      { hallId: halls[0]._id, name: 'Silver', perHeadPrice: 800, minGuests: 100, cuisineType: 'BOTH', serviceStyle: 'BUFFET', courseCount: 4,
        includedItems: ['Welcome Drink', 'Starter (4 types)', 'Main Course (6 types)', 'Dessert (2 types)', 'Soft Drinks'],
        liveCounters: [], desserts: ['Gulab Jamun', 'Ice Cream'], beveragesIncluded: false },
      { hallId: halls[0]._id, name: 'Gold', perHeadPrice: 1200, minGuests: 150, cuisineType: 'BOTH', serviceStyle: 'BUFFET', courseCount: 5,
        includedItems: ['Welcome Drink', 'Starters (8 types)', 'Main Course (10 types)', 'Dessert (4 types)', 'Mocktails', 'Live Counter'],
        liveCounters: ['Chaat Counter', 'Pasta Station'], desserts: ['Gulab Jamun', 'Kheer', 'Ice Cream Sundae'], beveragesIncluded: true },
      { hallId: halls[0]._id, name: 'Platinum', perHeadPrice: 1800, minGuests: 200, cuisineType: 'BOTH', serviceStyle: 'LIVE_COUNTERS', courseCount: 7,
        includedItems: ['Open Bar', 'Live Starters Station', 'International Buffet (14 types)', 'Dessert Lounge', 'Personalised Chef Counter'],
        liveCounters: ['Teppanyaki', 'Chaat Counter', 'Live Biryani Station', 'Pasta Station'], desserts: ['Dessert Lounge Selection', 'Live Dessert Counter'], beveragesIncluded: true },
      { hallId: halls[1]._id, name: 'Classic', perHeadPrice: 600, minGuests: 20, cuisineType: 'BOTH', serviceStyle: 'BUFFET', courseCount: 3,
        includedItems: ['Welcome Drink', 'Starter (3 types)', 'Main Course (5 types)', 'Dessert (2 types)'],
        liveCounters: [], desserts: ['Kheer', 'Ice Cream'], beveragesIncluded: false },
      { hallId: halls[1]._id, name: 'Premium', perHeadPrice: 950, minGuests: 40, cuisineType: 'BOTH', serviceStyle: 'PLATED', courseCount: 4,
        includedItems: ['Welcome Drink', 'Starters (6 types)', 'Main Course (8 types)', 'Dessert (3 types)', 'Mocktails'],
        liveCounters: ['Chaat Counter'], desserts: ['Gulab Jamun', 'Jalebi', 'Ice Cream'], beveragesIncluded: true },
      { hallId: halls[2]._id, name: 'Garden Feast', perHeadPrice: 700, minGuests: 150, cuisineType: 'BOTH', serviceStyle: 'BUFFET', courseCount: 5,
        includedItems: ['Welcome Drink', 'Starters (6 types)', 'Main Course (8 types)', 'Dessert (3 types)', 'BBQ Grill Station'],
        liveCounters: ['BBQ Grill', 'Chaat Counter'], desserts: ['Gulab Jamun', 'Kheer'], beveragesIncluded: true },
      { name: 'Vegetarian Delight', perHeadPrice: 550, minGuests: 30, cuisineType: 'VEG', serviceStyle: 'BUFFET', courseCount: 4,
        includedItems: ['Welcome Drink', 'Starter (4 types)', 'Main Course (6 types, pure veg)', 'Dessert (2 types)'],
        liveCounters: ['Chaat Counter'], desserts: ['Gulab Jamun', 'Kheer'], beveragesIncluded: false,
        notes: 'Available across all venues — 100% pure vegetarian kitchen, no onion/garlic option available on request.' },
    ]);
    logger.info('Banquet package templates created');
  }

  // ─── Coupons ──────────────────────────────────────────────────────────────────
  const couponCount = await Coupon.countDocuments();
  if (!couponCount) {
    const now = new Date();
    const future = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());
    await Coupon.create([
      {
        code: 'WELCOME20', type: 'PERCENT', value: 20, minOrderAmount: 300, maxDiscountAmount: 150,
        validFrom: now, validTo: future, usageLimitGlobal: 500, usageLimitPerUser: 1,
        applicableOrderTypes: ['DELIVERY', 'PICKUP'], isActive: true,
      },
      {
        code: 'FLAT100', type: 'FLAT', value: 100, minOrderAmount: 500,
        validFrom: now, validTo: future, usageLimitGlobal: 200, usageLimitPerUser: 2,
        isActive: true,
      },
      {
        code: 'DINE15', type: 'PERCENT', value: 15, minOrderAmount: 400,
        validFrom: now, validTo: future, usageLimitGlobal: 100,
        applicableOrderTypes: ['DINE_IN'], isActive: true,
      },
      {
        code: 'EXPIRED50', type: 'FLAT', value: 50, minOrderAmount: 200,
        validFrom: new Date('2024-01-01'), validTo: new Date('2024-12-31'),
        isActive: false, usageCount: 18,
      },
    ]);
    logger.info('Coupons created');
  }

  // ─── Orders ───────────────────────────────────────────────────────────────────
  const orderCount = await Order.countDocuments();
  if (!orderCount && menuItems.length && customers.length) {
    const items = await MenuItem.find({}).lean();
    const [butterChicken, dalMakhani, biryaniChicken, paneerTikka, mango, naan] = [
      items.find((i: any) => i.slug === 'butter-chicken'),
      items.find((i: any) => i.slug === 'dal-makhani'),
      items.find((i: any) => i.slug === 'biryani-chicken'),
      items.find((i: any) => i.slug === 'paneer-tikka'),
      items.find((i: any) => i.slug === 'mango-lassi'),
      items.find((i: any) => i.slug === 'butter-naan'),
    ].map((i: any) => i ?? items[0]);

    function makeItems(...picks: { item: any; qty: number; note?: string }[]) {
      return picks.map(({ item, qty, note }) => ({
        menuItemId: item._id,
        nameSnapshot: item.name,
        quantity: qty,
        unitPrice: item.basePrice,
        totalPrice: item.basePrice * qty,
        specialInstructions: note,
      }));
    }

    function makePricing(sub: number, discount = 0) {
      const tax = Math.round(sub * 0.05);
      return { subTotal: sub, tax, discount, grandTotal: sub + tax - discount };
    }

    const tableList = await Table.find({}).lean();
    const t1 = tableList[0];

    const ordersData = [
      {
        userId: customers[0], orderType: 'DELIVERY', status: 'COMPLETED', paymentStatus: 'PAID',
        items: makeItems({ item: butterChicken, qty: 1, note: 'Less spicy please' }, { item: naan, qty: 2 }, { item: mango, qty: 2 }),
        pricing: makePricing(butterChicken.basePrice + naan.basePrice * 2 + mango.basePrice * 2),
        deliveryDetails: {
          addressSnapshot: {
            label: 'Home', line1: '42 Banjara Hills Road No. 3', city: 'Hyderabad', state: 'Telangana', pincode: '500034',
            coordinates: { lat: 17.4126, lng: 78.4479 },
          },
          instructions: 'Leave at door',
        },
        timeline: [
          { status: 'PLACED', at: new Date(Date.now() - 4 * 86400000) },
          { status: 'ACCEPTED', at: new Date(Date.now() - 4 * 86400000 + 300000) },
          { status: 'IN_KITCHEN', at: new Date(Date.now() - 4 * 86400000 + 600000) },
          { status: 'READY', at: new Date(Date.now() - 4 * 86400000 + 1800000) },
          { status: 'OUT_FOR_DELIVERY', at: new Date(Date.now() - 4 * 86400000 + 2100000) },
          { status: 'COMPLETED', at: new Date(Date.now() - 4 * 86400000 + 3600000) },
        ],
      },
      {
        userId: customers[1], orderType: 'PICKUP', status: 'COMPLETED', paymentStatus: 'PAID',
        items: makeItems({ item: biryaniChicken, qty: 2 }),
        pricing: makePricing(biryaniChicken.basePrice * 2, 100),
        couponCode: 'FLAT100',
        timeline: [
          { status: 'PLACED', at: new Date(Date.now() - 2 * 86400000) },
          { status: 'ACCEPTED', at: new Date(Date.now() - 2 * 86400000 + 240000) },
          { status: 'IN_KITCHEN', at: new Date(Date.now() - 2 * 86400000 + 480000) },
          { status: 'READY', at: new Date(Date.now() - 2 * 86400000 + 1500000) },
          { status: 'COMPLETED', at: new Date(Date.now() - 2 * 86400000 + 1800000) },
        ],
      },
      {
        userId: customers[2], orderType: 'DINE_IN', status: 'COMPLETED', paymentStatus: 'PAID',
        items: makeItems({ item: paneerTikka, qty: 1 }, { item: dalMakhani, qty: 1 }, { item: naan, qty: 4 }),
        pricing: makePricing(paneerTikka.basePrice + dalMakhani.basePrice + naan.basePrice * 4),
        dineInDetails: { tableId: t1._id },
        timeline: [
          { status: 'PLACED', at: new Date(Date.now() - 86400000) },
          { status: 'ACCEPTED', at: new Date(Date.now() - 86400000 + 180000) },
          { status: 'IN_KITCHEN', at: new Date(Date.now() - 86400000 + 360000) },
          { status: 'READY', at: new Date(Date.now() - 86400000 + 1200000) },
          { status: 'COMPLETED', at: new Date(Date.now() - 86400000 + 2400000) },
        ],
      },
      {
        userId: customers[3], orderType: 'DELIVERY', status: 'IN_KITCHEN', paymentStatus: 'PAID',
        items: makeItems({ item: dalMakhani, qty: 1 }, { item: naan, qty: 2, note: 'Extra butter on top' }, { item: mango, qty: 1 }),
        pricing: makePricing(dalMakhani.basePrice + naan.basePrice * 2 + mango.basePrice),
        deliveryDetails: {
          addressSnapshot: {
            label: 'Home', line1: 'Flat 3B, Kondapur Main Road', city: 'Hyderabad', state: 'Telangana', pincode: '500084',
            coordinates: { lat: 17.4615, lng: 78.3517 },
          },
        },
        timeline: [
          { status: 'PLACED', at: new Date(Date.now() - 1800000) },
          { status: 'ACCEPTED', at: new Date(Date.now() - 1500000) },
          { status: 'IN_KITCHEN', at: new Date(Date.now() - 1200000) },
        ],
      },
      {
        userId: customers[4], orderType: 'PICKUP', status: 'PLACED', paymentStatus: 'PENDING',
        items: makeItems({ item: biryaniChicken, qty: 1 }, { item: paneerTikka, qty: 1 }),
        pricing: makePricing(biryaniChicken.basePrice + paneerTikka.basePrice),
        timeline: [{ status: 'PLACED', at: new Date() }],
      },
      {
        userId: customers[0], orderType: 'DELIVERY', status: 'CANCELLED', paymentStatus: 'REFUNDED',
        items: makeItems({ item: butterChicken, qty: 1 }),
        pricing: makePricing(butterChicken.basePrice),
        deliveryDetails: {
          addressSnapshot: {
            label: 'Home', line1: '42 Banjara Hills Road No. 3', city: 'Hyderabad', state: 'Telangana', pincode: '500034',
            coordinates: { lat: 17.4126, lng: 78.4479 },
          },
        },
        timeline: [
          { status: 'PLACED', at: new Date(Date.now() - 7 * 86400000) },
          { status: 'CANCELLED', at: new Date(Date.now() - 7 * 86400000 + 300000), note: 'Customer cancelled' },
        ],
      },
    ];

    const createdOrders = await Order.create(ordersData);
    logger.info(`${createdOrders.length} orders created`);

    // Payments for paid orders
    const paidOrders = createdOrders.filter((o: any) => o.paymentStatus === 'PAID');
    await Payment.create(paidOrders.map((o: any) => ({
      referenceId: o._id,
      referenceType: 'ORDER',
      gateway: 'STUB',
      amount: o.pricing.grandTotal,
      currency: 'INR',
      status: 'SUCCESS',
      transactionId: `TXN_${o._id.toString().slice(-8).toUpperCase()}`,
    })));
    logger.info(`${paidOrders.length} order payments created`);

    // Reviews for completed orders
    const completedOrders = createdOrders.filter((o: any) => o.status === 'COMPLETED');
    const reviewsData = [
      { userId: completedOrders[0].userId, orderId: completedOrders[0]._id, menuItemId: butterChicken._id, rating: 5, comment: 'Absolutely outstanding! The Butter Chicken was rich and perfectly spiced — exactly how it should be.' },
      { userId: completedOrders[1].userId, orderId: completedOrders[1]._id, menuItemId: biryaniChicken._id, rating: 4, comment: 'Lovely biryani, aromatic and well-cooked. Portion size could be slightly larger but overall great.' },
      { userId: completedOrders[2].userId, orderId: completedOrders[2]._id, menuItemId: paneerTikka._id, rating: 5, comment: 'Best paneer tikka in Hyderabad. Perfectly charred, creamy inside. Will come back!' },
      { userId: completedOrders[2].userId, orderId: completedOrders[2]._id, menuItemId: dalMakhani._id, rating: 4, comment: 'Authentic dal makhani, slow-cooked and creamy. Paired beautifully with the naan.' },
    ];
    await Review.create(reviewsData);
    logger.info(`${reviewsData.length} reviews created`);
  }

  // ─── Table Reservations ───────────────────────────────────────────────────────
  const resCount = await TableReservation.countDocuments();
  if (!resCount && tables.length && customers.length) {
    const tableList = tables.length ? tables : await Table.find({}).lean();
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1); tomorrow.setHours(19, 0, 0, 0);
    const dayAfter = new Date(); dayAfter.setDate(dayAfter.getDate() + 2); dayAfter.setHours(20, 30, 0, 0);
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1); yesterday.setHours(18, 0, 0, 0);

    await TableReservation.create([
      {
        userId: customers[0], partySize: 4, date: tomorrow, startTime: tomorrow,
        durationMinutes: 90, tableIds: [tableList[0]._id, tableList[1]._id],
        status: 'CONFIRMED', notes: 'Anniversary dinner, please decorate', createdBySource: 'ONLINE',
      },
      {
        userId: customers[1], partySize: 2, date: tomorrow, startTime: new Date(tomorrow.getTime() + 7200000),
        durationMinutes: 90, tableIds: [tableList[2]._id],
        status: 'PENDING', createdBySource: 'ONLINE',
      },
      {
        guestName: 'Vikram Nair', guestPhone: '9876543210', partySize: 6, date: dayAfter, startTime: dayAfter,
        durationMinutes: 120, tableIds: [tableList[8]._id],
        status: 'CONFIRMED', notes: 'Birthday party — need cake brought at 9PM', createdBySource: 'PHONE',
      },
      {
        userId: customers[2], partySize: 3, date: yesterday, startTime: yesterday,
        durationMinutes: 90, tableIds: [tableList[3]._id],
        status: 'COMPLETED', createdBySource: 'ONLINE',
      },
      {
        guestName: 'Ananya Singh', guestPhone: '9812345678', partySize: 8, date: tomorrow, startTime: new Date(tomorrow.getTime() + 3600000),
        durationMinutes: 150, tableIds: [tableList[9]._id, tableList[10]._id],
        status: 'CANCELLED', notes: 'Plans changed', createdBySource: 'ONLINE',
      },
    ]);
    logger.info('Table reservations created');
  }

  // ─── Waitlist ────────────────────────────────────────────────────────────────
  const waitlistCount = await WaitlistEntry.countDocuments();
  if (!waitlistCount && customers.length) {
    const desiredTime = new Date(); desiredTime.setHours(desiredTime.getHours() + 1);
    await WaitlistEntry.create([
      { userId: customers[3], partySize: 2, desiredTime, status: 'WAITING', position: 1, notes: 'Near window preferred' },
      { guestName: 'Srinivas Rao', guestPhone: '9898989898', partySize: 4, desiredTime, status: 'WAITING', position: 2 },
      { userId: customers[4], partySize: 5, desiredTime: new Date(desiredTime.getTime() + 1800000), status: 'CALLED', position: 3 },
    ]);
    logger.info('Waitlist entries created');
  }

  // ─── Banquet Bookings + Inquiries ─────────────────────────────────────────────
  const banquetBookingCount = await BanquetBooking.countDocuments();
  if (!banquetBookingCount && halls.length && customers.length) {
    const hallList = halls.length ? halls : await BanquetHall.find({}).lean();
    const weddingDate = new Date(); weddingDate.setDate(weddingDate.getDate() + 30);
    const bdayDate = new Date(); bdayDate.setDate(bdayDate.getDate() + 15);
    const corpDate = new Date(); corpDate.setDate(corpDate.getDate() + 45);

    const bookings = await BanquetBooking.create([
      {
        userId: customers[2],
        hallId: hallList[0]._id,
        date: weddingDate,
        timeSlotLabel: 'Evening (6PM–11PM)',
        guestCount: 350,
        packageName: 'Platinum',
        packageSnapshot: { name: 'Platinum', perHeadPrice: 1800, includedItems: ['Open Bar', 'Live Starters Station', 'International Buffet (14 types)', 'Dessert Lounge', 'Personalised Chef Counter'] },
        addOns: [{ name: 'Floral Decoration', price: 25000 }, { name: 'DJ & Sound System', price: 18000 }],
        totalAmount: 350 * 1800 + 25000 + 18000,
        advanceAmount: Math.round((350 * 1800 + 43000) * 0.30),
        amountPaid: Math.round((350 * 1800 + 43000) * 0.30),
        paymentStatus: 'PARTIALLY_PAID',
        status: 'CONFIRMED',
        notes: 'Vegetarian-only menu for wedding reception',
        internalChecklist: [
          { label: 'Venue deposit collected', done: true, doneAt: new Date(Date.now() - 5 * 86400000) },
          { label: 'Catering menu finalized', done: true, doneAt: new Date(Date.now() - 3 * 86400000) },
          { label: 'AV & sound check', done: false },
          { label: 'Floral vendor confirmed', done: false },
        ],
        timeline: [
          { status: 'ENQUIRED', at: new Date(Date.now() - 10 * 86400000) },
          { status: 'PROPOSAL_SENT', at: new Date(Date.now() - 8 * 86400000) },
          { status: 'CONFIRMED', at: new Date(Date.now() - 5 * 86400000), note: 'Advance payment received' },
        ],
      },
      {
        userId: customers[0],
        hallId: hallList[1]._id,
        date: bdayDate,
        timeSlotLabel: 'Evening (7PM–11PM)',
        guestCount: 60,
        packageName: 'Premium',
        packageSnapshot: { name: 'Premium', perHeadPrice: 950, includedItems: ['Welcome Drink', 'Starters (6 types)', 'Main Course (8 types)', 'Dessert (3 types)', 'Mocktails'] },
        addOns: [{ name: 'Birthday Cake (3 kg)', price: 3500 }],
        totalAmount: 60 * 950 + 3500,
        advanceAmount: Math.round((60 * 950 + 3500) * 0.25),
        amountPaid: 0,
        paymentStatus: 'PENDING',
        status: 'HOLD',
        notes: '30th birthday surprise party. Keep it secret!',
        internalChecklist: [
          { label: 'Advance payment collected', done: false },
          { label: 'Cake order placed with vendor', done: false },
        ],
        timeline: [
          { status: 'ENQUIRED', at: new Date(Date.now() - 3 * 86400000) },
          { status: 'PROPOSAL_SENT', at: new Date(Date.now() - 2 * 86400000) },
          { status: 'HOLD', at: new Date(Date.now() - 86400000), note: 'Client reviewing proposal' },
        ],
      },
      {
        hallId: hallList[0]._id,
        date: corpDate,
        timeSlotLabel: 'Morning (8AM–1PM)',
        guestCount: 120,
        packageName: 'Gold',
        packageSnapshot: { name: 'Gold', perHeadPrice: 1200, includedItems: ['Welcome Drink', 'Starters (8 types)', 'Main Course (10 types)', 'Dessert (4 types)', 'Mocktails', 'Live Counter'] },
        addOns: [],
        totalAmount: 120 * 1200,
        advanceAmount: Math.round(120 * 1200 * 0.30),
        amountPaid: 120 * 1200,
        paymentStatus: 'PAID',
        status: 'COMPLETED',
        notes: 'Annual corporate awards ceremony — TechStar Pvt Ltd',
        internalChecklist: [
          { label: 'Venue setup complete', done: true, doneAt: new Date(Date.now() - 20 * 86400000) },
          { label: 'Catering delivered on time', done: true, doneAt: new Date(Date.now() - 20 * 86400000) },
          { label: 'Post-event cleanup', done: true, doneAt: new Date(Date.now() - 20 * 86400000) },
        ],
        timeline: [
          { status: 'ENQUIRED', at: new Date(Date.now() - 30 * 86400000) },
          { status: 'CONFIRMED', at: new Date(Date.now() - 25 * 86400000) },
          { status: 'COMPLETED', at: new Date(Date.now() - 20 * 86400000) },
        ],
      },
    ]);
    logger.info(`${bookings.length} banquet bookings created`);

    // Payment for fully paid banquet booking
    const paidBooking = bookings.find((b: any) => b.paymentStatus === 'PAID');
    if (paidBooking) {
      await Payment.create({
        referenceId: paidBooking._id,
        referenceType: 'BANQUET',
        gateway: 'STUB',
        amount: paidBooking.totalAmount,
        currency: 'INR',
        status: 'SUCCESS',
        transactionId: `BNQT_${paidBooking._id.toString().slice(-8).toUpperCase()}`,
      });
      logger.info('Banquet payment created');
    }
  }

  const inquiryCount = await BanquetInquiry.countDocuments();
  if (!inquiryCount && halls.length) {
    const hallList = halls.length ? halls : await BanquetHall.find({}).lean();
    const futureDate = new Date(); futureDate.setDate(futureDate.getDate() + 60);
    await BanquetInquiry.create([
      {
        name: 'Pooja Reddy', email: 'pooja@example.com', phone: '9876501234',
        preferredDate: futureDate, preferredTimeSlotLabel: 'Evening (6PM–11PM)',
        guestEstimate: 250, message: "Looking for a venue for my daughter's wedding reception in September.",
        status: 'NEW',
      },
      {
        name: 'Rajiv Mehta', email: 'rajiv.mehta@corp.com', phone: '9876502345',
        guestEstimate: 80, message: 'Quarterly town-hall for our team of 80. Need projector and mic setup.',
        status: 'CONTACTED', userId: customers[1],
      },
      {
        name: 'Shalini Thomas', email: 'shalini@example.com', phone: '9876503456',
        preferredDate: new Date(futureDate.getTime() + 15 * 86400000),
        guestEstimate: 40, message: '25th wedding anniversary celebration. Budget-friendly options preferred.',
        status: 'QUALIFIED',
      },
    ]);
    logger.info('Banquet inquiries created');
  }

  await mongoose.disconnect();
  logger.info('✓ Seeding complete');
  logger.info('---------------------------------------------');
  logger.info('Login credentials:');
  logger.info('  admin@saaradhi.in        ->  Admin@1234    (Admin)');
  logger.info('  manager@saaradhi.in      ->  Staff@1234    (Manager)');
  logger.info('  kitchen@saaradhi.in      ->  Staff@1234    (Kitchen)');
  logger.info('  frontdesk@saaradhi.in    ->  Staff@1234    (Front Desk)');
  logger.info('  delivery@saaradhi.in     ->  Staff@1234    (Delivery Staff)');
  logger.info('  arjun@example.com        ->  Customer@1234 (Gold customer)');
  logger.info('  meera@example.com        ->  Customer@1234 (Silver customer)');
  logger.info('  dev@example.com          ->  Customer@1234 (Platinum customer)');
  logger.info('  lakshmi@example.com      ->  Customer@1234 (Bronze customer)');
  logger.info('  rohit@example.com        ->  Customer@1234 (Silver customer)');
  logger.info('---------------------------------------------');
}

seed().catch((err) => {
  logger.error({ err }, 'Seed failed');
  process.exit(1);
});
