FROM node:24-alpine
WORKDIR /srv
COPY server.mjs social.mjs .
RUN mkdir /data && chown node:node /data
USER node
ENV PORT=8080 DB_PATH=/data/mimo.sqlite
EXPOSE 8080
CMD ["node","server.mjs"]
