import 'reflect-metadata';
import { AppDataSource } from '../database/data-source';
import { User } from '../users/user.entity';

async function seed() {
  try {
    console.log('🌱 Starting database seeding...');
    
    await AppDataSource.initialize();
    console.log('✅ Database connection established');

    const userRepository = AppDataSource.getRepository(User);

    const existingUsers = await userRepository.count();
    if (existingUsers > 0) {
      console.log(`ℹ️  Database already has ${existingUsers} users. Skipping seed.`);
      await AppDataSource.destroy();
      return;
    }

    console.log('Creating seed users...');
    
    const users = [
      {
        email: 'admin@aces.local',
        name: 'Admin User',
        isActive: true,
      },
      {
        email: 'john.doe@example.com',
        name: 'John Doe',
        isActive: true,
      },
      {
        email: 'jane.smith@example.com',
        name: 'Jane Smith',
        isActive: true,
      },
    ];

    for (const userData of users) {
      const user = userRepository.create(userData);
      await userRepository.save(user);
      console.log(`✅ Created user: ${user.email}`);
    }

    console.log('🎉 Seeding completed successfully!');
    await AppDataSource.destroy();
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
