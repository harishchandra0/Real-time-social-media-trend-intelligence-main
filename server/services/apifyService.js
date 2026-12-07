import { ApifyClient } from 'apify-client';
import mongoose from 'mongoose';
import { Post } from '../models/Post.js';
import { Trend } from '../models/Trend.js';
import { Activity } from '../models/Activity.js';
import { analyzeBatchSentiments } from './huggingFaceService.js';

/**
 * Scrapes live Instagram posts by hashtags using Apify's `apify/instagram-hashtag-scraper`,
 * classifies post captions with sentiment analysis, and persists posts & trends to MongoDB.
 */
export const scrapeInstagramHashtags = async ({
  hashtags = ['natgeo'],
  resultsLimit = 20,
  apifyToken = null
}) => {
  const token = (apifyToken || process.env.APIFY_API_TOKEN || '').trim();
  if (!token || token.includes('YOUR_API_TOKEN')) {
    throw new Error(
      'Apify API token is missing. Add APIFY_API_TOKEN in server/.env or pass apifyToken in the request.'
    );
  }

  const normalizedHashtags = (Array.isArray(hashtags) ? hashtags : String(hashtags).split(','))
    .map((h) => h.trim().replace(/^#/, ''))
    .filter(Boolean);

  if (normalizedHashtags.length === 0) {
    throw new Error('At least one hashtag is required (e.g. "natgeo").');
  }

  const limit = Math.min(Math.max(parseInt(resultsLimit, 10) || 20, 1), 100);

  const client = new ApifyClient({ token });
  const input = {
    hashtags: normalizedHashtags,
    resultsType: 'posts',
    resultsLimit: limit
  };

  const run = await client.actor('apify/instagram-hashtag-scraper').call(input);
  const datasetUrl = `https://console.apify.com/storage/datasets/${run.defaultDatasetId}`;
  const { items } = await client.dataset(run.defaultDatasetId).listItems();

  const textBatch = items.map(
    (item) => item.caption || item.alt || `Instagram post for #${normalizedHashtags[0]}`
  );
  const sentimentResults = await analyzeBatchSentiments(textBatch, 5);

  let positiveCount = 0;
  let negativeCount = 0;
  let neutralCount = 0;
  const tagMap = {};

  const formattedPosts = items.map((item, idx) => {
    const caption = textBatch[idx];
    const aiResult = sentimentResults[idx] || { sentiment: 'Neutral', confidence: 0.85 };
    if (aiResult.sentiment === 'Positive') positiveCount++;
    else if (aiResult.sentiment === 'Negative') negativeCount++;
    else neutralCount++;

    const rawTags =
      Array.isArray(item.hashtags) && item.hashtags.length > 0
        ? item.hashtags
        : normalizedHashtags;

    const cleanTags = rawTags
      .map((t) => (String(t).startsWith('#') ? String(t).toLowerCase() : `#${String(t).toLowerCase()}`))
      .slice(0, 8);

    const likes = Math.max(0, parseInt(item.likesCount ?? item.likes ?? 0, 10) || 0);
    const comments = Math.max(0, parseInt(item.commentsCount ?? item.comments ?? 0, 10) || 0);
    const engagementScore = likes + comments * 2;

    const primaryTag = cleanTags[0] || `#${normalizedHashtags[0].toLowerCase()}`;
    if (!tagMap[primaryTag]) {
      tagMap[primaryTag] = { totalPosts: 0, engagement: 0 };
    }
    tagMap[primaryTag].totalPosts += 1;
    tagMap[primaryTag].engagement += engagementScore;

    return {
      text: caption,
      hashtags: cleanTags,
      likes,
      comments,
      shares: 0,
      platform: 'Instagram',
      sentiment: aiResult.sentiment,
      sentimentConfidence: aiResult.confidence,
      url: item.url || '',
      ownerUsername: item.ownerUsername || 'instagram_user',
      timestamp: item.timestamp || new Date().toISOString()
    };
  });

  const isDbConnected = mongoose.connection.readyState === 1;
  const extractedTrends = [];

  if (isDbConnected && formattedPosts.length > 0) {
    try {
      await Post.insertMany(
        formattedPosts.map(({ url, ownerUsername, timestamp, ...postDoc }) => ({
          ...postDoc,
          createdAt: new Date(timestamp)
        })),
        { ordered: false }
      );
    } catch (e) {}
  }

  const tagKeys = Object.keys(tagMap);
  for (let i = 0; i < tagKeys.length; i++) {
    const tagKey = tagKeys[i];
    const stats = tagMap[tagKey];
    const growthPct = Math.min(48, Math.max(8, Math.floor(stats.engagement / 500) + 10)) + '%';
    const trendStatus =
      stats.engagement > 25000 ? 'Highly Trending' : stats.engagement > 5000 ? 'Increasing' : 'Stable';

    extractedTrends.push({
      rank: i + 1,
      hashtag: `#${tagKey.slice(1).toUpperCase()}`,
      posts: stats.totalPosts,
      growth: `+${growthPct}`,
      category: 'Instagram Live',
      status: trendStatus,
      statusType:
        trendStatus === 'Highly Trending' ? 'viral' : trendStatus === 'Increasing' ? 'increasing' : 'stable'
    });

    if (isDbConnected) {
      try {
        await Trend.findOneAndUpdate(
          { hashtag: tagKey },
          {
            $set: {
              trendName: `${tagKey.replace('#', '')} Instagram`,
              hashtag: tagKey,
              growthRate: `+${growthPct}`,
              trendStatus
            },
            $inc: {
              totalPosts: stats.totalPosts,
              engagement: stats.engagement
            }
          },
          { upsert: true, new: true }
        );
      } catch (e) {}
    }
  }

  if (isDbConnected) {
    try {
      await Activity.create({
        action: 'Apify Instagram Scrape',
        description: `Scraped ${formattedPosts.length} Instagram posts for ${normalizedHashtags.map((h) => `#${h}`).join(', ')}`
      });
    } catch (e) {}
  }

  const total = formattedPosts.length || 1;
  return {
    success: true,
    datasetId: run.defaultDatasetId,
    datasetUrl,
    hashtags: normalizedHashtags.map((h) => `#${h}`),
    totalPosts: formattedPosts.length,
    sentimentSummary: {
      total: formattedPosts.length,
      positive: positiveCount,
      negative: negativeCount,
      neutral: neutralCount,
      positivePercentage: Math.round((positiveCount / total) * 100),
      negativePercentage: Math.round((negativeCount / total) * 100),
      neutralPercentage: Math.round((neutralCount / total) * 100)
    },
    topTrendingHashtags: extractedTrends,
    posts: formattedPosts,
    message: `Scraped ${formattedPosts.length} live Instagram posts via Apify!`
  };
};
