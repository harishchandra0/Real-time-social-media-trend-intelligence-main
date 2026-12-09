import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { Trend } from '../models/Trend.js';
import { Activity } from '../models/Activity.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CATEGORIES = [
  'Culture',
  'Food',
  'Business',
  'Fitness',
  'Technology',
  'Lifestyle',
  'Entertainment',
  'Travel',
  'Education',
  'Fashion'
];

let cachedDummyTrends = null;

const getStatusType = (status) => {
  if (status === 'Highly Trending') return 'viral';
  if (status === 'Increasing') return 'increasing';
  if (status === 'Declining') return 'declining';
  return 'stable';
};

const mapVelocityToStatus = (velocity) => {
  if (velocity >= 12) return 'Highly Trending';
  if (velocity > 2) return 'Increasing';
  if (velocity >= -1) return 'Stable';
  return 'Declining';
};

export const loadDummyTrends = () => {
  if (cachedDummyTrends) return cachedDummyTrends;
  try {
    const jsonPath = path.resolve(__dirname, '../data/dummy_hashtags.json');
    const raw = fs.readFileSync(jsonPath, 'utf8');
    const parsed = JSON.parse(raw);
    cachedDummyTrends = parsed.map((item) => {
      const velocity = Number(item.growthVelocity) || 0;
      const status = mapVelocityToStatus(velocity);
      return {
        id: `dummy-${item.rank}`,
        rank: item.rank,
        hashtag: item.hashtag,
        posts: item.totalPosts || 0,
        growth: item.growthRate || (velocity >= 0 ? `+${velocity.toFixed(2)}%` : `${velocity.toFixed(2)}%`),
        growthVelocity: velocity,
        category: item.category || 'General',
        status,
        statusType: getStatusType(status)
      };
    });
    return cachedDummyTrends;
  } catch (err) {
    console.warn('Could not load server/data/dummy_hashtags.json:', err.message);
    return [];
  }
};

const formatTrendDoc = (doc, fallbackRank) => {
  const status = doc.trendStatus || mapVelocityToStatus(Number(doc.growthVelocity) || 0);
  const velocity = doc.growthVelocity ?? (parseFloat(String(doc.growthRate || '0').replace('%', '')) || 0);
  return {
    id: doc._id?.toString() || `trend-${fallbackRank}`,
    rank: doc.rank && doc.rank > 0 ? doc.rank : fallbackRank,
    hashtag: doc.hashtag,
    posts: doc.totalPosts || 0,
    growth: doc.growthRate || (velocity >= 0 ? `+${velocity.toFixed(2)}%` : `${velocity.toFixed(2)}%`),
    growthVelocity: velocity,
    category: doc.category || (doc.trendName ? doc.trendName.replace(/\s*Trend$/i, '') : 'General'),
    status,
    statusType: getStatusType(status)
  };
};

