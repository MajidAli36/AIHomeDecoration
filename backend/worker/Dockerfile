FROM node:22-alpine
WORKDIR /app

RUN apk add --no-cache openssl

COPY package.json package-lock.json* ./
# prisma + tsx required at runtime for generate / start
RUN npm install && npm install prisma@6.5.0 tsx@4.19.3

COPY tsconfig.json ./
COPY src ./src
COPY prisma ./prisma

RUN npx prisma generate --schema=./prisma/schema.prisma

ENV NODE_ENV=production
CMD ["npx", "tsx", "src/index.ts"]
