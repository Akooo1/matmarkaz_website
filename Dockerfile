# matematikamarkazi.uz — static one-page site + /api/lead forwarder. No npm dependencies.
FROM node:22-alpine
WORKDIR /app
COPY . .
# Production build: fails if any placeholder or the form endpoint is missing.
RUN node build.cjs --strict
ENV NODE_ENV=production
USER node
EXPOSE 8080
CMD ["node", "server.cjs"]
