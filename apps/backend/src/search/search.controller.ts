import { Controller, Post } from '@nestjs/common';
import { SearchService } from './search.service';
import { UsersService } from '../users/users.service';

@Controller('search')
export class SearchController {
  constructor(
    private readonly searchService: SearchService,
    private readonly usersService: UsersService,
  ) {}

  @Post('reindex')
  async reindex() {
    const users = await this.usersService.findAll();
    await this.searchService.addDocuments('users', users);
    return {
      success: true,
      indexed: users.length,
    };
  }
}
