import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueueService } from '../queue/queue.service';
import { SearchService } from '../search/search.service';

@Injectable()
export class UsersService {
  private readonly indexName = 'users';

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly queueService: QueueService,
    private readonly searchService: SearchService,
  ) {}

  async findAll(): Promise<User[]> {
    return this.userRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.userRepository.create(createUserDto);
    const saved = await this.userRepository.save(user);
    await this.queueService.addEmailJob({
      type: 'welcome-email',
      recipient: saved.email,
      payload: { name: saved.name },
    });
    await this.queueService.addIndexJob({
      index: this.indexName,
      entityId: saved.id,
      data: saved,
    });
    await this.searchService.addDocuments(this.indexName, [saved]);
    return saved;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    const updated = await this.userRepository.save({ ...user, ...updateUserDto });
    await this.queueService.addIndexJob({
      index: this.indexName,
      entityId: updated.id,
      data: updated,
    });
    await this.searchService.addDocuments(this.indexName, [updated]);
    return updated;
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
    await this.queueService.addIndexJob({
      index: this.indexName,
      entityId: user.id,
      action: 'delete',
    });
    await this.searchService.deleteDocuments(this.indexName, [user.id]);
  }
}
