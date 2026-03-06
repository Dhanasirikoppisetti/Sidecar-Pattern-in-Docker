FROM node:18-alpine
WORKDIR /app
COPY package.json .
RUN npm install
COPY metrics.js .
EXPOSE 9100
CMD ["node", "metrics.js"]