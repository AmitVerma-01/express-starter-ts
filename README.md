# Express TypeScript Backend Boilerplate 🚀

A production-ready Express.js backend boilerplate with TypeScript, Prisma ORM, comprehensive examples, and best practices for building scalable REST APIs.

## ✨ Features

- **TypeScript** - Type-safe development with full TypeScript support
- **Prisma ORM** - Modern database ORM with type-safe queries
- **Authentication** - JWT-based authentication middleware with role-based access
- **Validation** - Request validation using Zod schemas
- **Code Quality** - ESLint + Prettier + Husky for consistent code style
- **Git Hooks** - Pre-commit linting and commit message validation
- **Error Handling** - Centralized error handling middleware
- **Rate Limiting** - Built-in rate limiting for API protection
- **File Upload** - File upload support with validation
- **Email** - Nodemailer integration for sending emails
- **Logging** - Winston logger for structured logging
- **CRUD Examples** - Complete examples with Posts, Comments, and Users

## 📁 Project Structure

```
├── prisma/
│   └── schema.prisma          # Prisma database schema with example models
├── src/
│   ├── config/                # Configuration files
│   │   ├── database.ts        # Prisma client setup
│   │   ├── logger.ts          # Winston logger configuration
│   │   ├── mail.ts            # Email configuration
│   │   └── rateLimitter.ts    # Rate limiting config
│   ├── constants/             # App constants
│   ├── controllers/           # Route controllers
│   │   ├── user.controllers.ts
│   │   ├── post.controllers.ts
│   │   └── comment.controllers.ts
│   ├── middleware/            # Custom middleware
│   │   ├── auth.ts            # Authentication & authorization
│   │   ├── errorHandler.ts    # Error handling
│   │   └── index.ts
│   ├── routes/                # API routes
│   │   ├── user.route.ts
│   │   ├── post.route.ts
│   │   └── comment.route.ts
│   ├── types/                 # TypeScript type definitions
│   ├── utils/                 # Utility functions
│   │   ├── ApiResponse.ts     # Standardized API responses
│   │   ├── asyncHandler.ts    # Async error wrapper
│   │   └── helper.ts          # Helper functions
│   ├── validation/            # Validation schemas
│   │   ├── schemas.ts         # Zod validation schemas
│   │   └── validate.ts        # Validation middleware
│   ├── views/                 # Email templates (EJS)
│   └── index.ts               # Application entry point
├── .eslintrc.json            # ESLint configuration
├── .prettierrc               # Prettier configuration
├── .env.example              # Environment variables template
├── commitlint.config.js      # Commit message linting
└── tsconfig.json             # TypeScript configuration
```

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.x
- npm or yarn
- **No database setup required!** (Uses SQLite file database for quick start)

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd <project-folder>
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables** (Optional)

   ```bash
   cp .env.example .env
   ```

   Edit `.env` if you want to customize settings:

   ```env
   JWT_SECRET=your-secret-key
   PORT=7000
   ```

   > **Note**: Database is pre-configured with SQLite (file-based), no connection string needed!

4. **Set up the database** (SQLite - automatic)

   ```bash
   # Generate Prisma Client
   npm run prisma:generate

   # Run migrations
   npm run prisma:migrate

   # (Optional) Open Prisma Studio to view your data
   npm run prisma:studio
   ```

5. **Start development server**

   ```bash
   npm run dev
   ```

   Your server should now be running at `http://localhost:7000`

## 📚 Available Scripts

```bash
npm run dev              # Start development server with hot reload
npm run build            # Build for production
npm start                # Start production server
npm run lint             # Lint code
npm run lint:fix         # Lint and fix code
npm run format           # Format code with Prettier
npm run format:check     # Check code formatting
npm run type-check       # Type check without building
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate   # Run database migrations
npm run prisma:studio    # Open Prisma Studio GUI
```

## 🔑 API Examples

### Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Posts API

#### Get all posts

```bash
GET /api/v1/posts?page=1&limit=10&published=true
```

