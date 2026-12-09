import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import Papa from 'papaparse';
import mongoose from 'mongoose';
import { Post } from '../models/Post.js';
import { Trend } from '../models/Trend.js';
import { TrendTraining } from '../models/TrendTraining.js';
import { Dataset } from '../models/Dataset.js';
import { Activity } from '../models/Activity.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const BATCH_SIZE = 5000;

const CATEGORY_MAP = {
  '#ai': 'Technology',
  '#technology': 'Technology',
  '#python': 'Technology',
  '#robotics': 'Technology',
  '#space': 'Technology',
  '#science': 'Education',
  '#education': 'Education',
  '#books': 'Education',
  '#cricket': 'Entertainment',
  '#football': 'Entertainment',
  '#gaming': 'Entertainment',
  '#movies': 'Entertainment',
  '#music': 'Entertainment',
  '#fitness': 'Fitness',
  '#travel': 'Travel',
  '#food': 'Food',
  '#fashion': 'Fashion',
  '#startups': 'Business',
  '#climate': 'Culture',
  '#photography': 'Lifestyle'
};

function normalizeSentiment(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (s === 'positive') return 'Positive';
  if (s === 'negative') return 'Negative';
  return 'Neutral';
}

function deriveStatus(growthVelocity) {
  const val = Number(growthVelocity) || 0;
  if (val >= 20) return 'Highly Trending';
  if (val > 2) return 'Increasing';
  if (val >= -2) return 'Stable';
  return 'Declining';
}

