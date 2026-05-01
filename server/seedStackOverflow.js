import mongoose from 'mongoose';
import dotenv from 'dotenv';
import {
  fetchTrendingQuestions,
  searchQuestionsByTags,
  fetchPopularTags
} from './services/stackoverflow.js';
import question from './models/question.js';
import tag from './models/tag.js';

dotenv.config();

/**
 * Seed database with real StackOverflow data
 * Run this script to populate your database with trending questions and popular tags
 */

const seedDatabase = async () => {
  try {
    const databaseurl = process.env.MONGODB_URL || 'mongodb://localhost:27017/stackoverflow-clone';
    
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(databaseurl, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Fetch popular tags
    console.log('\n📥 Fetching popular tags from StackOverflow...');
    const popularTags = await fetchPopularTags(100);
    
    if (popularTags.length > 0) {
      console.log(`Found ${popularTags.length} popular tags`);
      
      // Seed tags to database
      const tagData = popularTags.map(t => ({
        name: t.name,
        count: t.count,
        source: 'stackoverflow',
      }));

      await tag.insertMany(tagData, { ordered: false }).catch(err => {
        if (err.code === 11000) {
          console.log('⚠️  Some tags already exist, skipping duplicates');
        } else {
          throw err;
        }
      });
      console.log(`✅ Seeded ${tagData.length} tags`);
    }

    // Fetch trending questions
    console.log('\n📥 Fetching trending questions from StackOverflow...');
    const trendingQuestions = await fetchTrendingQuestions(50);
    
    if (trendingQuestions.length > 0) {
      console.log(`Found ${trendingQuestions.length} trending questions`);
      
      const questionData = trendingQuestions.map(q => ({
        questiontitle: q.title,
        questionbody: `[Imported from StackOverflow] View full question: ${q.link}`,
        questiontags: q.tags,
        userid: new mongoose.Types.ObjectId(), // Use default user for seeded questions
        username: 'StackOverflow',
        noofanswer: q.answers,
        upvote: [],
        downvote: [],
        views: q.views,
        askedon: q.created,
        source: 'stackoverflow',
        externalLink: q.link,
        soId: q.id
      }));

      // Insert questions
      const insertedQuestions = await question.insertMany(questionData, { ordered: false }).catch(err => {
        if (err.code === 11000) {
          console.log('⚠️  Some questions already exist, skipping duplicates');
          return [];
        } else {
          throw err;
        }
      });
      console.log(`✅ Seeded ${insertedQuestions.length || questionData.length} questions`);
    }

    console.log('\n🎉 Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
