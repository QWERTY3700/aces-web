# Database Migrations Guide

This guide covers database migrations using TypeORM for the ACES platform.

## Overview

TypeORM migrations allow you to version control your database schema changes. Migrations are TypeScript files that contain `up` and `down` methods to apply and revert changes.

## Setup

### TypeORM Data Source Configuration

Create a data source configuration file for TypeORM CLI:

```typescript
// apps/backend/src/database/data-source.ts
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
});
```

## Creating Migrations

### Automatic Migration Generation

TypeORM can automatically generate migrations by comparing your entities with the database:

```bash
cd apps/backend

# Generate migration from entity changes
npm run migration:generate -- -n CreateUsersTable
```

This creates a migration file in `src/migrations/` with a timestamp prefix:
```
src/migrations/1234567890-CreateUsersTable.ts
```

### Manual Migration Creation

For complex changes, create a migration manually:

```bash
npm run typeorm -- migration:create -n AddUserRoles
```

Edit the generated file:

```typescript
// src/migrations/1234567890-AddUserRoles.ts
import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddUserRoles1234567890 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'users',
      new TableColumn({
        name: 'role',
        type: 'varchar',
        default: "'user'",
      })
    );

    await queryRunner.query(`
      CREATE INDEX idx_users_role ON users(role);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX idx_users_role;`);
    await queryRunner.dropColumn('users', 'role');
  }
}
```

## Running Migrations

### Development

```bash
cd apps/backend

# Run all pending migrations
npm run migration:run

# Revert the last migration
npm run migration:revert

# Show migration status
npm run typeorm -- migration:show
```

### Production

#### Using Docker

```bash
# Run migrations in backend container
docker exec -it aces-backend npm run migration:run
```

#### During Deployment

Add a migration step to your deployment process:

**Render/Railway:**

1. Add a build command:
```yaml
build: npm run build && npm run migration:run
```

2. Or create a separate migration job:
```yaml
# render.yaml
services:
  - type: web
    name: backend
    buildCommand: npm run build
    startCommand: npm run start:prod
    
jobs:
  - type: cron
    name: migrations
    schedule: '@daily'
    command: npm run migration:run
```

**GitHub Actions:**

```yaml
- name: Run migrations
  run: |
    cd apps/backend
    npm run migration:run
  env:
    DATABASE_URL: ${{ secrets.DATABASE_URL }}
```

## Migration Best Practices

### 1. Always Test Migrations

Test both `up` and `down` methods:

```bash
# Run migration
npm run migration:run

# Test rollback
npm run migration:revert

# Run again
npm run migration:run
```

### 2. Use Transactions

TypeORM wraps migrations in transactions by default. For explicit control:

```typescript
export class ExampleMigration implements MigrationInterface {
  transaction = true; // default

  public async up(queryRunner: QueryRunner): Promise<void> {
    // All queries run in a transaction
  }
}
```

### 3. Handle Data Migration

When changing schema with existing data:

```typescript
export class MigrateUserData implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Add new column
    await queryRunner.addColumn('users', new TableColumn({
      name: 'full_name',
      type: 'varchar',
      isNullable: true,
    }));

    // 2. Migrate data
    await queryRunner.query(`
      UPDATE users 
      SET full_name = CONCAT(first_name, ' ', last_name)
      WHERE full_name IS NULL;
    `);

    // 3. Make non-nullable (after data migration)
    await queryRunner.changeColumn('users', 'full_name', new TableColumn({
      name: 'full_name',
      type: 'varchar',
      isNullable: false,
    }));

    // 4. Drop old columns
    await queryRunner.dropColumn('users', 'first_name');
    await queryRunner.dropColumn('users', 'last_name');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Reverse the changes
  }
}
```

### 4. Never Modify Existing Migrations

Once a migration is run in production, never modify it. Create a new migration instead.

### 5. Use Descriptive Names

```bash
# Good
npm run migration:generate -- -n AddUserEmailVerification
npm run migration:generate -- -n CreateOrdersTable
npm run migration:generate -- -n AddIndexToUserEmail

# Bad
npm run migration:generate -- -n Update
npm run migration:generate -- -n Fix
```

## Common Migration Patterns

### Adding a Table

```typescript
import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateOrdersTable implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'orders',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'user_id',
            type: 'uuid',
          },
          {
            name: 'total',
            type: 'decimal',
            precision: 10,
            scale: 2,
          },
          {
            name: 'status',
            type: 'varchar',
            default: "'pending'",
          },
          {
            name: 'created_at',
            type: 'timestamptz',
            default: 'now()',
          },
        ],
        foreignKeys: [
          {
            columnNames: ['user_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
        ],
        indices: [
          {
            columnNames: ['user_id'],
          },
          {
            columnNames: ['status'],
          },
        ],
      }),
      true
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('orders');
  }
}
```

### Adding an Index

```typescript
export class AddEmailIndex implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE INDEX idx_users_email ON users(email);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX idx_users_email;`);
  }
}
```

### Adding a Foreign Key

```typescript
export class AddOrderUserFK implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createForeignKey('orders', new TableForeignKey({
      columnNames: ['user_id'],
      referencedColumnNames: ['id'],
      referencedTableName: 'users',
      onDelete: 'CASCADE',
    }));
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('orders');
    const foreignKey = table.foreignKeys.find(
      fk => fk.columnNames.indexOf('user_id') !== -1
    );
    await queryRunner.dropForeignKey('orders', foreignKey);
  }
}
```

## Seeding Data

Create a seed script for initial data:

```typescript
// apps/backend/src/seeds/seed.ts
import { AppDataSource } from '../database/data-source';
import { User } from '../users/user.entity';

async function seed() {
  await AppDataSource.initialize();

  const userRepository = AppDataSource.getRepository(User);

  // Create admin user
  const admin = userRepository.create({
    email: 'admin@aces.local',
    name: 'Admin User',
    isActive: true,
  });

  await userRepository.save(admin);

  console.log('Seeding completed!');
  await AppDataSource.destroy();
}

seed().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
```

Run seed:

```bash
cd apps/backend
npm run seed
```

## Troubleshooting

### Migration Already Exists

```bash
# Check migration status
npm run typeorm -- migration:show

# If needed, manually mark as run
npm run typeorm -- query "INSERT INTO migrations VALUES ('MigrationName1234567890', 1234567890)"
```

### Failed Migration

```bash
# Revert failed migration
npm run migration:revert

# Fix the migration file
# Run again
npm run migration:run
```

### Database Out of Sync

```bash
# Generate migration to sync
npm run migration:generate -- -n SyncDatabase

# Review generated migration
# Run if correct
npm run migration:run
```

## Production Checklist

- [ ] Test migration on development database
- [ ] Test rollback procedure
- [ ] Backup production database before running
- [ ] Run migrations during low-traffic period
- [ ] Monitor application logs after deployment
- [ ] Have rollback plan ready
- [ ] Document any manual steps required

## Rollback Procedure

```bash
# Immediate rollback after deployment
npm run migration:revert

# Revert multiple migrations
npm run migration:revert
npm run migration:revert

# Deploy previous application version
```

## Resources

- [TypeORM Migrations Documentation](https://typeorm.io/migrations)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Database Migration Best Practices](https://www.prisma.io/dataguide/types/relational/migration-strategies)
