import * as dotenv from 'dotenv';
import { Worker } from 'bullmq';

dotenv.config();

const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
};

const emailWorker = new Worker(
  'email',
  async (job) => {
    console.log(`Processing email job ${job.id}`);
    console.log('Job data:', job.data);
    return { processed: true };
  },
  { connection: redisConfig }
);

const indexWorker = new Worker(
  'index',
  async (job) => {
    console.log(`Processing index job ${job.id}`);
    console.log('Job data:', job.data);
    return { processed: true };
  },
  { connection: redisConfig }
);

emailWorker.on('completed', (job) => {
  console.log(`Email job ${job.id} completed`);
});

emailWorker.on('failed', (job, err) => {
  console.error(`Email job ${job?.id} failed:`, err);
});

indexWorker.on('completed', (job) => {
  console.log(`Index job ${job.id} completed`);
});

indexWorker.on('failed', (job, err) => {
  console.error(`Index job ${job?.id} failed:`, err);
});

console.log('🚀 ACES Worker started successfully');
console.log('Listening for jobs on email and index queues...');
