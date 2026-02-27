# Development Dockerfile for Frontend
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies with legacy peer deps to handle conflicts
RUN npm install --legacy-peer-deps

# Copy source code
COPY . .

# Build args → environment variables for generate-env.js
ARG API_URL=http://localhost:8000
ENV API_URL=$API_URL

# Generate environment files from env vars, then build
RUN npm run env:generate && npm run build

# --- Production stage ---
FROM node:20-alpine AS production

WORKDIR /app

COPY --from=0 /app/dist/prototype ./dist/prototype
COPY --from=0 /app/package.json ./

# Expose port
EXPOSE 4200

# Serve the built app
CMD ["node", "dist/prototype/server/server.mjs"]
