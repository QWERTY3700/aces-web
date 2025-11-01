import { DataSource } from 'typeorm';
import { newDb } from 'pg-mem';
import { User } from '../src/users/user.entity';

let testDataSource: DataSource;

const buildPostgresDataSource = async (): Promise<DataSource> => {
  const dataSource = new DataSource({
    type: 'postgres',
    url:
      process.env.TEST_DATABASE_URL ||
      'postgresql://aces_user:aces_password@localhost:5432/aces_test_db',
    entities: [User],
    synchronize: true,
    logging: false,
    dropSchema: true,
  });

  await dataSource.initialize();
  return dataSource;
};

const buildInMemoryDataSource = async (): Promise<DataSource> => {
  const db = newDb({ autoCreateForeignKeyIndices: true });
  db.public.registerFunction({ name: 'current_database', returns: 'text', implementation: () => 'pg-mem' });

  const dataSource = db.adapters.createTypeormDataSource({
    type: 'postgres',
    entities: [User],
    synchronize: true,
    logging: false,
  });

  await dataSource.initialize();
  return dataSource;
};

export const getTestDataSource = async (): Promise<DataSource> => {
  if (!testDataSource) {
    testDataSource = await (process.env.TEST_DATABASE_URL
      ? buildPostgresDataSource()
      : buildInMemoryDataSource());
  }

  return testDataSource;
};

export const cleanDatabase = async (): Promise<void> => {
  const dataSource = await getTestDataSource();
  const entities = dataSource.entityMetadatas;

  for (const entity of entities) {
    const repository = dataSource.getRepository(entity.name);
    await repository.clear();
  }
};

afterAll(async () => {
  if (testDataSource?.isInitialized) {
    await testDataSource.destroy();
  }
});
