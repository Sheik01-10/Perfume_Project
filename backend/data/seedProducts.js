import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Product from '../models/Product.js';
import { products as staticProducts } from '../../src/data/products.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Transforms static frontend perfume entries into MongoDB Product documents
 * with explicit stock availability fields.
 */
const buildProductDocuments = () =>
  staticProducts.map((item, idx) => {
    const stock = 20 + ((idx * 7) % 45);
    return {
      ...item,
      stock,
      inStock: stock > 0,
    };
  });

/**
 * Seeds MongoDB with all perfumes if the collection is currently empty.
 * Used automatically during server startup for zero-friction setup.
 */
export const seedProductsIfEmpty = async () => {
  const existingCount = await Product.countDocuments();
  if (existingCount > 0) {
    return { seeded: false, count: existingCount };
  }

  const docs = buildProductDocuments();
  await Product.insertMany(docs);
  console.log(`Seeded ${docs.length} perfumes into MongoDB.`);
  return { seeded: true, count: docs.length };
};

/**
 * CLI runner: `node data/seedProducts.js` (or `npm run seed`)
 * Pass `--force` to wipe and re-seed the products collection.
 */
const runCliSeed = async () => {
  dotenv.config({ path: path.resolve(__dirname, '../.env') });
  await connectDB();

  const forceReset = process.argv.includes('--force');
  const docs = buildProductDocuments();

  if (forceReset) {
    await Product.deleteMany({});
    await Product.insertMany(docs);
    console.log(`Force-seeded ${docs.length} perfumes into MongoDB.`);
  } else {
    let upserted = 0;
    for (const doc of docs) {
      await Product.updateOne(
        { id: doc.id },
        { $setOnInsert: doc },
        { upsert: true }
      );
      upserted += 1;
    }
    const total = await Product.countDocuments();
    console.log(`Verified ${upserted} source perfumes; total in MongoDB: ${total}.`);
  }

  process.exit(0);
};

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runCliSeed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
