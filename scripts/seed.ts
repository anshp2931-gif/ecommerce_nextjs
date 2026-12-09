import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import User from "../src/models/User";
import Product from "../src/models/Product";
import { hashPassword } from "../src/auth";

const MONGODB_URI = process.env.MONGODB_URI;

interface RawProduct {
  id?: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subcategory?: string;
  brand?: string;
  image?: string;
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  isActive?: boolean;
}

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

  const productsPath = path.join(process.cwd(), "products.json");
  if (!fs.existsSync(productsPath)) {
    throw new Error(`products.json not found at ${productsPath}`);
  }

  const rawData = JSON.parse(
    fs.readFileSync(productsPath, "utf-8")
  ) as RawProduct[];

  console.log(`Loaded ${rawData.length} products from products.json...`);

  // Clear previous placeholder products and bulk-upsert from products.json
  await Product.deleteMany({});

  const BATCH_SIZE = 500;
  let inserted = 0;

  for (let i = 0; i < rawData.length; i += BATCH_SIZE) {
    const batch = rawData.slice(i, i + BATCH_SIZE);
    const ops = batch.map((p) => ({
      updateOne: {
        filter: { slug: p.slug },
        update: {
          $set: {
            name: p.name,
            slug: p.slug,
            description: p.description || p.name,
            price: Number(p.price) || 0,
            category: p.category || "General",
            subCategory: p.subcategory || undefined,
            brand: p.brand || undefined,
            images: p.image ? [p.image] : [],
            variants: [],
            stock: Number(p.stock) || 0,
            rating: Number(p.rating) || 0,
            numReviews: Number(p.reviewCount) || 0,
            featured: Boolean(p.isFeatured),
            isActive: p.isActive !== false,
          },
        },
        upsert: true,
      },
    }));

    await Product.bulkWrite(ops, { ordered: false });
    inserted += batch.length;
    console.log(`Seeded ${inserted}/${rawData.length} products...`);
  }

  console.log(`Successfully seeded ${rawData.length} products from products.json!`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
