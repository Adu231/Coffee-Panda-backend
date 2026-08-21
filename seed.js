import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import dns from 'node:dns';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (_) {}

import { User } from './models/User.js';
import { Category } from './models/Category.js';
import { Product } from './models/Product.js';
import { Offer } from './models/Offer.js';
import { CafeSetting } from './models/CafeSetting.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/coffe-panda';

const seedDatabase = async () => {
  try {
    console.log(`[MongoDB Seed] Connecting to: ${MONGODB_URI}`);
    await mongoose.connect(MONGODB_URI);
    console.log(`[MongoDB Seed] Database connected successfully!`);

    // 1. Clear Existing Collections
    console.log(`[MongoDB Seed] Cleaning existing collections...`);
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Offer.deleteMany({});
    await CafeSetting.deleteMany({});

    // 2. Create Default Users (Hashed passwords)
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('password123', salt);

    console.log(`[MongoDB Seed] Seeding default users (Admin, Kitchen Staff, Customer)...`);
    const adminUser = await User.create({
      name: 'Meera Rao (Cafe Owner & GM)',
      email: 'admin@coffeepanda.com',
      phone: '+91 98888 12345',
      password: passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
    });

    const kitchenUser = await User.create({
      name: 'Chef Vikram Singh',
      email: 'kitchen@coffeepanda.com',
      phone: '+91 91234 56780',
      password: passwordHash,
      role: 'KITCHEN_STAFF',
      status: 'ACTIVE',
    });

    const customerUser = await User.create({
      name: 'Aarav Sharma',
      email: 'customer@gmail.com',
      phone: '+91 98765 43210',
      password: passwordHash,
      role: 'CUSTOMER',
      status: 'ACTIVE',
      savedAddresses: [
        {
          address: 'Plot 12, Shantiniketan Colony, Main Road, Dharashiv, Maharashtra 413501',
          landmark: 'Near Civil Hospital',
          deliveryInstructions: 'Ring doorbell twice',
          latitude: 18.1885,
          longitude: 76.0430,
          type: 'Home',
        },
      ],
    });

    // 3. Create Categories
    console.log(`[MongoDB Seed] Seeding categories...`);
    const catHotCoffee = await Category.create({
      name: 'Hot Coffee',
      description: 'Freshly brewed espresso & artisan hot coffees',
      imageUrl: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=600&auto=format&fit=crop&q=80',
      isActive: true,
      sortOrder: 1,
    });

    const catColdCoffee = await Category.create({
      name: 'Cold Coffee',
      description: 'Chilled frappes, cold brews, and iced artisanal brews',
      imageUrl: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600&auto=format&fit=crop&q=80',
      isActive: true,
      sortOrder: 2,
    });

    const catPizza = await Category.create({
      name: 'Pizza',
      description: 'Crisp thin-crust stone-baked personal 8-inch pizzas',
      imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80',
      isActive: true,
      sortOrder: 3,
    });

    const catDesserts = await Category.create({
      name: 'Desserts & Cakes',
      description: 'Handcrafted pastries, molten cakes, and tiramisu',
      imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&auto=format&fit=crop&q=80',
      isActive: true,
      sortOrder: 4,
    });

    // 4. Create Menu Products
    console.log(`[MongoDB Seed] Seeding menu products...`);
    await Product.create([
      {
        name: 'Espresso Double Shot',
        description: 'Intense rich double extraction of single-origin Arabica beans.',
        category: catHotCoffee._id,
        price: 130,
        discountPrice: 120,
        imageUrl: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=600&auto=format&fit=crop&q=80',
        isAvailable: true,
        isFeatured: false,
        preparationTimeMinutes: 5,
      },
      {
        name: 'Panda Signature Cappuccino',
        description: 'Velvety micro-foamed milk poured over rich double espresso.',
        category: catHotCoffee._id,
        price: 180,
        discountPrice: 160,
        imageUrl: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600&auto=format&fit=crop&q=80',
        isAvailable: true,
        isFeatured: true,
        preparationTimeMinutes: 6,
      },
      {
        name: 'Cold Caramel Frappe',
        description: 'Blended espresso frappe with salted caramel drizzle and whipped cream.',
        category: catColdCoffee._id,
        price: 190,
        discountPrice: 175,
        imageUrl: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600&auto=format&fit=crop&q=80',
        isAvailable: true,
        isFeatured: true,
        preparationTimeMinutes: 7,
      },
      {
        name: 'Classic Margherita Pizza',
        description: 'Fresh mozzarella cheese, San Marzano tomato sauce, and basil leaves.',
        category: catPizza._id,
        price: 240,
        discountPrice: 220,
        imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80',
        isAvailable: true,
        isFeatured: true,
        preparationTimeMinutes: 14,
      },
      {
        name: 'Molten Belgian Choco Lava Cake',
        description: 'Warm dark chocolate sponge cake with molten chocolate core.',
        category: catDesserts._id,
        price: 150,
        discountPrice: 140,
        imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&auto=format&fit=crop&q=80',
        isAvailable: true,
        isFeatured: true,
        preparationTimeMinutes: 6,
      },
    ]);

    // 5. Create Offers
    console.log(`[MongoDB Seed] Seeding promo offers...`);
    await Offer.create({
      title: 'Beat The Heat Offer',
      code: 'PANDACOLD20',
      description: 'Get flat 20% OFF on all signature Cold Coffees!',
      discountType: 'PERCENTAGE',
      discountValue: 20,
      minOrderAmount: 150,
      maxDiscountAmount: 50,
      isActive: true,
    });

    // 6. Create Cafe Settings (Dharashiv Geolocation Origin)
    console.log(`[MongoDB Seed] Seeding cafe location & operating parameters...`);
    await CafeSetting.create({
      cafeName: 'Coffee Panda Dharashiv',
      logoUrl: '',
      phone: '+91 98888 12345',
      email: 'contact@coffeepanda.in',
      address: 'Main Road, Shantiniketan Colony, Dharashiv, Maharashtra 413501',
      latitude: 18.1861,
      longitude: 76.0416,
      deliveryRadiusKm: 10,
      openingHours: '07:30 AM - 11:30 PM',
      deliveryCharge: 35,
      minOrderAmount: 99,
      isOpenForOrders: true,
      noticeBanner: '🎉 Welcome to Coffee Panda Dharashiv! Fresh coffee delivered to your doorstep.',
    });

    console.log(`=================================================`);
    console.log(`🎉 MongoDB Database Seeded Successfully!`);
    console.log(`🔑 Admin Login: admin@coffeepanda.com / password123`);
    console.log(`🔑 Kitchen Login: kitchen@coffeepanda.com / password123`);
    console.log(`🔑 Customer Login: customer@gmail.com / password123`);
    console.log(`=================================================`);

    process.exit(0);
  } catch (error) {
    console.error(`[MongoDB Seed Error]`, error);
    process.exit(1);
  }
};

seedDatabase();
