import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';

const url = process.env.MONGODB_URL || process.env.MONGODB_URI;

if (!url) {
  console.error('❌ No MongoDB URL found in .env');
  process.exit(1);
}

console.log('🔗 Connecting to Atlas Cloud database...');

(async () => {
  try {
    await mongoose.connect(url, { serverSelectionTimeoutMS: 8000 });
    console.log('✅ Connected to Atlas Cloud!\n');

    const db = mongoose.connection.db;
    
    // Get all collections
    const collections = await db.listCollections().toArray();
    
    if (collections.length === 0) {
      console.log('⚠️ The database is currently empty (0 collections).');
      console.log('Sign up a new user in your frontend to see data appear here!');
    } else {
      console.log('📊 Current Data in Atlas Cloud:\n');
      
      let totalDocuments = 0;
      
      for (const collection of collections) {
        // Skip system collections
        if (collection.name.startsWith('system.')) continue;
        
        const count = await db.collection(collection.name).countDocuments();
        totalDocuments += count;
        
        console.log(`- ${collection.name}: ${count} documents`);
      }
      
      console.log(`\n📈 Total documents across all collections: ${totalDocuments}`);
      
      if (totalDocuments > 0) {
        console.log('\n✅ Confirmed! Your application is actively exchanging data with MongoDB Atlas Cloud.');
      } else {
        console.log('\n⏳ Database exists but is empty. Try creating an account in your app to test the exchange.');
      }
    }

  } catch (err) {
    console.error('\n❌ Connection failed:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
})();
