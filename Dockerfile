# Build and run stage
FROM node:20-alpine

WORKDIR /app

# Copy package configuration files
COPY package*.json ./

# Install all dependencies (needed for compiling and runtime dependencies)
RUN npm ci

# Copy the rest of the application source code
COPY . .

# Build both React frontend and Express backend bundles
RUN npm run build

# Expose the default port (3000, Render overrides this at runtime)
EXPOSE 3000

# Set node environment configuration to production
ENV NODE_ENV=production

# Start the built backend server using node
CMD ["npm", "start"]
