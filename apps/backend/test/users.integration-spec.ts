import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { cleanDatabase, getTestDataSource } from './setup-integration';

describe('Users Integration Tests', () => {
  let app: INestApplication;

  beforeAll(async () => {
    await getTestDataSource();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/users (POST)', () => {
    it('should create a new user', () => {
      return request(app.getHttpServer())
        .post('/api/users')
        .send({
          email: 'test@example.com',
          name: 'Test User',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.email).toBe('test@example.com');
          expect(res.body.name).toBe('Test User');
        });
    });

    it('should fail with invalid email', () => {
      return request(app.getHttpServer())
        .post('/api/users')
        .send({
          email: 'invalid-email',
          name: 'Test User',
        })
        .expect(400);
    });
  });

  describe('/api/users (GET)', () => {
    it('should return all users', async () => {
      await request(app.getHttpServer()).post('/api/users').send({
        email: 'user1@example.com',
        name: 'User 1',
      });

      await request(app.getHttpServer()).post('/api/users').send({
        email: 'user2@example.com',
        name: 'User 2',
      });

      return request(app.getHttpServer())
        .get('/api/users')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveLength(2);
        });
    });
  });

  describe('/api/users/:id (GET)', () => {
    it('should return a user by id', async () => {
      const createRes = await request(app.getHttpServer()).post('/api/users').send({
        email: 'test@example.com',
        name: 'Test User',
      });

      const userId = createRes.body.id;

      return request(app.getHttpServer())
        .get(`/api/users/${userId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(userId);
          expect(res.body.email).toBe('test@example.com');
        });
    });

    it('should return 404 for non-existent user', () => {
      return request(app.getHttpServer())
        .get('/api/users/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });
});
