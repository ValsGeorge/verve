import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Registered as jest's setupFilesAfterEnv: every test FILE gets its own
// in-memory mongod, connected once and wiped between tests, no mocking of
// mongoose internals required.
let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  await Promise.all(Object.values(collections).map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
});
