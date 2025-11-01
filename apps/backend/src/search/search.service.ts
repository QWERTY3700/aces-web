import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MeiliSearch } from 'meilisearch';

@Injectable()
export class SearchService implements OnModuleInit {
  private client: MeiliSearch;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    this.client = new MeiliSearch({
      host: this.configService.get<string>('MEILI_HOST', 'http://meilisearch:7700'),
      apiKey: this.configService.get<string>('MEILI_MASTER_KEY', 'masterKey'),
    });
  }

  private async ensureIndex(indexName: string) {
    try {
      return await this.client.getIndex(indexName);
    } catch (error) {
      return this.client.createIndex(indexName, { primaryKey: 'id' });
    }
  }

  async addDocuments(indexName: string, documents: any[]) {
    const index = await this.ensureIndex(indexName);
    return index.addDocuments(documents);
  }

  async search(indexName: string, query: string, options = {}) {
    const index = await this.ensureIndex(indexName);
    return index.search(query, options);
  }

  async deleteDocuments(indexName: string, documentIds: string[]) {
    const index = await this.ensureIndex(indexName);
    return index.deleteDocuments(documentIds);
  }
}
