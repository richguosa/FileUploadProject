#!/bin/sh
# Inject runtime environment variables into the Angular app
API_URL="${API_BASE_URL:-http://localhost:5000}"

cat > /usr/share/nginx/html/env.js <<EOF
window.__env = {
  apiBaseUrl: '${API_URL}'
};
EOF

exec nginx -g 'daemon off;'