#### Get single post

```bash
GET /api/v1/posts/:id
```

#### Create post (Protected)

```bash
POST /api/v1/posts
Content-Type: application/json
Authorization: Bearer <token>

{
  "title": "My First Post",
  "content": "This is the content of my post",
  "excerpt": "Short description",
  "published": true,
  "tags": ["javascript", "typescript"]
}
```

#### Update post (Protected)

```bash
PUT /api/v1/posts/:id
Content-Type: application/json
Authorization: Bearer <token>

{
  "title": "Updated Title",
  "content": "Updated content"
}
```

#### Delete post (Protected)

```bash
DELETE /api/v1/posts/:id
Authorization: Bearer <token>
```

### Comments API

#### Get comments for a post

```bash
GET /api/v1/posts/:postId/comments
```

#### Create comment (Protected)

```bash
POST /api/v1/posts/:postId/comments
Content-Type: application/json
Authorization: Bearer <token>

{
  "content": "Great post!",
  "parentId": "optional-parent-comment-id"
}
```

#### Update comment (Protected)

```bash
PUT /api/v1/comments/:id
Content-Type: application/json
Authorization: Bearer <token>

{
  "content": "Updated comment"
}
```

#### Delete comment (Protected)

```bash
DELETE /api/v1/comments/:id
Authorization: Bearer <token>
```

## 🗄️ Database Schema

The boilerplate uses **SQLite** for quick start (zero configuration!). The database file `dev.db` is created automatically in the `prisma/` folder.

Example models included:

- **User** - User accounts with authentication
- **Post** - Blog posts with author, tags, and comments
- **Comment** - Nested comments with replies
- **Tag** - Post categorization

See `prisma/schema.prisma` for the complete schema.

### Switching to Production Database

For production, switch to PostgreSQL or MySQL:

1. Update `prisma/schema.prisma`:

   ```prisma
   datasource db {
     provider = "postgresql"  // or "mysql"
     url      = env("DATABASE_URL")
   }
   ```

2. Update `.env`:

   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/dbname"
   ```

3. Run migrations:
   ```bash
   npm run prisma:migrate
   ```
   See `prisma/schema.prisma` for the complete schema.

## 🛡️ Security Features

- **JWT Authentication** - Secure token-based authentication
- **Rate Limiting** - Prevents brute force attacks
- **Input Validation** - Zod schemas validate all inputs
- **CORS** - Configurable CORS policy
- **Helmet** - Security headers (recommended to add)
- **Role-Based Access** - Admin, User, Moderator roles

## 🎨 Code Quality

This boilerplate enforces code quality through:

- **ESLint** - Identifies problematic patterns
- **Prettier** - Consistent code formatting
- **Husky** - Git hooks for pre-commit checks
- **lint-staged** - Runs linters on staged files
- **Commitlint** - Enforces conventional commit messages

### Commit Message Format

Follow conventional commits:

```
feat: add new feature
fix: bug fix
docs: documentation changes
style: formatting changes
refactor: code refactoring
test: adding tests
chore: maintenance tasks
```

## 🔧 Customization

### Adding New Routes

1. Create controller in `src/controllers/`
2. Create validation schema in `src/validation/schemas.ts`
3. Create route in `src/routes/`
4. Register route in `src/index.ts`

### Adding Database Models

1. Update `prisma/schema.prisma`
2. Run `npm run prisma:migrate`
3. Generate client with `npm run prisma:generate`

## 📖 Best Practices

- Use `asyncHandler` wrapper for async route handlers
- Use `sendResponse` for consistent API responses
- Validate all inputs with Zod schemas
- Use TypeScript interfaces for type safety
- Keep controllers thin, move logic to services
- Use middleware for cross-cutting concerns
- Always handle errors properly

## 🤝 Contributing

Contributions are welcome! Please follow the code style and commit conventions.

## 📝 License

ISC

## 🙏 Acknowledgments

Built with modern best practices for Express.js + TypeScript development.

---

**Happy Coding! 🎉**
