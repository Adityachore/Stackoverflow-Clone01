import express from 'express';
import {
  fetchTrendingQuestions,
  fetchHotQuestions,
  searchQuestionsByTags,
  fetchPopularTags,
  fetchTopAnsweredQuestions,
  searchQuestions,
  fetchUserInfo,
  fetchUserQuestions,
  getAPIStatus
} from '../services/stackoverflow.js';

const router = express.Router();

/**
 * GET /stackoverflow/trending
 * Fetch trending questions from StackOverflow
 */
router.get('/trending', async (req, res) => {
  try {
    const limit = req.query.limit || 30;
    const questions = await fetchTrendingQuestions(limit);
    res.status(200).json({
      success: true,
      data: questions,
      count: questions.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching trending questions',
      error: error.message
    });
  }
});

/**
 * GET /stackoverflow/hot
 * Fetch hot/featured questions from StackOverflow
 */
router.get('/hot', async (req, res) => {
  try {
    const questions = await fetchHotQuestions();
    res.status(200).json({
      success: true,
      data: questions,
      count: questions.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching hot questions',
      error: error.message
    });
  }
});

/**
 * GET /stackoverflow/search
 * Search questions by keyword
 */
router.get('/search', async (req, res) => {
  try {
    const { q, limit } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query (q) is required'
      });
    }

    const questions = await searchQuestions(q, limit || 30);
    res.status(200).json({
      success: true,
      query: q,
      data: questions,
      count: questions.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching questions',
      error: error.message
    });
  }
});

/**
 * GET /stackoverflow/tags/:tags
 * Search questions by tags
 */
router.get('/tags/:tags', async (req, res) => {
  try {
    const { tags } = req.params;
    const { limit } = req.query;
    
    if (!tags) {
      return res.status(400).json({
        success: false,
        message: 'Tags parameter is required'
      });
    }

    const tagArray = tags.split(';').filter(t => t.length > 0);
    const questions = await searchQuestionsByTags(tagArray, limit || 30);
    
    res.status(200).json({
      success: true,
      tags: tagArray,
      data: questions,
      count: questions.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching by tags',
      error: error.message
    });
  }
});

/**
 * GET /stackoverflow/popular-tags
 * Fetch popular tags from StackOverflow
 */
router.get('/popular-tags', async (req, res) => {
  try {
    const limit = req.query.limit || 50;
    const tags = await fetchPopularTags(limit);
    
    res.status(200).json({
      success: true,
      data: tags,
      count: tags.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching popular tags',
      error: error.message
    });
  }
});

/**
 * GET /stackoverflow/top-answered
 * Fetch top answered questions from StackOverflow
 */
router.get('/top-answered', async (req, res) => {
  try {
    const limit = req.query.limit || 30;
    const questions = await fetchTopAnsweredQuestions(limit);
    
    res.status(200).json({
      success: true,
      data: questions,
      count: questions.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching top answered questions',
      error: error.message
    });
  }
});

/**
 * GET /stackoverflow/user/:userId
 * Fetch user information from StackOverflow
 */
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const user = await fetchUserInfo(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user info',
      error: error.message
    });
  }
});

/**
 * GET /stackoverflow/user/:userId/questions
 * Fetch questions by specific StackOverflow user
 */
router.get('/user/:userId/questions', async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit } = req.query;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const questions = await fetchUserQuestions(userId, limit || 30);
    
    res.status(200).json({
      success: true,
      userId,
      data: questions,
      count: questions.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user questions',
      error: error.message
    });
  }
});

/**
 * GET /stackoverflow/status
 * Get StackOverflow API status and configuration
 */
router.get('/status', async (req, res) => {
  try {
    const status = await getAPIStatus();
    
    res.status(200).json({
      success: true,
      data: status
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error getting API status',
      error: error.message
    });
  }
});

/**
 * GET /stackoverflow/autocomplete-tags
 * Autocomplete tags based on query - for search suggestions
 */
router.get('/autocomplete-tags', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.length < 1) {
      return res.status(400).json({
        success: false,
        message: 'Query parameter (q) is required'
      });
    }

    const allTags = await fetchPopularTags(200);
    
    // Filter tags based on query
    const matches = allTags
      .filter(tag => tag.name.toLowerCase().startsWith(q.toLowerCase()))
      .slice(0, 15) // Limit to 15 results for autocomplete
      .map(tag => ({
        name: tag.name,
        count: tag.count,
        label: `${tag.name} (${tag.count})`
      }));

    res.status(200).json({
      success: true,
      query: q,
      data: matches,
      count: matches.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching autocomplete tags',
      error: error.message
    });
  }
});

/**
 * GET /stackoverflow/enhanced-search
 * Search with fallback to StackOverflow API if local results are empty or insufficient
 */
router.get('/enhanced-search', async (req, res) => {
  try {
    const { q, limit = 30 } = req.query;
    
    if (!q || q.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Search query (q) is required'
      });
    }

    // Try to search in your own database first
    let localResults = [];
    try {
      // You would implement this with your question model
      // For now, we'll show how to fetch from SO API
      localResults = [];
    } catch (err) {
      console.log('Local search error:', err.message);
    }

    // If local results are insufficient, fetch from StackOverflow API
    if (localResults.length < 5) {
      console.log(`Local results (${localResults.length}) insufficient, fetching from SO API...`);
      const soResults = await searchQuestions(q, limit);
      
      return res.status(200).json({
        success: true,
        query: q,
        source: 'stackoverflow',
        data: soResults,
        count: soResults.length,
        message: 'Results from StackOverflow API'
      });
    }

    res.status(200).json({
      success: true,
      query: q,
      source: 'local',
      data: localResults,
      count: localResults.length,
      message: 'Results from local database'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error performing enhanced search',
      error: error.message
    });
  }
});

export default router;
