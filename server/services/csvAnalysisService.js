import Papa from 'papaparse';
import mongoose from 'mongoose';
import { Post } from '../models/Post.js';
import { Dataset } from '../models/Dataset.js';
import { Trend } from '../models/Trend.js';
import { Activity } from '../models/Activity.js';
import { analyzeBatchSentiments } from './huggingFaceService.js';

const normalizeCsvSentiment = (raw) => {
  const s = String(raw || '').trim().toLowerCase();
  if (s === 'positive') return 'Positive';
  if (s === 'negative') return 'Negative';
  if (s === 'neutral') return 'Neutral';
  return null;
};

const parseSafeDate = (raw) => {
  if (!raw) return new Date();
  const str = String(raw).trim();
  const iso = str.includes(' ') && !str.includes('T') ? str.replace(' ', 'T') : str;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
};

/**
 * Validates and processes CSV social feed data (supports both post-level feeds like
 * social_media_posts.csv and aggregated training CSVs like trend_prediction_training.csv),
 * runs sentiment classification, persists to MongoDB in fast bulk operations, and returns analytics.
 */
export const processCSVData = async ({
  csvText,
  fileName = 'social_feed.csv',
  uploadedBy = 'System Analyst',
  chunkIndex = 0,
  totalChunks = 1
}) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  const isFirstChunk = Number(chunkIndex) === 0;
  const isLastChunk = Number(chunkIndex) + 1 >= Number(totalChunks);

  // Step 1: Parse CSV Content
  const parseResult = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true
  });

  if (!parseResult.data || parseResult.data.length === 0) {
    throw new Error('CSV file is empty or corrupted. Required headers: text/post_text, hashtag, likes, comments, shares');
  }

  const rawRows = parseResult.data;
  let datasetRecord = null;

  if (isDbConnected) {
    try {
      const dsUpdate = isFirstChunk
        ? {
            $set: {
              datasetName: fileName.replace(/\.csv$/i, '').replace(/_/g, ' ').toUpperCase(),
              fileName,
              totalRecords: rawRows.length,
              status: isLastChunk ? 'Indexed' : 'Processing',
              uploadedAt: new Date()
            }
          }
        : {
            $inc: { totalRecords: rawRows.length },
            $set: { status: isLastChunk ? 'Indexed' : 'Processing' }
          };

      datasetRecord = await Dataset.findOneAndUpdate({ fileName }, dsUpdate, {
        upsert: true,
        new: true
      });
    } catch (e) {}
  }

  // Step 2: Validate & normalize rows
  const validPosts = [];
  const tagEngagementMap = {};
  const needsAiIndices = [];
  const textBatchForAi = [];
  const now = new Date();

  let positiveCount = 0;
  let negativeCount = 0;
  let neutralCount = 0;

  for (let i = 0; i < rawRows.length; i++) {
    const row = rawRows[i];

    const text = row.post_text || row.text || row.content || row.post || '';
    let rawTag = row.hashtag || row.tag || '';

    if (!rawTag && text) {
      const match = text.match(/#\w+/);
      if (match) rawTag = match[0];
    }
    if (!rawTag) rawTag = '#General';
    if (!rawTag.startsWith('#')) rawTag = `#${rawTag}`;

    const likes = Math.max(0, parseInt(row.likes || row.like_count || 0, 10) || 0);
    const comments = Math.max(0, parseInt(row.comments || row.comment_count || 0, 10) || 0);
    const shares = Math.max(0, parseInt(row.shares || row.retweets || 0, 10) || 0);
    const views = Math.max(0, parseInt(row.views || row.view_count || 0, 10) || 0);
    const frequency = Math.max(1, parseInt(row.frequency || 1, 10) || 1);
    const createdAt = parseSafeDate(row.date || row.timestamp);

    const engagementScore = likes + comments * 2 + shares * 3;
    const presetSentiment = normalizeCsvSentiment(row.sentiment);

    let resolvedSentiment = presetSentiment;
    if (!resolvedSentiment && row.positive_ratio !== undefined) {
      const pRatio = Number(row.positive_ratio) || 0;
      const nRatio = Number(row.negative_ratio) || 0;
      const uRatio = Number(row.neutral_ratio) || 0;
      resolvedSentiment = pRatio >= nRatio && pRatio >= uRatio ? 'Positive' : nRatio >= uRatio ? 'Negative' : 'Neutral';
    }

    const postText = text || `${rawTag} summary (${row.platform || 'Social Feed'}, freq: ${frequency})`;
    const postItem = {
      text: postText,
      hashtags: [rawTag.toLowerCase()],
      likes,
      comments,
      shares,
      views,
      platform: row.platform || 'Social Feed',
      dataSource: row.data_source || 'csv-upload',
      sentiment: resolvedSentiment || 'Neutral',
      sentimentConfidence: resolvedSentiment ? 0.92 : 0.85,
      createdAt,
      updatedAt: now
    };

    if (!resolvedSentiment) {
      needsAiIndices.push(validPosts.length);
      textBatchForAi.push(postText);
    }

    validPosts.push(postItem);

    const normTag = rawTag.trim();
    if (!tagEngagementMap[normTag]) {
      tagEngagementMap[normTag] = {
        trendName: normTag.replace('#', '') + ' Trend',
        hashtag: normTag,
        totalPosts: 0,
        engagement: 0,
        likes: 0
      };
    }

    tagEngagementMap[normTag].totalPosts += row.frequency ? frequency : 1;
    tagEngagementMap[normTag].engagement += engagementScore;
    tagEngagementMap[normTag].likes += likes;
  }

  // Step 3: Run Sentiment Classification only on unlabeled rows
  if (needsAiIndices.length > 0) {
    const aiResults = await analyzeBatchSentiments(textBatchForAi, 50);
    needsAiIndices.forEach((postIdx, resIdx) => {
      const aiResult = aiResults[resIdx] || { sentiment: 'Neutral', confidence: 0.85 };
      validPosts[postIdx].sentiment = aiResult.sentiment;
      validPosts[postIdx].sentimentConfidence = aiResult.confidence;
    });
  }

  for (let i = 0; i < validPosts.length; i++) {
    const s = validPosts[i].sentiment;
    if (s === 'Positive') positiveCount++;
    else if (s === 'Negative') negativeCount++;
    else neutralCount++;
  }

  // Step 4: Save Posts in fast bulk batches to MongoDB
  if (isDbConnected && validPosts.length > 0) {
    try {
      await Post.collection.insertMany(validPosts, { ordered: false });
    } catch (err) {}
  }

  // Step 5: Compute & Bulk Upsert Trends into MongoDB Collection
  const computedTrends = [];
  const tagsList = Object.keys(tagEngagementMap);

  let nextRank = 1;
  if (isDbConnected && tagsList.length > 0) {
    try {
      const topRankDoc = await Trend.findOne({ rank: { $gte: 1 } }).sort({ rank: -1 }).select('rank').lean();
      nextRank = (topRankDoc?.rank || 0) + 1;
    } catch (e) {}
  }

  const bulkOps = [];
  for (let idx = 0; idx < tagsList.length; idx++) {
    const tagKey = tagsList[idx];
    const data = tagEngagementMap[tagKey];
    const lowerTag = data.hashtag.toLowerCase();

    const growthNum = Math.min(45, Math.max(5, Math.floor(data.engagement / Math.max(200, data.totalPosts * 10))));
    const growthPct = `${growthNum}%`;
    const trendStatus = data.engagement > 50000 ? 'Highly Trending' : data.engagement > 15000 ? 'Increasing' : 'Stable';

    const trendObj = {
      rank: idx + 1,
      trendName: data.trendName,
      hashtag: data.hashtag,
      posts: data.totalPosts,
      totalPosts: data.totalPosts,
      growth: '+' + growthPct,
      growthRate: '+' + growthPct,
      engagement: data.engagement,
      trendStatus,
      status: trendStatus,
      statusType: trendStatus === 'Highly Trending' ? 'viral' : trendStatus === 'Increasing' ? 'increasing' : 'stable',
      category: 'Technology'
    };

    computedTrends.push(trendObj);

    if (isDbConnected) {
      bulkOps.push({
        updateOne: {
          filter: { hashtag: lowerTag },
          update: {
            $set: {
              trendName: data.trendName,
              hashtag: lowerTag,
              growthVelocity: growthNum,
              growthRate: '+' + growthPct,
              trendStatus
            },
            $inc: {
              totalPosts: data.totalPosts,
              engagement: data.engagement
            },
            $setOnInsert: {
              rank: nextRank++,
              category: 'Culture'
            }
          },
          upsert: true
        }
      });
    }
  }

  if (isDbConnected && bulkOps.length > 0) {
    try {
      await Trend.bulkWrite(bulkOps, { ordered: false });
    } catch (e) {}
  }

  // Step 6: Log System Activity on final chunk
  if (isDbConnected && isLastChunk) {
    try {
      await Activity.create({
        action: 'CSV Dataset Upload & Sentiment Ingestion',
        description: `Ingested ${fileName} (${positiveCount} Positive, ${negativeCount} Negative, ${neutralCount} Neutral in batch)`
      });
    } catch (e) {}
  }

  const totalCount = validPosts.length || 1;
  const datasetId = datasetRecord ? datasetRecord._id.toString() : `DS-${Math.floor(100 + Math.random() * 900)}`;

  return {
    success: true,
    datasetId,
    status: isLastChunk ? 'Indexed' : 'Processing',
    fileName,
    totalRecords: validPosts.length,
    extractedHashtagsCount: computedTrends.length,
    sentimentSummary: {
      total: validPosts.length,
      positive: positiveCount,
      negative: negativeCount,
      neutral: neutralCount,
      positivePercentage: Math.round((positiveCount / totalCount) * 100),
      negativePercentage: Math.round((negativeCount / totalCount) * 100),
      neutralPercentage: Math.round((neutralCount / totalCount) * 100)
    },
    topTrendingHashtags: computedTrends.sort((a, b) => b.engagement - a.engagement),
    message: `Successfully processed ${validPosts.length.toLocaleString()} records from ${fileName}!`
  };
};