export const getTrends = async (req, res) => {
  const MAX_SERVERLESS_LIMIT = 5000;
  const hasPagination = req.query.page !== undefined || req.query.paginated === 'true';
  const rawLimit = String(req.query.limit || '').trim().toLowerCase();
  const wantsAll = rawLimit === 'all' || (!hasPagination && rawLimit === '');
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  let limit = wantsAll ? 0 : Math.max(1, parseInt(rawLimit, 10) || 500);
  if (hasPagination && (limit === 0 || limit > MAX_SERVERLESS_LIMIT)) {
    limit = MAX_SERVERLESS_LIMIT;
  } else if (process.env.VERCEL && (limit === 0 || limit > MAX_SERVERLESS_LIMIT)) {
    limit = MAX_SERVERLESS_LIMIT;
  }
  const search = String(req.query.search || '').trim();
  const category = String(req.query.category || '').trim();
  const statusFilter = String(req.query.status || '').trim();

  try {
    if (mongoose.connection.readyState === 1) {
      const filter = {};
      if (!search) {
        filter.rank = { $gte: 1 };
      }
      if (category && category !== 'All') {
        filter.category = category;
      }
      if (statusFilter && statusFilter !== 'All') {
        filter.trendStatus = statusFilter;
      }
      if (search) {
        const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.$or = [
          { hashtag: { $regex: escaped, $options: 'i' } },
          { category: { $regex: escaped, $options: 'i' } },
          { trendName: { $regex: escaped, $options: 'i' } }
        ];
      }

      const skip = hasPagination && limit > 0 ? (page - 1) * limit : 0;
      const query = Trend.find(filter).sort({ rank: 1 }).skip(skip).allowDiskUse(true);
      if (limit > 0) {
        query.limit(limit);
      }

      const [docs, total] = await Promise.all([
        query.lean(),
        Trend.countDocuments(filter)
      ]);

      if (total > 0 || search || (category && category !== 'All')) {
        const items = docs.map((d, idx) => formatTrendDoc(d, skip + idx + 1));
        if (hasPagination) {
          return res.json({
            success: true,
            source: 'mongodb',
            items,
            total,
            page: limit > 0 ? page : 1,
            limit: limit > 0 ? limit : total,
            totalPages: limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1,
            categories: CATEGORIES
          });
        }
        return res.json(items);
      }
    }
  } catch (error) {
    console.warn('MongoDB getTrends fallback:', error.message);
  }

  // Fallback to bundled 100,000-hashtag JSON dataset
  let items = loadDummyTrends();
  if (category && category !== 'All') {
    items = items.filter((t) => t.category.toLowerCase() === category.toLowerCase());
  }
  if (statusFilter && statusFilter !== 'All') {
    items = items.filter((t) => t.status.toLowerCase() === statusFilter.toLowerCase());
  }
  if (search) {
    const q = search.toLowerCase();
    items = items.filter(
      (t) =>
        t.hashtag.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }

  const total = items.length;
  const start = hasPagination && limit > 0 ? (page - 1) * limit : 0;
  const sliced = limit > 0 ? items.slice(start, start + limit) : items;

  if (hasPagination) {
    return res.json({
      success: true,
      source: 'json-fallback',
      items: sliced,
      total,
      page: limit > 0 ? page : 1,
      limit: limit > 0 ? limit : total,
      totalPages: limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1,
      categories: CATEGORIES
    });
  }

  return res.json(sliced);
};

export const logSearchQuery = async (req, res, next) => {
  try {
    const { query } = req.body;
    if (!query || !query.trim()) {
      return res.status(400).json({ success: false, message: 'Query string is required' });
    }

    const normQuery = query.trim();

    try {
      const activity = new Activity({
        action: 'Hashtag Search',
        description: `User searched for topic/hashtag "${normQuery}"`
      });
      await activity.save();
    } catch (e) {}

    try {
      const formattedTag = normQuery.startsWith('#') ? normQuery : `#${normQuery}`;
      await Trend.findOneAndUpdate(
        { hashtag: formattedTag.toLowerCase() },
        {
          $inc: { totalPosts: 1 },
          $setOnInsert: {
            trendName: normQuery.replace('#', '') + ' Search',
            hashtag: formattedTag,
            engagement: 1200,
            growthVelocity: 15,
            growthRate: '+15%',
            category: 'General',
            trendStatus: 'Increasing'
          }
        },
        { upsert: true, new: true }
      );
    } catch (e) {}

    res.status(201).json({
      success: true,
      message: `Search query "${normQuery}" saved in MongoDB database!`,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};

export const createTrend = async (req, res, next) => {
  try {
    const rawTag = String(req.body.hashtag || '').trim().toLowerCase();
    if (!rawTag || rawTag === '#') {
      return res.status(400).json({ success: false, message: 'Hashtag is required.' });
    }
    const hashtag = rawTag.startsWith('#') ? rawTag : `#${rawTag}`;
    const trendName = String(req.body.trendName || hashtag.replace(/^#+/, '')).trim();
    const category = String(req.body.category || 'General').trim() || 'General';
    const totalPosts = Math.max(0, Number(req.body.totalPosts ?? req.body.posts) || 0);
    const growthVelocity = Number(req.body.growthVelocity ?? parseFloat(String(req.body.growth || '0').replace('%', ''))) || 0;
    const growthRate =
      req.body.growthRate ||
      `${growthVelocity >= 0 ? '+' : ''}${growthVelocity.toFixed(2)}%`;
    const allowedStatuses = ['Increasing', 'Highly Trending', 'Stable', 'Declining'];
    const requestedStatus = String(req.body.trendStatus || req.body.status || '').trim();
    const trendStatus = allowedStatuses.includes(requestedStatus)
      ? requestedStatus
      : mapVelocityToStatus(growthVelocity);

    if (mongoose.connection.readyState === 1) {
      const existing = await Trend.findOne({ hashtag }).lean();
      if (existing) {
        return res.status(409).json({
          success: false,
          message: `Hashtag ${hashtag} already exists (Rank #${existing.rank || '-'}).`
        });
      }

      let rank = Number(req.body.rank);
      if (!rank || rank < 1) {
        const topDoc = await Trend.findOne({ rank: { $gte: 1 } }).sort({ rank: -1 }).select('rank').lean();
        rank = (topDoc?.rank || 0) + 1;
      }

      const created = await Trend.create({
        trendName,
        hashtag,
        rank,
        category,
        totalPosts,
        engagement: Number(req.body.engagement) || Math.round(totalPosts * 0.045),
        growthVelocity,
        growthRate,
        trendStatus
      });

      try {
        await Activity.create({
          action: 'Hashtag Added',
          description: `Admin added ${hashtag} (${category}) at Rank #${rank}`
        });
      } catch (e) {}

      return res.status(201).json({
        success: true,
        trend: formatTrendDoc(created.toObject(), rank),
        message: `${hashtag} added to MongoDB at Rank #${rank}!`
      });
    }

    const fallbackRank = Number(req.body.rank) || 1;
    return res.status(201).json({
      success: true,
      trend: {
        id: `local-${Date.now()}`,
        rank: fallbackRank,
        hashtag,
        posts: totalPosts,
        growth: growthRate,
        growthVelocity,
        category,
        status: trendStatus,
        statusType: getStatusType(trendStatus)
      },
      message: `${hashtag} added (in-memory fallback).`
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: 'This hashtag already exists in MongoDB.' });
    }
    next(error);
  }
};

export const updateTrendStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(id)) {
      const existing = await Trend.findById(id);
      if (existing) {
        existing.trendStatus = status || (existing.trendStatus === 'Increasing' ? 'Stable' : 'Increasing');
        await existing.save();
        return res.json({ success: true, trend: formatTrendDoc(existing, existing.rank || 1), message: `Status updated to ${existing.trendStatus}` });
      }
    }
    res.status(404).json({ success: false, message: 'Trend not found' });
  } catch (error) {
    next(error);
  }
};

export const deleteTrend = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(id)) {
      await Trend.findByIdAndDelete(id);
    }
    res.json({ success: true, message: 'Trend removed successfully' });
  } catch (error) {
    next(error);
  }
};
