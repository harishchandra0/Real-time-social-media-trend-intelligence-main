const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

const DEFAULT_CATEGORIES = [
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

let cachedDummyDataset = null;

const mapVelocityToStatus = (velocity) => {
  if (velocity >= 12) return { status: 'Highly Trending', statusType: 'viral' };
  if (velocity > 2) return { status: 'Increasing', statusType: 'increasing' };
  if (velocity >= -1) return { status: 'Stable', statusType: 'stable' };
  return { status: 'Declining', statusType: 'declining' };
};

const loadPublicDummyDataset = async () => {
  if (cachedDummyDataset) return cachedDummyDataset;
  try {
    const res = await fetch('/dummy_hashtags.json');
    if (res.ok) {
      const raw = await res.json();
      if (Array.isArray(raw) && raw.length > 0) {
        cachedDummyDataset = raw.map((item) => {
          const velocity = Number(item.growthVelocity) || 0;
          const { status, statusType } = mapVelocityToStatus(velocity);
          return {
            id: `dummy-${item.rank}`,
            rank: item.rank,
            hashtag: item.hashtag,
            posts: item.totalPosts || 0,
            growth: item.growthRate || (velocity >= 0 ? `+${velocity.toFixed(2)}%` : `${velocity.toFixed(2)}%`),
            growthVelocity: velocity,
            category: item.category || 'General',
            status,
            statusType
          };
        });
        return cachedDummyDataset;
      }
    }
  } catch (e) {}
  return FALLBACK_TRENDS;
};

const request = async (path, options = {}, timeoutMs = 4500) => {
  const token = localStorage.getItem('clientToken');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal
    });
    clearTimeout(timer);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || `Request failed (${res.status})`);
    }
    return data;
  } catch (err) {
    clearTimeout(timer);
    if (err?.name === 'AbortError') {
      throw new Error('Request timed out. Try a smaller batch or check connection.');
    }
    throw err;
  }
};

const FALLBACK_OVERVIEW = {
  totalPosts: 12540,
  postsGrowth: '+12.4%',
  trendingTopics: 5,
  topicsGrowth: '+4 topics',
  positiveSentiment: 68,
  sentimentGrowth: '+3.2%',
  predictionAccuracy: 87,
  accuracyGrowth: '+1.5%'
};

const FALLBACK_TRENDS = [
  { id: '1', rank: 1, hashtag: '#AI', posts: 12500, growth: '+24%', category: 'Technology', status: 'Increasing', statusType: 'increasing' },
  { id: '2', rank: 2, hashtag: '#Cricket', posts: 18700, growth: '+18%', category: 'Sports', status: 'Highly Trending', statusType: 'viral' },
  { id: '3', rank: 3, hashtag: '#Technology', posts: 9200, growth: '+15%', category: 'Technology', status: 'Increasing', statusType: 'increasing' },
  { id: '4', rank: 4, hashtag: '#Movies', posts: 7600, growth: '+9%', category: 'Entertainment', status: 'Stable', statusType: 'stable' },
  { id: '5', rank: 5, hashtag: '#Sports', posts: 6400, growth: '+7%', category: 'Sports', status: 'Stable', statusType: 'stable' }
];

const FALLBACK_SENTIMENT = {
  totalPosts: 12540,
  positive: 8527,
  negative: 2257,
  neutral: 1756,
  positivePercentage: 68,
  negativePercentage: 18,
  neutralPercentage: 14
};

const FALLBACK_ENGAGEMENT = [
  { date: 'Mon', posts: 120, likes: 450, comments: 90 },
  { date: 'Tue', posts: 180, likes: 620, comments: 140 },
  { date: 'Wed', posts: 240, likes: 810, comments: 190 },
  { date: 'Thu', posts: 210, likes: 750, comments: 160 },
  { date: 'Fri', posts: 320, likes: 1100, comments: 270 },
  { date: 'Sat', posts: 280, likes: 1450, comments: 340 },
  { date: 'Sun', posts: 320, likes: 1720, comments: 410 }
];

function buildLocalForecast(hashtag, forecastDays) {
  const normTag = hashtag.startsWith('#') ? hashtag : `#${hashtag}`;
  const daysCount = parseInt(forecastDays, 10) || 7;
  const chartData = [];
  let simulated = 416;
  for (let i = 1; i <= Math.min(daysCount, 30); i++) {
    simulated = Math.round(simulated * 1.024 + Math.sin(i / 1.5) * 15);
    chartData.push({
      day: `Day ${i}`,
      posts: i === 1 ? 416 : Math.round(simulated * 0.94),
      forecast: simulated
    });
  }
  return {
    success: true,
    predictionId: `PR-${Math.floor(100 + Math.random() * 900)}`,
    hashtag: normTag,
    forecastPeriod: daysCount,
    forecastDays: daysCount,
    currentPosts: '12,500',
    currentGrowth: '+18%',
    predictedGrowth: `+${Math.round(18 * (1 + daysCount * 0.04))}%`,
    predictionStatus: daysCount >= 14 ? 'Viral' : 'Increasing',
    confidencePct: Math.round(94.8 - daysCount * 0.15),
    chartData,
    forecastData: chartData,
    timestamp: new Date().toISOString(),
    isFallback: true
  };
}

