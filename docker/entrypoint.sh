#!/usr/bin/env bash
set -euo pipefail

cd /var/www/html

# Configure Apache to listen on Render's assigned PORT (default 8080)
PORT="${PORT:-8080}"
sed -ri "s/Listen [0-9]+/Listen ${PORT}/g" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:[0-9]+>/<VirtualHost *:${PORT}>/g" /etc/apache2/sites-available/000-default.conf

# Ensure APP_KEY is always in a valid 32-byte Laravel format (Render generateValue may omit "base64:")
if [ -n "${APP_KEY:-}" ]; then
    APP_KEY="$(php -r '
        $k = getenv("APP_KEY");
        if (str_starts_with($k, "base64:") || strlen($k) === 32) {
            echo $k;
        } elseif (($d = base64_decode($k, true)) !== false && strlen($d) === 32) {
            echo "base64:" . $k;
        } else {
            echo "base64:" . base64_encode(hash("sha256", $k, true));
        }
    ')"
    export APP_KEY
fi

# Fallback APP_URL to Render's external URL when not explicitly configured
if [ -z "${APP_URL:-}" ] && [ -n "${RENDER_EXTERNAL_URL:-}" ]; then
    export APP_URL="${RENDER_EXTERNAL_URL}"
fi

# Ensure Laravel writable directories and public storage link exist
mkdir -p storage/framework/{cache,sessions,testing,views} storage/logs bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache
php artisan storage:link --force || true

# Run database migrations
php artisan migrate --force

# Optional one-time / controlled seeding via environment variable
if [ "${SEED_DATABASE:-false}" = "true" ]; then
    php artisan db:seed --force
fi

# Cache config, routes, events, and views for production
php artisan optimize

exec apache2-foreground
