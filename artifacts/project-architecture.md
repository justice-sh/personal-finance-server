# Personal Finance App — Server-Side Project Architecture

## Overview

This document defines the architecture, directory structure, coding patterns, and conventions established for the Personal Finance App backend service. It serves as the single source of truth for the NestJS, Drizzle ORM, Zod, and Vitest setup.

---

## Project Structure

```
server/
├── artifacts/            # Architecture and implementation design docs
├── dist/                 # Production-compiled output
├── src/
│   ├── main.ts           # Application entry point & NestJS initialization
│   ├── app.module.ts     # Root module imports & orchestrations
│   ├── app.controller.ts # Base application controller (health-checks)
│   ├── app.service.ts    # Base application service
│   ├── config/           # App configuration, schema validation, and config service
│   │   ├── schema/       # Zod validation schema for environment variables
│   │   └── types/        # TypeScript interfaces for environment configs
│   ├── infrastructure/   # Core backend integrations (Database, Caching, Mail)
│   │   ├── database/     # Drizzle ORM datasource, schemas, and relation definitions
│   │   │   ├── custom/   # Custom database types & extensions
│   │   │   ├── enums/    # Shared database schema enums (e.g., Status, Role)
│   │   │   ├── schemas/  # Individual Drizzle table schemas (e.g., user.schema.ts)
│   │   │   ├── types/    # Custom Drizzle helper types (drizzle.ts, with-option.ts)
│   │   │   └── utils/    # Database connection utility helpers
│   │   ├── cache/        # Redis and NestJS Cache-Manager adapter service
│   │   └── notification/ # Notification drivers (e.g., Resend client integration)
│   ├── common/           # Shared NestJS modules, decorators, exception filters
│   │   ├── decorators/   # Custom parameter/method decorators (e.g., @CurrentAuth)
│   │   ├── enums/        # Shared application enums
│   │   ├── events/       # Event-driven messaging helpers & contracts
│   │   ├── exceptions/   # NestJS custom HTTP and system exceptions
│   │   ├── filters/      # Exception filters (e.g., global error formatting)
│   │   ├── guards/       # Request authentication/authorization guards
│   │   ├── pipes/        # Request pipes (e.g., custom ZodValidationPipe)
│   │   └── utils/        # Generic helper utility functions
│   ├── modules/          # Domain-specific feature modules
│   │   ├── auth/         # Session manager, JWT sign-in, and OAuth login workflows
│   │   │   ├── dto/      # Request and response Zod-DTO schemas
│   │   │   └── oauth/    # OAuth provider handlers
│   │   ├── user/         # User profile creation, retrieval, and status tracking
│   │   └── otp/          # OTP (One-Time Password) generation, delivery, and verification
│   └── types/            # Global custom utility type definitions
└── test/                 # Test suites, factories, and runner configs
    ├── database/         # Docker vs. Local test database environment managers
    └── factory/          # DB Seed Factories for test isolation (e.g., user.factory.ts)
```

---

## Path Aliases

To maintain clean imports and avoid deeply nested relative paths (e.g., `../../../../common`), path aliases are configured in `tsconfig.json` and must be used:

- `@/*` maps to `src/*`
- `@infra/*` maps to `src/infrastructure/*`

*Example usage:*
```typescript
import { schema } from '@infra/database/schema';
import { ZodValidationPipe } from '@/common/pipes/zod-validation/zod-validation.pipe';
```

---

## Database & ORM Layer (Drizzle ORM)

### Schema Organization
- All Drizzle schemas are defined as individual `.schema.ts` files inside `src/infrastructure/database/schemas/`.
- Every schema file exports the Drizzle table schema along with utility types for raw insertion and query results.
- Schema relations are managed centrally in `src/infrastructure/database/relations.ts`.
- All tables and relations are bundled and exported in `src/infrastructure/database/schema.ts` to expose them as a single schema object.

### Database Operations and Transactions (`DBOrTrx`)
When executing database operations within service methods, we must support execution within a transactional context. We achieve this by defining a union type `DBOrTrx`:

```typescript
// src/infrastructure/database/types/drizzle.ts
export type DBOrTrx = Database | Transaction;
```

