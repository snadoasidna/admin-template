FROM node:22-alpine
WORKDIR /app
COPY package.json .
RUN npm install --registry=https://registry.npmmirror.com
COPY . .
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