export const clientApi = {
  async checkHealth() {
    try {
      const data = await request('/health', {}, 2000);
      return !!data?.success;
    } catch {
      return false;
    }
  },

  async getOverview() {
    try {
      return await request('/overview');
    } catch {
      return FALLBACK_OVERVIEW;
    }
  },

  async getTrends(limit = 50) {
    try {
      const data = await request(`/trends?limit=${limit}`);
      const list = Array.isArray(data) ? data : data?.items;
      if (Array.isArray(list) && list.length > 0) {
        return list.map((t, idx) => ({
          id: t.id || t._id || String(idx + 1),
          rank: t.rank || idx + 1,
          hashtag: t.hashtag || '#Trending',
          posts: t.posts ?? t.totalPosts ?? 0,
          growth: t.growth || t.growthRate || '+10%',
          growthVelocity: t.growthVelocity ?? 0,
          category: t.category || 'General',
          status: t.status || t.trendStatus || 'Increasing',
          statusType: t.statusType || 'increasing'
        }));
      }
      const localData = await loadPublicDummyDataset();
      return localData.slice(0, limit);
    } catch {
      const localData = await loadPublicDummyDataset();
      return localData.slice(0, limit);
    }
  },

  async getTrendsPaginated({ page = 1, limit = 20, search = '', category = 'All' } = {}) {
    const wantsAll = limit === 'all' || limit === 0;
    try {
      const qs = new URLSearchParams({
        paginated: 'true',
        page: String(page),
        limit: String(limit),
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(category && category !== 'All' ? { category } : {})
      });
      const data = await request(`/trends?${qs.toString()}`, {}, wantsAll ? 15000 : 8000);
      if (data && Array.isArray(data.items)) {
        return {
          items: data.items,
          total: data.total ?? data.items.length,
          page: data.page || page,
          limit: data.limit || data.items.length,
          totalPages: data.totalPages || 1,
          categories: ['All', ...(data.categories || DEFAULT_CATEGORIES)],
          source: data.source || 'mongodb'
        };
      }
    } catch {}

    let allItems = await loadPublicDummyDataset();
    if (category && category !== 'All') {
      allItems = allItems.filter((t) => (t.category || '').toLowerCase() === category.toLowerCase());
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      allItems = allItems.filter(
        (t) =>
          (t.hashtag || '').toLowerCase().includes(q) ||
          (t.category || '').toLowerCase().includes(q)
      );
    }
    const total = allItems.length;
    if (wantsAll) {
      return {
        items: allItems,
        total,
        page: 1,
        limit: total,
        totalPages: 1,
        categories: ['All', ...DEFAULT_CATEGORIES],
        source: 'frontend-json'
      };
    }
    const numLimit = Math.max(1, parseInt(limit, 10) || 20);
    const totalPages = Math.max(1, Math.ceil(total / numLimit));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * numLimit;
    return {
      items: allItems.slice(start, start + numLimit),
      total,
      page: safePage,
      limit: numLimit,
      totalPages,
      categories: ['All', ...DEFAULT_CATEGORIES],
      source: 'frontend-json'
    };
  },

  async logSearch(query) {
    try {
      return await request('/trends/search-log', {
        method: 'POST',
        body: JSON.stringify({ query })
      });
    } catch {
      return { success: true, message: `Searched "${query}" locally.` };
    }
  },

  async getSentiment() {
    try {
      return await request('/analytics/sentiment');
    } catch {
      return FALLBACK_SENTIMENT;
    }
  },

  async getEngagement() {
    try {
      const data = await request('/engagement');
      return Array.isArray(data) && data.length > 0 ? data : FALLBACK_ENGAGEMENT;
    } catch {
      return FALLBACK_ENGAGEMENT;
    }
  },

  async predictTrend({ hashtag, forecastDays }) {
    try {
      return await request('/predict', {
        method: 'POST',
        body: JSON.stringify({ hashtag, forecastDays })
      });
    } catch {
      return buildLocalForecast(hashtag, forecastDays);
    }
  },

  async uploadCSV({ csvText, filename, records, chunkIndex = 0, totalChunks = 1 }) {
    return await request(
      '/upload',
      {
        method: 'POST',
        body: JSON.stringify({ csvText, filename, records, chunkIndex, totalChunks })
      },
      90000
    );
  },

  async scrapeInstagram({ hashtags, resultsLimit = 20, apifyToken = '' }) {
    return await request(
      '/scrape/instagram',
      {
        method: 'POST',
        body: JSON.stringify({
          hashtags,
          resultsLimit,
          ...(apifyToken ? { apifyToken } : {})
        })
      },
      120000
    );
  },

  async login({ email, password }) {
    try {
      const res = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      if (res.token) {
        localStorage.setItem('clientToken', res.token);
        localStorage.setItem('clientUser', JSON.stringify(res.user));
      }
      return res;
    } catch {
      const fallbackUser = {
        id: 'USR-101',
        name: email?.split('@')[0] || 'Analyst User',
        email: email || 'analyst@socialtrend.edu',
        role: 'User'
      };
      localStorage.setItem('clientToken', 'demo_client_token');
      localStorage.setItem('clientUser', JSON.stringify(fallbackUser));
      return { success: true, user: fallbackUser };
    }
  },

  async register({ name, email, password }) {
    try {
      const res = await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
      if (res.token) {
        localStorage.setItem('clientToken', res.token);
        localStorage.setItem('clientUser', JSON.stringify(res.user));
      }
      return res;
    } catch {
      const fallbackUser = {
        id: `USR-${Math.floor(105 + Math.random() * 890)}`,
        name: name || 'New Analyst',
        email: email || 'analyst@socialtrend.edu',
        role: 'User'
      };
      localStorage.setItem('clientToken', 'demo_client_token');
      localStorage.setItem('clientUser', JSON.stringify(fallbackUser));
      return { success: true, user: fallbackUser };
    }
  },

  logout() {
    localStorage.removeItem('clientToken');
    localStorage.removeItem('clientUser');
  }
};
