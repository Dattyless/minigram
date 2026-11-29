FROM node:24.21-alpine3.24

WORKDIR /app

# better-sqlite3 y bcrypt necesitan estas herramientas si no hay prebuild.
RUN apk add --no-cache python3 make g++

COPY package*.json ./

RUN npm ci

COPY . .

# multer necesita que la carpeta exista al arrancar.
RUN mkdir -p uploads

EXPOSE 3000

CMD ["npm", "start"]
