# Use Node.js v20
FROM node:20

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Expose app port (change if your app uses a different one)
EXPOSE 7788

# Start the app
CMD ["npm", "start"]
