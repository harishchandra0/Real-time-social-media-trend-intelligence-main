import React, { useState, useEffect, useCallback } from 'react';
import { Filter, Search } from 'lucide-react';
import TrendTable from '../components/TrendTable';
import { adminApiService } from '../services/api';

const ADMIN_CATEGORIES = [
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

export default function Trends() {
  const [trends, setTrends] = useState([]);
  const [categories, setCategories] = useState(ADMIN_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalTrends, setTotalTrends] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const loadTrends = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApiService.getTrendsPaginated({
        page,
        limit: pageSize,
        search: debouncedSearch,
        category: selectedCategory
      });
      if (data && Array.isArray(data.items)) {
        setTrends(data.items);
        setTotalTrends(data.total ?? data.items.length);
        setTotalPages(data.totalPages || 1);
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, debouncedSearch, selectedCategory]);

  useEffect(() => {
    loadTrends();
  }, [loadTrends]);

  return (
    <div className="admin-trends-page fade-in">
      {/* Header Row */}
      <div className="ad-page-header">
        <div className="ahb-title-stack">
          <h1 className="ad-title">Trends Analytics & Management</h1>
          <p className="ad-sub">Monitor real-time social hashtag growth rates, update status, and manage all {totalTrends > 0 ? totalTrends.toLocaleString() : '100,000'} trends</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div className="search-box-wrapper font-mono">
            <Search size={15} className="search-icon" />
            <input
              type="text"
              placeholder="Search hashtag..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="admin-search-input"
              style={{ width: '220px' }}
            />
          </div>

          <div className="filter-dropdown-wrapper font-mono">
            <Filter size={15} className="filter-icon" />
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setPage(1);
              }}
              className="admin-select-filter"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Table White Card */}
      <TrendTable
        trends={trends}
        total={totalTrends}
        page={page}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(nextSize) => {
          setPageSize(nextSize);
          setPage(1);
        }}
        loading={loading}
        title={`Trending Hashtags (${selectedCategory})`}
        onRefresh={loadTrends}
      />
    </div>
  );
}
