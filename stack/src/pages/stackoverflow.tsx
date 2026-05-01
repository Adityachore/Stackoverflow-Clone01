import { useState, useEffect } from 'react';
import Mainlayout from '@/layout/Mainlayout';
import axiosInstance from '@/lib/axiosinstance';
import { ExternalLink, Flame, TrendingUp, Search, Tag } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-toastify';

export default function StackOverflowIntegration() {
  const [activeTab, setActiveTab] = useState('trending');
  const [trendingQuestions, setTrendingQuestions] = useState<any[]>([]);
  const [hotQuestions, setHotQuestions] = useState<any[]>([]);
  const [topAnswered, setTopAnswered] = useState<any[]>([]);
  const [popularTags, setPopularTags] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState<any>(null);

  // Fetch API status
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await axiosInstance.get('/stackoverflow/status', {
          timeout: 5000
        });
        setApiStatus(response.data.data);
      } catch (error: any) {
        console.error('Error fetching API status:', error);
        // Set default offline status
        setApiStatus({
          isConfigured: false,
          error: 'Backend server not available. Make sure backend is running on port 5000'
        });
        // Optionally show warning in console
        if (error?.code === 'ECONNREFUSED' || error?.message?.includes('ERR_')) {
          console.warn('⚠️ Backend is not running. Start it with: npm run dev (in /server)');
        }
      }
    };
    fetchStatus();
  }, []);

  // Fetch trending questions
  useEffect(() => {
    if (activeTab === 'trending' && trendingQuestions.length === 0) {
      fetchTrendingQuestions();
    }
  }, [activeTab]);

  const fetchTrendingQuestions = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get('/stackoverflow/trending?limit=20', {
        timeout: 8000
      });
      setTrendingQuestions(response.data.data || []);
      toast.success('Trending questions loaded!');
    } catch (error: any) {
      console.error('Error:', error);
      const errorMsg = error?.code === 'ECONNABORTED' 
        ? 'Request timeout - Backend may not be running'
        : error?.code === 'ECONNREFUSED'
        ? 'Backend server not reachable on port 5000'
        : 'Failed to load trending questions';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const fetchHotQuestions = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get('/stackoverflow/hot', {
        timeout: 8000
      });
      setHotQuestions(response.data.data || []);
      toast.success('Hot questions loaded!');
    } catch (error: any) {
      console.error('Error:', error);
      const errorMsg = error?.code === 'ECONNABORTED'
        ? 'Request timeout - Backend may not be running'
        : error?.code === 'ECONNREFUSED'
        ? 'Backend server not reachable on port 5000'
        : 'Failed to load hot questions';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const fetchTopAnswered = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get('/stackoverflow/top-answered?limit=20', {
        timeout: 8000
      });
      setTopAnswered(response.data.data || []);
      toast.success('Top answered questions loaded!');
    } catch (error: any) {
      console.error('Error:', error);
      const errorMsg = error?.code === 'ECONNABORTED'
        ? 'Request timeout - Backend may not be running'
        : error?.code === 'ECONNREFUSED'
        ? 'Backend server not reachable on port 5000'
        : 'Failed to load top answered questions';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const fetchPopularTags = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get('/stackoverflow/popular-tags?limit=20', {
        timeout: 8000
      });
      setPopularTags(response.data.data || []);
      toast.success('Popular tags loaded!');
    } catch (error: any) {
      console.error('Error:', error);
      const errorMsg = error?.code === 'ECONNABORTED'
        ? 'Request timeout - Backend may not be running'
        : error?.code === 'ECONNREFUSED'
        ? 'Backend server not reachable on port 5000'
        : 'Failed to load popular tags';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      toast.warning('Please enter a search query');
      return;
    }

    setLoading(true);
    try {
      const response = await axiosInstance.get(`/stackoverflow/search?q=${searchQuery}&limit=20`, {
        timeout: 8000
      });
      setSearchResults(response.data.data || []);
      setActiveTab('search');
      toast.success(`Found ${response.data.data?.length || 0} results!`);
    } catch (error: any) {
      console.error('Error:', error);
      const errorMsg = error?.code === 'ECONNABORTED'
        ? 'Request timeout - Backend may not be running'
        : error?.code === 'ECONNREFUSED'
        ? 'Backend server not reachable on port 5000'
        : 'Search failed';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const QuestionCard = ({ question }: { question: any }) => (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
      <a 
        href={question.link} 
        target="_blank" 
        rel="noopener noreferrer"
        className="text-blue-600 dark:text-blue-400 hover:underline font-semibold mb-2 line-clamp-2 flex items-start gap-2 group"
      >
        {question.title}
        <ExternalLink className="w-4 h-4 flex-shrink-0 group-hover:translate-x-1 transition-transform" />
      </a>
      <div className="flex flex-wrap gap-2 mb-3">
        {question.tags?.map((tag: string) => (
          <span key={tag} className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 text-xs px-2 py-1 rounded">
            {tag}
          </span>
        ))}
      </div>
      <div className="flex gap-4 text-sm text-gray-600 dark:text-gray-400">
        <span className="flex items-center gap-1">
          <TrendingUp className="w-4 h-4" />
          {question.score || 0} score
        </span>
        <span className="flex items-center gap-1">
          💬 {question.answers || 0} answers
        </span>
        <span className="flex items-center gap-1">
          👁️ {question.views || 0} views
        </span>
      </div>
    </div>
  );

  const TabButton = ({ tab, label, icon: Icon }: { tab: string; label: string; icon: any }) => (
    <button
      onClick={() => {
        setActiveTab(tab);
        if (tab === 'trending' && trendingQuestions.length === 0) fetchTrendingQuestions();
        if (tab === 'hot' && hotQuestions.length === 0) fetchHotQuestions();
        if (tab === 'top' && topAnswered.length === 0) fetchTopAnswered();
        if (tab === 'tags' && popularTags.length === 0) fetchPopularTags();
      }}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
        activeTab === tab
          ? 'bg-blue-600 text-white'
          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
      }`}
    >
      <Icon className="w-5 h-5" />
      {label}
    </button>
  );

  return (
    <Mainlayout>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              StackOverflow Integration
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Access real-time questions, tags, and insights from StackOverflow
            </p>
          </div>

          {/* API Status */}
          {apiStatus && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4 mb-6 border border-blue-200 dark:border-blue-800">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-gray-600 dark:text-gray-400">Total Questions</p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {apiStatus.total_questions?.toLocaleString() || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400">Unanswered</p>
                  <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                    {apiStatus.total_unanswered?.toLocaleString() || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400">Total Users</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {apiStatus.total_users?.toLocaleString() || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400">API Status</p>
                  <p className={`text-2xl font-bold ${apiStatus.isConfigured ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {apiStatus.isConfigured ? '✓ Connected' : '✗ Offline'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Search */}
          <form onSubmit={handleSearch} className="mb-8">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Search StackOverflow questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center gap-2 disabled:opacity-50"
              >
                <Search className="w-5 h-5" />
                Search
              </button>
            </div>
          </form>

          {/* Tabs */}
          <div className="flex flex-wrap gap-3 mb-8">
            <TabButton tab="trending" label="Trending" icon={TrendingUp} />
            <TabButton tab="hot" label="Hot" icon={Flame} />
            <TabButton tab="top" label="Top Answered" icon={ExternalLink} />
            <TabButton tab="tags" label="Popular Tags" icon={Tag} />
          </div>

          {/* Content */}
          <div className="space-y-4">
            {loading && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin">
                  <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" />
                </div>
                <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
              </div>
            )}

            {/* Trending Questions */}
            {activeTab === 'trending' && !loading && (
              <div className="grid gap-4">
                {trendingQuestions.length > 0 ? (
                  trendingQuestions.map(q => (
                    <QuestionCard key={q.id} question={q} />
                  ))
                ) : (
                  <p className="text-center text-gray-600 dark:text-gray-400">No data loaded. Click Trending to fetch.</p>
                )}
              </div>
            )}

            {/* Hot Questions */}
            {activeTab === 'hot' && !loading && (
              <div className="grid gap-4">
                {hotQuestions.length > 0 ? (
                  hotQuestions.map(q => (
                    <QuestionCard key={q.id} question={q} />
                  ))
                ) : (
                  <p className="text-center text-gray-600 dark:text-gray-400">No data loaded. Click Hot to fetch.</p>
                )}
              </div>
            )}

            {/* Top Answered Questions */}
            {activeTab === 'top' && !loading && (
              <div className="grid gap-4">
                {topAnswered.length > 0 ? (
                  topAnswered.map(q => (
                    <QuestionCard key={q.id} question={q} />
                  ))
                ) : (
                  <p className="text-center text-gray-600 dark:text-gray-400">No data loaded. Click Top Answered to fetch.</p>
                )}
              </div>
            )}

            {/* Popular Tags */}
            {activeTab === 'tags' && !loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {popularTags.length > 0 ? (
                  popularTags.map(tag => (
                    <div
                      key={tag.name}
                      className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                          {tag.name}
                        </span>
                        <span className="text-sm bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full text-gray-700 dark:text-gray-300">
                          {tag.count?.toLocaleString()} questions
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-600 dark:text-gray-400">No data loaded. Click Popular Tags to fetch.</p>
                )}
              </div>
            )}

            {/* Search Results */}
            {activeTab === 'search' && !loading && (
              <div className="grid gap-4">
                {searchResults.length > 0 ? (
                  searchResults.map(q => (
                    <QuestionCard key={q.id} question={q} />
                  ))
                ) : (
                  <p className="text-center text-gray-600 dark:text-gray-400">No results found for "{searchQuery}"</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Mainlayout>
  );
}
