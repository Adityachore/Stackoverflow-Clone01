import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

// StackOverflow API Configuration
const STACKOVERFLOW_API_KEY = process.env.STACKOVERFLOW_CLONE_API || '';
const STACKOVERFLOW_BASE_URL = 'https://api.stackexchange.com/2.3';

// Axios instance for StackOverflow API
const stackOverflowAPI = axios.create({
  baseURL: STACKOVERFLOW_BASE_URL,
  params: {
    site: 'stackoverflow',
    key: STACKOVERFLOW_API_KEY,
  },
});

/**
 * Fetch trending questions from StackOverflow
 * @param {number} limit - Number of questions to fetch (default: 30)
 * @returns {Promise<Array>} Array of trending questions
 */
export const fetchTrendingQuestions = async (limit = 30) => {
  try {
    const response = await stackOverflowAPI.get('/questions', {
      params: {
        order: 'desc',
        sort: 'activity',
        pagesize: limit,
      }
    });
    
    return response.data.items.map(q => ({
      id: q.question_id,
      title: q.title,
      views: q.view_count,
      answers: q.answer_count,
      score: q.score,
      tags: q.tags,
      link: q.link,
      created: new Date(q.creation_date * 1000)
    }));
  } catch (error) {
    console.error('Error fetching trending questions from StackOverflow:', error.message);
    return [];
  }
};

/**
 * Fetch hot questions from StackOverflow
 * @returns {Promise<Array>} Array of hot questions
 */
export const fetchHotQuestions = async () => {
  try {
    const response = await stackOverflowAPI.get('/questions/featured', {
      params: {
        pagesize: 10,
        order: 'desc',
        sort: 'activity'
      }
    });
    
    return response.data.items.map(q => ({
      id: q.question_id,
      title: q.title,
      answers: q.answer_count,
      score: q.score,
      tags: q.tags,
      link: q.link,
      activity: new Date(q.last_activity_date * 1000)
    }));
  } catch (error) {
    console.error('Error fetching hot questions:', error.message);
    return [];
  }
};

/**
 * Search questions by tags
 * @param {Array} tags - Array of tags to search for
 * @param {number} limit - Number of results (default: 30)
 * @returns {Promise<Array>} Array of questions with specified tags
 */
export const searchQuestionsByTags = async (tags = [], limit = 30) => {
  try {
    if (!tags || tags.length === 0) {
      return [];
    }

    const response = await stackOverflowAPI.get('/questions', {
      params: {
        tagged: tags.join(';'),
        pagesize: limit,
        order: 'desc',
        sort: 'recent',
        filter: '!9_bDE(fI5'
      }
    });

    return response.data.items.map(q => ({
      id: q.question_id,
      title: q.title,
      views: q.view_count,
      answers: q.answer_count,
      score: q.score,
      tags: q.tags,
      link: q.link,
      author: q.owner?.display_name || 'Anonymous',
      created: new Date(q.creation_date * 1000)
    }));
  } catch (error) {
    console.error('Error searching questions by tags:', error.message);
    return [];
  }
};

/**
 * Fetch popular tags from StackOverflow
 * @param {number} limit - Number of tags to fetch (default: 50)
 * @returns {Promise<Array>} Array of popular tags
 */
export const fetchPopularTags = async (limit = 50) => {
  try {
    const response = await stackOverflowAPI.get('/tags', {
      params: {
        pagesize: limit,
        order: 'desc',
        sort: 'popular'
      }
    });

    return response.data.items.map(tag => ({
      name: tag.name,
      count: tag.count,
      hasExcerpt: tag.has_synonyms
    }));
  } catch (error) {
    console.error('Error fetching popular tags:', error.message);
    return [];
  }
};

/**
 * Fetch top answered questions
 * @param {number} limit - Number of questions to fetch (default: 30)
 * @returns {Promise<Array>} Array of top answered questions
 */