function parseTimestamp(raw) {
  if (!raw) return new Date();
  const iso = String(raw).trim().replace(' ', 'T');
  const d = new Date(iso.endsWith('Z') ? iso : `${iso}Z`);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

async function seed() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not defined in server/.env');
  }

  const postsCsvPath = path.resolve(__dirname, '../uploads/social_media_posts.csv');
  const trainingCsvPath = path.resolve(__dirname, '../uploads/trend_prediction_training.csv');

  if (!fs.existsSync(postsCsvPath) || !fs.existsSync(trainingCsvPath)) {
    throw new Error('CSV files not found in server/uploads/');
  }

  console.log('Connecting to MongoDB Atlas...');
  await mongoose.connect(mongoUri, {
    dbName: process.env.MONGO_DB_NAME || 'social_trend_db'
  });
  console.log(`Connected to DB: ${mongoose.connection.name}`);

  // 1. Parse and seed social_media_posts.csv
  console.log('Parsing social_media_posts.csv...');
  const postsCsv = fs.readFileSync(postsCsvPath, 'utf8');
  const postsParsed = Papa.parse(postsCsv, { header: true, skipEmptyLines: true });
  const postRows = postsParsed.data || [];
  console.log(`Parsed ${postRows.length} rows from social_media_posts.csv`);

  const now = new Date();
  const postTagStats = {};
  const postDocs = new Array(postRows.length);
  let posTotal = 0;
  let negTotal = 0;
  let neuTotal = 0;

  for (let i = 0; i < postRows.length; i++) {
    const r = postRows[i];
    const rawTag = String(r.hashtag || '#General').trim();
    const normTag = (rawTag.startsWith('#') ? rawTag : `#${rawTag}`).toLowerCase();
    const likes = Math.max(0, parseInt(r.likes, 10) || 0);
    const comments = Math.max(0, parseInt(r.comments, 10) || 0);
    const shares = Math.max(0, parseInt(r.shares, 10) || 0);
    const views = Math.max(0, parseInt(r.views, 10) || 0);
    const sentiment = normalizeSentiment(r.sentiment);
    const createdAt = parseTimestamp(r.timestamp);

    if (sentiment === 'Positive') posTotal++;
    else if (sentiment === 'Negative') negTotal++;
    else neuTotal++;

    if (!postTagStats[normTag]) {
      postTagStats[normTag] = { count: 0, likes: 0, comments: 0, shares: 0, views: 0 };
    }
    postTagStats[normTag].count++;
    postTagStats[normTag].likes += likes;
    postTagStats[normTag].comments += comments;
    postTagStats[normTag].shares += shares;
    postTagStats[normTag].views += views;

    postDocs[i] = {
      postId: parseInt(r.post_id, 10) || i + 1,
      text: String(r.post_text || '').trim() || `Post about ${normTag}`,
      hashtags: [normTag],
      likes,
      comments,
      shares,
      views,
      platform: String(r.platform || 'YouTube').trim(),
      dataSource: String(r.data_source || 'synthetic').trim(),
      sentiment,
      sentimentConfidence: 0.92,
      createdAt,
      updatedAt: now
    };
  }

  console.log('Clearing existing Post documents...');
  await Post.deleteMany({});
  let insertedPosts = 0;
  for (let i = 0; i < postDocs.length; i += BATCH_SIZE) {
    const batch = postDocs.slice(i, i + BATCH_SIZE);
    await Post.collection.insertMany(batch, { ordered: false });
    insertedPosts += batch.length;
    console.log(`Inserted ${insertedPosts} / ${postDocs.length} posts...`);
  }
  await Post.syncIndexes();

  // 2. Parse and seed trend_prediction_training.csv
  console.log('Parsing trend_prediction_training.csv...');
  const trainingCsv = fs.readFileSync(trainingCsvPath, 'utf8');
  const trainingParsed = Papa.parse(trainingCsv, { header: true, skipEmptyLines: true });
  const trainingRows = trainingParsed.data || [];
  console.log(`Parsed ${trainingRows.length} rows from trend_prediction_training.csv`);

  const trainingTagStats = {};
  const trainingDocs = new Array(trainingRows.length);

  for (let i = 0; i < trainingRows.length; i++) {
    const r = trainingRows[i];
    const rawTag = String(r.hashtag || '#General').trim();
    const normTag = (rawTag.startsWith('#') ? rawTag : `#${rawTag}`).toLowerCase();
    const frequency = Number(r.frequency) || 0;
    const growthRate = Number(r.growth_rate) || 0;
    const targetLabel = parseInt(r.target_label, 10) || 0;

    if (!trainingTagStats[normTag]) {
      trainingTagStats[normTag] = { sumGrowth: 0, count: 0, spikes: 0, maxFreq: 0 };
    }
    trainingTagStats[normTag].sumGrowth += growthRate;
    trainingTagStats[normTag].count++;
    trainingTagStats[normTag].spikes += targetLabel === 1 ? 1 : 0;
    if (frequency > trainingTagStats[normTag].maxFreq) {
      trainingTagStats[normTag].maxFreq = frequency;
    }

    trainingDocs[i] = {
      platform: String(r.platform || 'YouTube').trim(),
      hashtag: normTag,
      frequency,
      likes: Number(r.likes) || 0,
      comments: Number(r.comments) || 0,
      shares: Number(r.shares) || 0,
      views: Number(r.views) || 0,
      positiveRatio: Number(r.positive_ratio) || 0,
      negativeRatio: Number(r.negative_ratio) || 0,
      neutralRatio: Number(r.neutral_ratio) || 0,
      previousFrequency: Number(r.previous_frequency) || 0,
      growthRate,
      targetLabel,
      date: String(r.date || '').trim(),
      dataSource: String(r.data_source || 'synthetic').trim(),
      createdAt: now,
      updatedAt: now
    };
  }

  console.log('Clearing existing TrendTraining documents...');
  await TrendTraining.deleteMany({});
  if (trainingDocs.length > 0) {
    await TrendTraining.collection.insertMany(trainingDocs, { ordered: false });
  }
  await TrendTraining.syncIndexes();
  console.log(`Inserted ${trainingDocs.length} training records.`);

  // 3. Upsert the 20 hashtags into Trend collection (keeping existing 100,000 trends intact)
  const topRankDoc = await Trend.findOne({ rank: { $gte: 1 } }).sort({ rank: -1 }).select('rank').lean();
  let nextRank = (topRankDoc?.rank || 0) + 1;

  const uniqueTags = Object.keys(postTagStats);
  for (const normTag of uniqueTags) {
    const pStat = postTagStats[normTag];
    const tStat = trainingTagStats[normTag];
    const avgDailyGrowthPct = tStat && tStat.count > 0 ? (tStat.sumGrowth / tStat.count) * 100 : 12;
    // Scale growth velocity meaningfully for trend radar (e.g. spike ratio + avg growth)
    const spikeBoost = tStat && tStat.count > 0 ? (tStat.spikes / tStat.count) * 25 : 8;
    const growthVelocity = Number(Math.max(4.5, Math.min(35, avgDailyGrowthPct + spikeBoost)).toFixed(2));
    const growthRate = `${growthVelocity >= 0 ? '+' : ''}${growthVelocity.toFixed(2)}%`;
    const engagement = pStat.likes + pStat.comments * 2 + pStat.shares * 3;
    const category = CATEGORY_MAP[normTag] || 'General';
    const trendStatus = deriveStatus(growthVelocity);

    const existing = await Trend.findOne({ hashtag: normTag }).lean();
    await Trend.findOneAndUpdate(
      { hashtag: normTag },
      {
        $set: {
          trendName: normTag.replace(/^#/, '').toUpperCase(),
          hashtag: normTag,
          category,
          totalPosts: pStat.count,
          engagement,
          growthVelocity,
          growthRate,
          trendStatus
        },
        $setOnInsert: {
          rank: existing?.rank || nextRank++
        }
      },
      { upsert: true, new: true }
    );
  }

  // 4. Upsert Dataset metadata records
  const datasetEntries = [
    {
      datasetName: 'SOCIAL MEDIA POSTS (YOUTUBE & REDDIT)',
      fileName: 'social_media_posts.csv',
      totalRecords: postDocs.length,
      status: 'Indexed',
      uploadedAt: now
    },
    {
      datasetName: 'TREND PREDICTION TRAINING TIME-SERIES',
      fileName: 'trend_prediction_training.csv',
      totalRecords: trainingDocs.length,
      status: 'Indexed',
      uploadedAt: now
    }
  ];

  for (const ds of datasetEntries) {
    await Dataset.findOneAndUpdate(
      { fileName: ds.fileName },
      { $set: ds },
      { upsert: true, new: true }
    );
  }

  await Activity.create({
    action: 'CSV Datasets Seeded',
    description: `Indexed social_media_posts.csv (${postDocs.length.toLocaleString()} posts) & trend_prediction_training.csv (${trainingDocs.length.toLocaleString()} records) into MongoDB Atlas`
  });

  const [finalPosts, finalTraining, finalTrends, finalDatasets] = await Promise.all([
    Post.countDocuments(),
    TrendTraining.countDocuments(),
    Trend.countDocuments(),
    Dataset.countDocuments()
  ]);

  console.log('Seed summary:', {
    posts: finalPosts,
    sentiments: { Positive: posTotal, Neutral: neuTotal, Negative: negTotal },
    trainingRecords: finalTraining,
    trends: finalTrends,
    datasets: finalDatasets
  });

  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  try {
    await mongoose.disconnect();
  } catch (_) {}
  process.exit(1);
});
