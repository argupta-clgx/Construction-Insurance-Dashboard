FROM node:20-alpine

WORKDIR /app

# Copy root package files (for mcp-server deps)
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

# Copy docs folder (dashboard + proxy server)
COPY docs/package.json docs/package-lock.json* ./docs/
RUN cd docs && npm ci --omit=dev

# Copy all source files
COPY docs/ ./docs/
COPY mcp-server.js ./

# Expose dashboard port
EXPOSE 4000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -qO- http://localhost:4000/ || exit 1

# Start the proxy server
CMD ["node", "docs/proxy-server.js"]
