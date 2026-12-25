FROM nginx:1.28-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN rm -f /usr/share/nginx/html/50x.html /usr/share/nginx/html/404.html
# Ship the complete browser runtime and optimized artwork, excluding source masters via .dockerignore.
COPY index.html realtime.html favicon.svg app-icon-192.png app-icon-512.png manifest.webmanifest *.css *.js /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/health || exit 1
