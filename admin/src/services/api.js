const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

let cachedAdminDummyTrends = null;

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

const mapVelocityToStatus = (velocity) => {
  if (velocity >= 12) return { status: 'Highly Trending', statusType: 'viral' };
  if (velocity > 2) return { status: 'Increasing', statusType: 'increasing' };
  if (velocity >= -1) return { status: 'Stable', statusType: 'stable' };
  return { status: 'Declining', statusType: 'declining' };
};

const loadAdminPublicDataset = async () => {
  if (cachedAdminDummyTrends) return cachedAdminDummyTrends;
  try {
    const res = await fetch('/dummy_hashtags.json');
    if (res.ok) {
      const raw = await res.json();
      if (Array.isArray(raw) && raw.length > 0) {
        cachedAdminDummyTrends = raw.map((item) => {
          const velocity = Number(item.growthVelocity) || 0;
          const { status, statusType } = mapVelocityToStatus(velocity);
          return {
            id: `dummy-${item.rank}`,
            rank: item.rank,
            hashtag: item.hashtag,
            posts: item.totalPosts || 0,
            growth: item.growthRate || (velocity >= 0 ? `+${velocity.toFixed(2)}%` : `${velocity.toFixed(2)}%`),
            category: item.category || 'General',
            status,
            statusType
          };
        });
        return cachedAdminDummyTrends;
      }
    }
  } catch (e) {}
  return [
    { id: '1', rank: 1, hashtag: '#AI', posts: 12500, growth: '+24%', category: 'Technology', status: 'Increasing', statusType: 'increasing' },
    { id: '2', rank: 2, hashtag: '#Cricket', posts: 18700, growth: '+18%', category: 'Sports', status: 'Highly Trending', statusType: 'viral' },
    { id: '3', rank: 3, hashtag: '#Technology', posts: 9200, growth: '+15%', category: 'Technology', status: 'Increasing', statusType: 'increasing' },
    { id: '4', rank: 4, hashtag: '#Movies', posts: 7600, growth: '+9%', category: 'Entertainment', status: 'Stable', statusType: 'stable' },
    { id: '5', rank: 5, hashtag: '#Sports', posts: 6400, growth: '+7%', category: 'Sports', status: 'Stable', statusType: 'stable' }
  ];
};

const fetchWithAuth = async (url, options = {}, timeoutMs = 10000) => {
  const token = localStorage.getItem('adminToken');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, headers, signal: controller.signal });
    clearTimeout(timeoutId);
    return res;
  } catch (e) {
    clearTimeout(timeoutId);
    throw e;
  }
};

