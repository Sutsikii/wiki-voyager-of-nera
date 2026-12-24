# Construit le site, puis le sert avec nginx. Rien n'est publié : l'image reste sur la machine.

FROM node:22-alpine AS construction
WORKDIR /site
# Les dépendances d'abord : Docker ne les retélécharge que si elles changent.
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Variante de nginx qui tourne sans les droits administrateur.
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=construction /site/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --start-interval=1s \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
