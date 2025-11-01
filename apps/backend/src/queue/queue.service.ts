import { Inject, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Queue } from 'bullmq';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
  private emailQueue!: Queue;
  private indexQueue!: Queue;

  constructor(@Inject(ConfigService) private readonly configService: ConfigService) {}

  onModuleInit() {
    const redisConfig = {
      host: this.configService.get<string>('REDIS_HOST', 'redis'),
      port: parseInt(this.configService.get<string>('REDIS_PORT', '6379'), 10),
      password: this.configService.get<string>('REDIS_PASSWORD'),
    };

    this.emailQueue = new Queue('email', { connection: redisConfig });
    this.indexQueue = new Queue('index', { connection: redisConfig });
  }

  async onModuleDestroy() {
    await Promise.all([
      this.emailQueue?.close(),
      this.indexQueue?.close(),
    ]);
  }

  async addEmailJob(data: any) {
    return this.emailQueue.add('send-email', data, { removeOnComplete: true, removeOnFail: true });
  }

  async addIndexJob(data: any) {
    return this.indexQueue.add('index-data', data, { removeOnComplete: true, removeOnFail: true });
  }
}