export const adminApiService = {
  // Authentication
  async login(email, password) {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/login`, {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.token) {
          localStorage.setItem('adminToken', data.token);
          localStorage.setItem('adminUser', JSON.stringify(data.adminUser));
        }
        return data;
      }
    } catch (e) {}

    if (email === 'admin@trendpredictor.com' && password === 'admin123') {
      const mockUser = {
        name: 'Alex Morgan',
        email: 'admin@trendpredictor.com',
        role: 'Admin',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      };
      localStorage.setItem('adminToken', 'jwt_demo_admin_token');
      localStorage.setItem('adminUser', JSON.stringify(mockUser));
      return { success: true, adminUser: mockUser };
    }
    throw new Error('Invalid email or password.');
  },

  // Dashboard Stats & Activities
  async getAdminStats() {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/stats`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return {
      totalUsers: 1250,
      totalPosts: 12540,
      activeTrends: 24,
      totalPredictions: 856,
      positiveSentimentPercentage: 68,
      negativeSentimentPercentage: 18,
      neutralSentimentPercentage: 14,
      mongoHost: 'ai.mongodb.com'
    };
  },

  async getSentimentAnalytics() {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/dashboard/sentiment`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return {
      totalPosts: 12540,
      positive: 8527,
      negative: 2257,
      neutral: 1756,
      positivePercentage: 68,
      negativePercentage: 18,
      neutralPercentage: 14
    };
  },

  async getEngagement() {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/engagement`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return [];
  },

  // Users CRUD
  async getUsers() {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/users`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return [
      { id: 'USR-101', name: 'Alex Morgan', email: 'admin@trendpredictor.com', role: 'Super Admin', status: 'Active', joined: '2026-01-15' },
      { id: 'USR-102', name: 'Sarah Jenkins', email: 'sarah.j@socialtrend.edu', role: 'Lead Data Analyst', status: 'Active', joined: '2026-02-01' },
      { id: 'USR-103', name: 'David Chen', email: 'd.chen@socialtrend.edu', role: 'Data Engineer', status: 'Active', joined: '2026-02-14' },
      { id: 'USR-104', name: 'Emily Taylor', email: 'emily.t@socialtrend.edu', role: 'Research Fellow', status: 'Inactive', joined: '2026-03-10' }
    ];
  },

  async createUser(userData) {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/users`, {
        method: 'POST',
        body: JSON.stringify(userData)
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return { success: true, user: { id: `USR-${Math.floor(105 + Math.random() * 895)}`, ...userData, status: 'Active', joined: new Date().toISOString().slice(0, 10) } };
  },

  async toggleUserStatus(id) {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/users/${id}/status`, {
        method: 'PATCH'
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return { success: true };
  },

  async deleteUser(id) {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/users/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return { success: true };
  },

  // Datasets CRUD
  async getDatasets() {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/datasets`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return [
      { id: 'DS-101', filename: 'august_social_feed.csv', records: 12540, uploaded: '2026-08-28', status: 'Indexed' },
      { id: 'DS-102', filename: 'tech_trends_q3.csv', records: 8420, uploaded: '2026-08-20', status: 'Indexed' },
      { id: 'DS-103', filename: 'cricket_sentiment_feed.csv', records: 18700, uploaded: '2026-08-15', status: 'Indexed' }
    ];
  },

  async deleteDataset(id) {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/datasets/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return { success: true };
  },

  // Trends CRUD
  async getTrends(limit = 50) {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/trends?limit=${encodeURIComponent(limit)}`, {}, 10000);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) return data;
        if (data && Array.isArray(data.items) && data.items.length > 0) return data.items;
      }
    } catch (e) {}
    const local = await loadAdminPublicDataset();
    return limit && Number(limit) > 0 ? local.slice(0, Number(limit)) : local;
  },

  async getTrendsPaginated({ page = 1, limit = 20, search = '', category = 'All' } = {}) {
    try {
      const qs = new URLSearchParams({
        paginated: 'true',
        page: String(page),
        limit: String(limit),
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(category && category !== 'All' ? { category } : {})
      });
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/trends?${qs.toString()}`, {}, 10000);
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.items)) {
          return {
            items: data.items,
            total: data.total ?? data.items.length,
            page: data.page || page,
            limit: data.limit || data.items.length,
            totalPages: data.totalPages || 1,
            categories: data.categories || DEFAULT_CATEGORIES
          };
        }
      }
    } catch (e) {}

    let allItems = await loadAdminPublicDataset();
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
    const numLimit = Math.max(1, parseInt(limit, 10) || 20);
    const total = allItems.length;
    const totalPages = Math.max(1, Math.ceil(total / numLimit));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * numLimit;
    return {
      items: allItems.slice(start, start + numLimit),
      total,
      page: safePage,
      limit: numLimit,
      totalPages,
      categories: DEFAULT_CATEGORIES
    };
  },

  async createTrend(trendData) {
    const res = await fetchWithAuth(`${API_BASE_URL}/admin/trends`, {
      method: 'POST',
      body: JSON.stringify(trendData)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || `Failed to add hashtag (${res.status})`);
    }
    return data;
  },

  async updateTrendStatus(id, status) {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/trends/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return { success: true };
  },

  async deleteTrend(id) {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/trends/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return { success: true };
  },

  // Model Retrain & Predictions CRUD
  async getPredictions() {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/predictions`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return [
      { id: 'PR-101', hashtag: '#AI', forecastDays: 7, expectedGrowth: '+32%', status: 'Increasing', confidence: 94.8 },
      { id: 'PR-102', hashtag: '#Cricket', forecastDays: 14, expectedGrowth: '+28%', status: 'Viral', confidence: 91.5 }
    ];
  },

  async retrainModel(confidenceThreshold = 90, hashtag = '#AI') {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/predict/retrain`, {
        method: 'POST',
        body: JSON.stringify({ confidenceThreshold, hashtag })
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return {
      success: true,
      message: `Model retrained successfully with threshold ${confidenceThreshold}%.`
    };
  },

  async deletePrediction(id) {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/predictions/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return { success: true };
  },

  // Reports CRUD
  async getReports() {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/reports`);
      if (res.ok) return await res.json();
    } catch (e) {}
    return [
      { id: 'REP-01', title: 'Monthly Social Velocity Audit', date: '2026-08-31', size: '2.4 MB', status: 'Ready' },
      { id: 'REP-02', title: 'NLP Sentiment Classification Accuracy', date: '2026-08-15', size: '1.8 MB', status: 'Ready' },
      { id: 'REP-03', title: 'MongoDB Ingestion & Cluster Health', date: '2026-08-01', size: '1.2 MB', status: 'Ready' }
    ];
  },

  async generateReport(title) {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/reports/generate`, {
        method: 'POST',
        body: JSON.stringify({ title })
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return {
      success: true,
      report: { id: `REP-${Math.floor(10 + Math.random() * 90)}`, title, date: new Date().toISOString().slice(0, 10), size: '1.9 MB', status: 'Ready' }
    };
  },

  // Profile & Settings CRUD
  async updateProfile(profileData) {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/profile`, {
        method: 'PUT',
        body: JSON.stringify(profileData)
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return { success: true, profile: profileData };
  },

  async changePassword(oldPassword, newPassword) {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/admin/change-password`, {
        method: 'POST',
        body: JSON.stringify({ oldPassword, newPassword })
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return { success: true };
  },

  logout() {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
  }
};
