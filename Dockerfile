FROM nginx:1.28-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN rm -f /usr/share/nginx/html/50x.html /usr/share/nginx/html/404.html
# Copy only the public game runtime; the .dockerignore also restricts build context.
COPY index.html modes.css modes.js duel.css duel.js game-visual.css realtime.html realtime.css realtime.js /usr/share/nginx/html/

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/health || exit 1