export const fetchTopAnsweredQuestions = async (limit = 30) => {
  try {
    const response = await stackOverflowAPI.get('/questions', {
      params: {
        order: 'desc',
        sort: 'activity',
        pagesize: limit,
        filter: '!9_bDE(fI5'
      }
    });

    return response.data.items.map(q => ({
      id: q.question_id,
      title: q.title,
      answers: q.answer_count,
      score: q.score,
      tags: q.tags,
      views: q.view_count,
      link: q.link,
      lastActivity: new Date(q.last_activity_date * 1000)
    }));
  } catch (error) {
    console.error('Error fetching top answered questions:', error.message);
    return [];
  }
};

/**
 * Search questions by keyword
 * @param {string} keyword - Search keyword
 * @param {number} limit - Number of results (default: 30)
 * @returns {Promise<Array>} Array of matching questions
 */
export const searchQuestions = async (keyword = '', limit = 30) => {
  try {
    if (!keyword || keyword.trim().length === 0) {
      return [];
    }

    const response = await stackOverflowAPI.get('/search/advanced', {
      params: {
        q: keyword,
        pagesize: limit,
        order: 'desc',
        sort: 'relevance',
        filter: '!9_bDE(fI5'
      }
    });

    return response.data.items.map(q => ({
      id: q.question_id,
      title: q.title,
      answers: q.answer_count,
      score: q.score,
      tags: q.tags,
      views: q.view_count,
      link: q.link,
      author: q.owner?.display_name || 'Anonymous',
      created: new Date(q.creation_date * 1000)
    }));
  } catch (error) {
    console.error('Error searching questions:', error.message);
    return [];
  }
};

/**
 * Fetch user information from StackOverflow
 * @param {number} userId - StackOverflow user ID
 * @returns {Promise<Object>} User information
 */
export const fetchUserInfo = async (userId) => {
  try {
    const response = await stackOverflowAPI.get(`/users/${userId}`);
    
    const user = response.data.items[0];
    return {
      id: user.user_id,
      name: user.display_name,
      reputation: user.reputation,
      badge_counts: user.badge_counts,
      link: user.link,
      profile_image: user.profile_image,
      location: user.location || 'Not specified',
      website: user.website_url || null,
      creation_date: new Date(user.creation_date * 1000)
    };
  } catch (error) {
    console.error('Error fetching user info:', error.message);
    return null;
  }
};

/**
 * Fetch questions by specific user
 * @param {number} userId - StackOverflow user ID
 * @param {number} limit - Number of questions (default: 30)
 * @returns {Promise<Array>} User's questions
 */
export const fetchUserQuestions = async (userId, limit = 30) => {
  try {
    const response = await stackOverflowAPI.get(`/users/${userId}/questions`, {
      params: {
        pagesize: limit,
        order: 'desc',
        sort: 'newest',
        filter: '!9_bDE(fI5'
      }
    });

    return response.data.items.map(q => ({
      id: q.question_id,
      title: q.title,
      answers: q.answer_count,
      score: q.score,
      tags: q.tags,
      views: q.view_count,
      link: q.link,
      created: new Date(q.creation_date * 1000)
    }));
  } catch (error) {
    console.error('Error fetching user questions:', error.message);
    return [];
  }
};

/**
 * Get StackOverflow API status
 * @returns {Promise<Object>} API quota and status information
 */
export const getAPIStatus = async () => {
  try {
    const response = await stackOverflowAPI.get('/info');
    
    return {
      total_questions: response.data.items[0].total_questions,
      total_unanswered: response.data.items[0].total_unanswered,
      total_users: response.data.items[0].total_users,
      quota_remaining: response.data.quota_remaining,
      quota_max: response.data.quota_max,
      isConfigured: !!STACKOVERFLOW_API_KEY
    };
  } catch (error) {
    console.error('Error getting API status:', error.message);
    return {
      isConfigured: !!STACKOVERFLOW_API_KEY,
      error: 'Unable to fetch status'
    };
  }
};

export default {
  fetchTrendingQuestions,
  fetchHotQuestions,
  searchQuestionsByTags,
  fetchPopularTags,
  fetchTopAnsweredQuestions,
  searchQuestions,
  fetchUserInfo,
  fetchUserQuestions,
  getAPIStatus
};
