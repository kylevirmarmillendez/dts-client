# Multi-stage Dockerfile for building and running Next.js

# 1) Build stage
FROM node:20 as builder
WORKDIR /app

# Install deps (including devDependencies needed for the build)
COPY package.json package-lock.json ./
RUN npm ci --include=dev

# Copy source and build
COPY . .
RUN npm run build

# 2) Production image
FROM node:20 as runner
WORKDIR /app
ENV NODE_ENV=production

# Copy only the necessary files from builder
COPY package.json package-lock.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules

# Remove dev-only packages to slim the image
RUN npm prune --production || true

EXPOSE 3000

# Use PORT environment variable when starting (defaults to 3000)
CMD ["npm", "start"]
