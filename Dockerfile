FROM node:24-alpine AS frontend
WORKDIR /app/paper-critic
COPY paper-critic/package.json paper-critic/package-lock.json ./
RUN npm ci
COPY paper-critic/ ./
RUN npm run build

FROM node:24-alpine AS backend
WORKDIR /app/paper-critic-backend
COPY paper-critic-backend/package.json paper-critic-backend/package-lock.json ./
RUN npm ci
COPY paper-critic-backend/ ./
RUN npm run build

FROM node:24-alpine
ENV NODE_ENV=production \
    PAPER_CRITIC_DEPLOY=1 \
    PORT=8080
WORKDIR /app/paper-critic-backend
COPY paper-critic-backend/package.json paper-critic-backend/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=backend /app/paper-critic-backend/dist ./dist
COPY paper-critic-backend/covers ./covers
COPY --from=frontend /app/paper-critic/dist /app/paper-critic/dist

USER node
EXPOSE 8080
CMD ["node", "dist/index.js"]
