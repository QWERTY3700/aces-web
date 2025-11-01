# ACES Platform Testing Strategy

This document outlines the comprehensive testing strategy for the ACES platform, including unit tests, integration tests, and end-to-end (E2E) tests.

## Table of Contents

- [Testing Philosophy](#testing-philosophy)
- [Test Suites Overview](#test-suites-overview)
- [Running Tests](#running-tests)
- [Backend Testing](#backend-testing)
- [Frontend Testing](#frontend-testing)
- [Worker Testing](#worker-testing)
- [E2E Testing](#e2e-testing)
- [Coverage Requirements](#coverage-requirements)
- [CI/CD Integration](#cicd-integration)
- [Test Data Management](#test-data-management)
- [Writing Tests](#writing-tests)
- [Troubleshooting](#troubleshooting)

## Testing Philosophy

The ACES platform follows a comprehensive testing pyramid approach:

- **Unit Tests** (70%): Test individual functions, components, and services in isolation
- **Integration Tests** (20%): Test how modules work together, database interactions
- **E2E Tests** (10%): Test complete user flows through the UI

### Coverage Targets

We maintain **80% code coverage** across all services:

- Branches: 80%
- Functions: 80%
- Lines: 80%
- Statements: 80%

## Test Suites Overview

### Backend (NestJS + TypeORM)
- **Unit Tests**: Service and controller tests with mocked dependencies
- **Integration Tests**: Database integration with dockerized PostgreSQL
- **Framework**: Jest with ts-jest

### Frontend (Next.js 15)
- **Unit Tests**: Component and hook tests
- **E2E Tests**: User flow testing with Playwright
- **Framework**: Vitest + React Testing Library + Playwright

### Worker
- **Unit Tests**: Job processor tests
- **Framework**: Jest with ts-jest

## Running Tests

### Run All Tests

```bash
# Run all tests across all services
pnpm test

# Run all tests with coverage
pnpm test:coverage
```

### Run Tests by Service

```bash
# Backend tests
pnpm test:backend

# Frontend tests
pnpm test:frontend

# Worker tests
pnpm test:worker

# Frontend E2E tests
pnpm test:e2e
```

### Watch Mode

```bash
# Backend watch mode
cd apps/backend
pnpm test:watch

# Frontend watch mode
cd apps/frontend
pnpm test:watch
```

## Backend Testing

### Unit Tests

Unit tests are located alongside the source files with a `.spec.ts` suffix.

**Example**: `src/users/users.service.spec.ts`

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        // Mock dependencies
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
```

### Integration Tests

Integration tests use a real PostgreSQL database (or in-memory) and are located in `test/*.integration-spec.ts`.

**Running Integration Tests**:

```bash
cd apps/backend
pnpm test:integration
```

**Setup**:
- Tests automatically create/destroy a test database
- Database is cleaned between each test
- Environment variable `TEST_DATABASE_URL` can override the default test database

**Example**:

```bash
# Using dockerized PostgreSQL
export TEST_DATABASE_URL="postgresql://aces_user:aces_password@localhost:5432/aces_test_db"
pnpm test:integration
```

### E2E Tests

E2E tests start the full NestJS application and test HTTP endpoints.

```bash
cd apps/backend
pnpm test:e2e
```

## Frontend Testing

### Component Unit Tests

Component tests use Vitest and React Testing Library.

**Location**: `components/*.test.tsx`

**Example**:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('should render button with children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });
});
```

**Run Component Tests**:

```bash
cd apps/frontend
pnpm test

# With coverage
pnpm test:cov

# Watch mode
pnpm test:watch
```

### E2E Tests

E2E tests use Playwright to test complete user flows.

**Location**: `tests/e2e/*.spec.ts`

**Configuration**: `playwright.config.ts`

**Run E2E Tests**:

```bash
cd apps/frontend

# Run all E2E tests (headless)
pnpm test:e2e

# Run with UI mode (debugging)
pnpm test:e2e:ui

# Debug a specific test
pnpm test:e2e:debug
```

**Example E2E Test**:

```typescript
import { test, expect } from '@playwright/test';

test('should display login form', async ({ page }) => {
  await page.goto('/auth');
  await expect(page.getByRole('heading', { name: /login/i })).toBeVisible();
});
```

### Test Environment Setup

E2E tests can run against:
- **Local Development**: `http://localhost:3000` (default)
- **Staging Environment**: Set `E2E_BASE_URL` environment variable

```bash
E2E_BASE_URL=https://staging.aces.com pnpm test:e2e
```

## Worker Testing

Worker tests focus on job processing logic.

```bash
cd apps/worker
pnpm test
```

## Coverage Requirements

### Viewing Coverage Reports

```bash
# Backend coverage
cd apps/backend
pnpm test:cov

# Frontend coverage
cd apps/frontend
pnpm test:cov

# View HTML report
# Backend: apps/backend/coverage/index.html
# Frontend: apps/frontend/coverage/index.html
```

### Coverage Thresholds

Tests will fail if coverage drops below 80% for:
- Branches
- Functions
- Lines
- Statements

**Excluded from Coverage**:
- Migration files
- Seed files
- Configuration files
- Type definition files (`.d.ts`)
- Test files themselves

## CI/CD Integration

### GitHub Actions Workflow

Tests run automatically on:
- Pull requests to `main` or `develop`
- Pushes to `main` or `develop`

**Workflow Steps**:
1. Install dependencies
2. Run linting
3. Run type checks
4. Run unit tests with coverage
5. Run integration tests (with dockerized services)
6. Run E2E tests

### Required Environment Variables for CI

```yaml
# PostgreSQL
TEST_DATABASE_URL: postgresql://aces_user:aces_password@localhost:5432/aces_test_db

# Redis (for integration tests)
REDIS_HOST: localhost
REDIS_PORT: 6379
REDIS_PASSWORD: redis_password

# Meilisearch (for search integration tests)
MEILI_HOST: http://localhost:7700
MEILI_MASTER_KEY: masterKey
```

### Docker Compose for CI

Start all required services for testing:

```bash
# Start test services
docker-compose -f docker-compose.test.yml up -d

# Run tests
pnpm test

# Cleanup
docker-compose -f docker-compose.test.yml down -v
```

## Test Data Management

### Backend Test Data

#### Seeding Test Data

```bash
cd apps/backend

# Run seed script
pnpm seed
```

#### Resetting Test Database

```bash
# Drop all tables and re-run migrations
cd apps/backend
pnpm migration:revert
pnpm migration:run
```

#### Integration Test Database Cleanup

Integration tests automatically:
- Create a fresh test database
- Run migrations
- Clean all tables between tests
- Destroy the database after all tests

**Manual cleanup** (if needed):

```bash
psql -U aces_user -c "DROP DATABASE IF EXISTS aces_test_db;"
psql -U aces_user -c "CREATE DATABASE aces_test_db;"
```

### Frontend E2E Test Data

E2E tests use mock service workers (MSW) for API responses.

**Mock setup**: `tests/mocks/handlers.ts`

```typescript
import { http, HttpResponse } from 'msw';

export const handlers = [
  http.post('/api/users', () => {
    return HttpResponse.json({ id: '1', email: 'test@example.com' });
  }),
];
```

## Writing Tests

### Best Practices

1. **Arrange-Act-Assert (AAA) Pattern**
   ```typescript
   it('should create a user', () => {
     // Arrange
     const userData = { email: 'test@example.com', name: 'Test' };
     
     // Act
     const result = service.create(userData);
     
     // Assert
     expect(result).toHaveProperty('id');
   });
   ```

2. **Test Naming**: Use descriptive names that explain what is being tested
   ```typescript
   // Good
   it('should throw NotFoundException when user not found', () => {});
   
   // Bad
   it('should work', () => {});
   ```

3. **Mock External Dependencies**: Always mock external services in unit tests
   ```typescript
   const mockQueueService = {
     addEmailJob: jest.fn(),
   };
   ```

4. **Clean Up**: Always clean up after tests
   ```typescript
   afterEach(() => {
     jest.clearAllMocks();
   });
   ```

5. **Isolation**: Each test should be independent and not rely on other tests

### Common Testing Patterns

#### Testing API Endpoints (Backend)

```typescript
import * as request from 'supertest';

it('should create a new user', () => {
  return request(app.getHttpServer())
    .post('/api/users')
    .send({ email: 'test@example.com', name: 'Test' })
    .expect(201)
    .expect((res) => {
      expect(res.body).toHaveProperty('id');
    });
});
```

#### Testing Forms (Frontend)

```typescript
import userEvent from '@testing-library/user-event';

it('should submit form with valid data', async () => {
  const user = userEvent.setup();
  const handleSubmit = vi.fn();
  
  render(<ContactForm onSubmit={handleSubmit} />);
  
  await user.type(screen.getByLabelText('Name'), 'John Doe');
  await user.click(screen.getByRole('button', { name: /submit/i }));
  
  expect(handleSubmit).toHaveBeenCalledWith({ name: 'John Doe' });
});
```

#### Testing Async Operations

```typescript
it('should handle async errors', async () => {
  mockService.method.mockRejectedValue(new Error('Failed'));
  
  await expect(service.performAction()).rejects.toThrow('Failed');
});
```

## Troubleshooting

### Common Issues

#### Test Database Connection Errors

**Problem**: Cannot connect to test database

**Solution**:
```bash
# Ensure PostgreSQL is running
docker-compose up postgres -d

# Verify connection
psql -U aces_user -d aces_test_db
```

#### Port Already in Use (E2E Tests)

**Problem**: Port 3000 already in use

**Solution**:
```bash
# Find and kill the process
lsof -i :3000
kill -9 <PID>

# Or use a different port
E2E_BASE_URL=http://localhost:3001 pnpm test:e2e
```

#### Playwright Browser Installation

**Problem**: Browsers not installed

**Solution**:
```bash
cd apps/frontend
npx playwright install
```

#### Coverage Threshold Failures

**Problem**: Coverage below 80%

**Solution**:
1. Add missing test cases
2. Remove dead code
3. Check coverage report: `coverage/index.html`

#### Flaky E2E Tests

**Problem**: Tests fail intermittently

**Solution**:
1. Add explicit waits: `await page.waitForLoadState('networkidle')`
2. Use data-testid attributes for stable selectors
3. Increase timeout: `test.setTimeout(60000)`

### Sample Failing Test

To demonstrate the error output, we include a sample failing test that can be enabled:

```bash
cd apps/backend
ENABLE_FAILURE_TEST=true pnpm test
```

This will show:
- Clear error messages
- Stack traces
- Expected vs actual values
- File and line numbers

**Example Output**:
```
 FAIL  src/app.controller.spec.ts
  AppController
    getRoot
      ✕ SAMPLE FAILING TEST: intentional failure to demonstrate error output

  ● AppController › getRoot › SAMPLE FAILING TEST: intentional failure to demonstrate error output

    expect(received).toBe(expected)

    Expected: "This will fail - intentional for QA demo"
    Received: "Hello from ACES Backend API! Visit /api/health for health check."

      43 |     failingTest('SAMPLE FAILING TEST', () => {
      44 |       const result = appController.getRoot();
    > 45 |       expect(result).toBe('This will fail - intentional for QA demo');
         |                      ^
      46 |     });
```

## Additional Resources

- [NestJS Testing Guide](https://docs.nestjs.com/fundamentals/testing)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Vitest Documentation](https://vitest.dev/)
- [Playwright Documentation](https://playwright.dev/)
- [Jest Documentation](https://jestjs.io/)

## Support

For questions or issues with testing:
1. Check this documentation
2. Review existing test examples in the codebase
3. Create an issue in GitHub
4. Contact the development team

---

**Remember**: Good tests are as important as good code. They serve as documentation and safety net for refactoring.
