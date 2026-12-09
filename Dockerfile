FROM node:22-alpine
WORKDIR /app
COPY . .
EXPOSE 8070
CMD ["node", "src/cli.js", "serve", "--port", "8070"]
