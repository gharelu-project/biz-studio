FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG STUDIO_UMS_ORIGIN=http://localhost:19101
RUN node -e 'const fs=require("fs"),p="mockups/login/login.js",u=new URL(process.env.STUDIO_UMS_ORIGIN); if(!["http:","https:"].includes(u.protocol)||u.origin!==process.env.STUDIO_UMS_ORIGIN||u.username||u.password) throw Error("Invalid UMS origin"); const s=fs.readFileSync(p,"utf8"),old="const issuer = '\''http://localhost:19101'\'',"; if(!s.includes(old)) throw Error("UMS origin marker missing"); fs.writeFileSync(p,s.replace(old,"const issuer = "+JSON.stringify(u.origin)+","));'
RUN npm run build
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY logging.conf /etc/nginx/conf.d/00-logging.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080
