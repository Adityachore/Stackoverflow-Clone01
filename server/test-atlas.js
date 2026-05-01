import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';

const url = process.env.MONGODB_URL || process.env.MONGODB_URI;

if (!url) {
  console.error('❌ No MongoDB URL found in .env');
  process.exit(1);
}

console.log('🔗 Connecting to:', url.replace(/:([^:@]{1,})@/, ':****@'));

(async () => {
  try {
    await mongoose.connect(url, { serverSelectionTimeoutMS: 8000 });
    console.log('✅ Connected to MongoDB Atlas successfully!\n');

    const db = mongoose.connection.db;

    // --- READ TEST ---
    console.log('📖 READ TEST: Listing collections...');
    const collections = await db.listCollections().toArray();
    if (collections.length === 0) {
      console.log('   ⚠️  No collections yet (empty database).');
    } else {
      collections.forEach(c => console.log('   -', c.name));
    }

    // --- WRITE TEST ---
    console.log('\n✏️  WRITE TEST: Inserting a test document...');
    const testCol = db.collection('_atlas_connection_test');
    const insertResult = await testCol.insertOne({
      test: true,
      message: 'Atlas read/write test',
      createdAt: new Date()
    });
    console.log('   ✅ Insert OK — _id:', insertResult.insertedId);

    // --- UPDATE TEST ---
    console.log('\n🔄 UPDATE TEST: Updating the test document...');
    const updateResult = await testCol.updateOne(
      { _id: insertResult.insertedId },
      { $set: { updated: true, updatedAt: new Date() } }
    );
    console.log('   ✅ Update OK — modifiedCount:', updateResult.modifiedCount);

    // --- DELETE TEST ---
    console.log('\n🗑️  DELETE TEST: Removing the test document...');
    const deleteResult = await testCol.deleteOne({ _id: insertResult.insertedId });
    console.log('   ✅ Delete OK — deletedCount:', deleteResult.deletedCount);

    console.log('\n🎉 All tests passed! Atlas cloud read/write is working perfectly.\n');
  } catch (err) {
    console.error('\n❌ Connection or operation failed:');
    console.error('   Error:', err.message);
    console.error('\n💡 Common fixes:');
    console.error('   1. Check Atlas username/password in .env');
    console.error('   2. Whitelist your IP in Atlas → Network Access → Add IP Address → Allow from Anywhere (0.0.0.0/0)');
    console.error('   3. Make sure the cluster is not paused in Atlas dashboard');
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB Atlas.');
    process.exit(0);
  }
})();
