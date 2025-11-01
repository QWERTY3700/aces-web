# Stage 0: Development image with hot reload
FROM node:20-alpine AS development
WORKDIR /app

ENV NODE_ENV development

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

# Use NestJS dev server with watch mode
CMD ["npm", "run", "start:dev"]

# Stage 1: Dependencies
FROM node:20-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --only=production

# Stage 2: Builder
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .

# Build the NestJS application
RUN npm run build

# Stage 3: Runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV production

# Create a non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nestjs

# Copy dependencies
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./

USER nestjs

EXPOSE 4000

CMD ["node", "dist/main.js"]
