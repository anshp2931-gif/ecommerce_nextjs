import mongoose from "mongoose";
import User from "../src/models/User";
import Product from "../src/models/Product";
import { hashPassword } from "../src/auth";

const MONGODB_URI = process.env.MONGODB_URI;

async function seed() {
  if (!MONGODB_URI || MONGODB_URI.includes("<username>")) {
    throw new Error(
      "Please set a valid MongoDB Atlas MONGODB_URI in .env.local before running seed."
    );
  }
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB for seeding...");

  const adminEmail = "admin@shopsphere.com";
  await User.findOneAndUpdate(
    { email: adminEmail },
    {
      name: "Admin User",
      email: adminEmail,
      password: hashPassword("admin123"),
      role: "ADMIN",
    },
    { upsert: true, new: true }
  );
  console.log("Ensured admin user: admin@shopsphere.com / admin123");

  const sampleProducts = [
    {
      name: "Wireless Noise-Cancelling Headphones",
      slug: "wireless-noise-cancelling-headphones",
      description:
        "Over-ear studio wireless headphones with active noise cancellation and 35-hour battery life.",
      price: 4999,
      compareAtPrice: 6499,
      category: "electronics",
      subCategory: "audio",
      brand: "SoundCore",
      variants: ["Matte Black", "Silver"],
      images: [],
      stock: 25,
      rating: 4.7,
      numReviews: 0,
      featured: true,
      isActive: true,
    },
    {
      name: "Minimalist Mechanical Keyboard",
      slug: "minimalist-mechanical-keyboard",
      description:
        "Hot-swappable 75% mechanical keyboard with tactile switches and aluminum frame.",
      price: 3499,
      compareAtPrice: 4299,
      category: "electronics",
      subCategory: "peripherals",
      brand: "Keychron",
      variants: ["Brown Switch", "Red Switch"],
      images: [],
      stock: 18,
      rating: 4.8,
      numReviews: 0,
      featured: true,
      isActive: true,
    },
    {
      name: "Everyday Tech Backpack",
      slug: "everyday-tech-backpack",
      description:
        "Weather-resistant 22L commuter backpack with padded 16-inch laptop sleeve.",
      price: 1999,
      compareAtPrice: 2499,
      category: "fashion",
      subCategory: "bags",
      brand: "UrbanCarry",
      variants: ["Charcoal", "Navy"],
      images: [],
      stock: 40,
      rating: 4.5,
      numReviews: 0,
      featured: true,
      isActive: true,
    },
    {
      name: "Smart Fitness Watch Pro",
      slug: "smart-fitness-watch-pro",
      description:
        "AMOLED smartwatch with GPS, heart-rate tracking, and 10-day battery life.",
      price: 5999,
      category: "electronics",
      subCategory: "wearables",
      brand: "FitPulse",
      variants: ["42mm Black", "46mm Titanium"],
      images: [],
      stock: 15,
      rating: 4.6,
      numReviews: 0,
      featured: false,
      isActive: true,
    },
  ];

  for (const prod of sampleProducts) {
    await Product.findOneAndUpdate({ slug: prod.slug }, prod, {
      upsert: true,
      new: true,
    });
  }

  console.log(`Seeded ${sampleProducts.length} sample products.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