#### Guidelines:
1. **Method Signature**: Accept `db: DBOrTrx` as an optional parameter, defaulting to the class-injected datasource instance.
2. **Method Execution**: Perform all queries and commands through the `db` parameter instead of the class's injected datasource property.
3. **Reasoning**: This allows callers to execute operations directly on the database datasource, or pass an existing `Transaction` instance when grouping multiple operations inside a transactional block.

*Example pattern:*
```typescript
@Injectable()
export class UserService {
  constructor(private readonly db: DataSource) {}

  async createUser(dto: CreateUserDto, db: DBOrTrx = this.db): Promise<User> {
    // Perform insertions/queries on `db` instead of `this.db`
    const [user] = await db.insert(schema.user).values(dto).returning();
    return user;
  }
}
```

### Database Migrations
Database structural updates must be performed using the following scripts defined in `package.json`:
- `pnpm db:gen` — Generates a new migration SQL file based on changes in the schema folder.
- `pnpm db:mig` — Runs all pending SQL migration files against the database instance.
- `pnpm db:push` — Instantly pushes schema changes directly to the database without generating a migration SQL file (for local development prototyping only).

---

## Request Validation & Zod DTOs

Rather than standard NestJS class-validators, this project leverages `nestjs-zod` and `zod` to enforce request validation.

### Guidelines:
1. **Schema Definition**: Define request validation schemas using Zod.
2. **DTO Declaration**: Wrap the Zod schemas in `createZodDto` to derive TypeScript-ready DTO classes.
3. **Controller Pipes**: Annotate controllers with `@UsePipes(new ZodValidationPipe())` to trigger request validation.

*Example Request DTO:*
```typescript
import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { zod } from '@/common/schemas/zod';

export class LoginUserRequestDto extends createZodDto(
  z.object({
    email: z.string().email(),
    password: zod.password(),
  })
) {}
```

*Example Controller Action:*
```typescript
@Controller('auth')
@UsePipes(new ZodValidationPipe())
export class AuthController {
  @Post('login')
  async login(@Body() dto: LoginUserRequestDto) {
    // dto is validated and typed automatically
    return this.authService.login(dto);
  }
}
```

---

## Caching & Events

### Caching
- Caching operations are decoupled using the custom `CacheService` (wrapping `@nestjs/cache-manager` and `cacheable`).
- Always use deterministic cache key functions (e.g. `getDeterministicCacheKey(...)`) to avoid cache collision and key errors.

### Event-Driven Architecture
- Asynchronous tasks (like sending onboarding/verification emails or triggering statistics recalculation) are decoupled using NestJS events (`@nestjs/event-emitter`).
- Feature modules emit domain event contracts via the `EventService`.
- Background processors (like `NotificationService`) listen to these events to perform operations without blocking core API request lifecycles.

---

## Testing Conventions

The codebase uses **Vitest** for testing, providing extremely fast unit and integration tests.

### Test Isolation with Factories
We avoid sharing database records between integration tests. Instead, we use factories to construct and insert test data on-demand.
- Factory files live under `test/factory/` (e.g. `user.factory.ts`).
- Each factory exposes:
  - `build(overrides)`: Generates a raw record object with incremented default attributes.
  - `create(ds, overrides)`: Generates a record and inserts it directly into the database container using the provided datasource (`ds: DataSource` or `db: DBOrTrx`).

*Example Factory usage inside a Spec file:*
```typescript
describe('AuthService (integration)', () => {
  let db: TestDatabase;
  let user: User;

  beforeAll(async () => {
    db = await getTestDatabase().setup();
  });

  beforeEach(async () => {
    user = await UserFactory.create(db.ds, { email: 'test@domain.com' });
  });

  afterEach(async () => {
    await db.clearDatabase();
  });
});
```

### Integration Test Databases
The testing framework supports two database options based on the `TEST_DB_SOURCE` variable in the `.env.test` file:
1. **local**: Creates a temporary schema in the local developer PostgreSQL instance and tears it down on teardown.
2. **docker**: Launches a fully isolated PostgreSQL container on-the-fly using `@testcontainers/postgresql`.
