import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Trend } from '../models/Trend.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const BATCH_SIZE = 5000;

function deriveStatus(growthVelocity) {
  const val = Number(growthVelocity) || 0;
  if (val >= 20) return 'Highly Trending';
  if (val > 2) return 'Increasing';
  if (val >= -2) return 'Stable';
  return 'Declining';
}

function toTrendDoc(item, idx) {
  const rawTag = String(item.hashtag || '').trim().toLowerCase();
  const hashtag = rawTag.startsWith('#') ? rawTag : `#${rawTag}`;
  const cleanName = hashtag.replace(/^#+/, '');
  const totalPosts = Number(item.totalPosts) || 0;
  const growthVelocity = Number(item.growthVelocity) || 0;
  const rank = Number(item.rank) || idx + 1;
  const growthRate =
    item.growthRate ||
    `${growthVelocity >= 0 ? '+' : ''}${growthVelocity.toFixed(2)}%`;

  return {
    trendName: item.trendName || cleanName,
    hashtag,
    rank,
    category: item.category || 'General',
    totalPosts,
    engagement:
      Number(item.engagement) || Math.round(totalPosts * 0.045),
    growthVelocity,
    growthRate,
    trendStatus: item.trendStatus || deriveStatus(growthVelocity)
  };
}

async function seed() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in server/.env');
  }

  const dataPath = path.resolve(__dirname, '../data/dummy_hashtags.json');
  const raw = fs.readFileSync(dataPath, 'utf-8');
  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('dummy_hashtags.json is empty or invalid');
  }

  console.log(`Connecting to MongoDB...`);
  await mongoose.connect(mongoUri, {
    dbName: process.env.MONGO_DB_NAME || 'social_trend_db'
  });
  console.log(`Connected to DB: ${mongoose.connection.name}`);

  console.log(`Clearing old Trend documents...`);
  const delResult = await Trend.deleteMany({});
  console.log(`Deleted ${delResult.deletedCount} old documents.`);

  const docs = parsed.map(toTrendDoc);
  let inserted = 0;

  for (let i = 0; i < docs.length; i += BATCH_SIZE) {
    const batch = docs.slice(i, i + BATCH_SIZE);
    await Trend.insertMany(batch, { ordered: false });
    inserted += batch.length;
    console.log(`Inserted ${inserted} / ${docs.length} documents...`);
  }

  const finalCount = await Trend.countDocuments();
  console.log(`Seed complete. Total documents in trends collection: ${finalCount}`);
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  try {
    await mongoose.disconnect();
  } catch (_) {}
  process.exit(1);
});
