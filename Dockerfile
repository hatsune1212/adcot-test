FROM node:22-bookworm-slim AS base
ARG ENV=staging

WORKDIR /var/www

RUN apt update \
  && apt -y install openssl locales netcat-openbsd \
  && localedef -f UTF-8 -i ja_JP ja_JP.UTF-8

ENV LANG=ja_JP.UTF-8 \
  LANGUAGE=ja_JP:ja \
  LC_ALL=ja_JP.UTF-8 \
  TZ=JST-9 \
  TERM=xterm

# COPYはdocker composeのvolumeでマウント想定
# prisma generateやnpm run buildは毎回dockerを立ち上げ直すのは開発中は厳しいのでtools/以下のディレクトリにシェルを用意
FROM base AS develop
RUN apt install -y vim

FROM base as build

COPY package.json package-lock.json ./
COPY package.json package-lock.json ./
RUN npm install --include=dev

COPY . .
COPY . .

RUN npx prisma generate \
  && npm run build

FROM node:22-bookworm-slim AS production
ARG ENV=staging

WORKDIR /var/www

RUN apt update \
  && apt -y install locales openssl \
  && localedef -f UTF-8 -i ja_JP ja_JP.UTF-8

COPY --from=build /var/www/package.json /var/www/package-lock.json ./
COPY --from=build /var/www/node_modules ./node_modules
COPY --from=build /var/www/.next ./.next
COPY --from=build /var/www/app/prisma ./prisma
COPY --from=build /var/www/public ./public

COPY docker-entrypoint.sh /var/www/
RUN chmod +x /var/www/docker-entrypoint.sh

CMD ["/var/www/docker-entrypoint.sh"]
