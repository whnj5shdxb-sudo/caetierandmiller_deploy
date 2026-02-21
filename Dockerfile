# Use Node.js LTS
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files first for caching
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY src ./src
COPY .env ./.env

# Build TypeScript
RUN npm run build

# Expose API port
EXPOSE 3000

# Start command
CMD ["npm", "start"]
