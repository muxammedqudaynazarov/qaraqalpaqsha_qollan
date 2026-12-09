#!/usr/bin/env bash
# Qollan — o'rnatish va sozlash (qayta ishga tushirish xavfsiz: yangilashda ham ishlatiladi).
#
# Foydalanish:
#   bash scripts/setup.sh dev                 # lokal kompyuter
#   SITE_URL=https://qollan.uz API_PUBLIC_URL=https://api.qollan.uz \
#   ADMIN_EMAIL=admin@qollan.uz ADMIN_PASSWORD='uzun-parol' \
#   bash scripts/setup.sh prod                # server (Nginx + PHP-FPM + systemd)
#
# Ixtiyoriy o'zgaruvchilar:
#   SITE_URL, API_PUBLIC_URL     — sayt va API manzillari
#   DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT
#   ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD — faqat birinchi o'rnatishda admin yaratish uchun (.env ga yozilmaydi)
#   SKIP_DB_CREATE=1             — rol va bazani o'zingiz yaratgan bo'lsangiz
#   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, YANDEX_CLIENT_ID, YANDEX_CLIENT_SECRET, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET,
#   TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY — berilsa .env ga yoziladi (berilmasa mavjud qiymat saqlanadi)

set -euo pipefail

MODE=${1:-}
ROOT=$(cd "$(dirname "$0")/.." && pwd)
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend"
ENV_FILE="$BACKEND/.env"

trap 'printf "\033[31mXato:\033[0m %s-qatorda to%sxtadi: %s\n" "$LINENO" "'"'"'" "$BASH_COMMAND" >&2' ERR

step() { printf "\n\033[1m==> %s\033[0m\n" "$1"; }
die()  { printf "\033[31mXato:\033[0m %s\n" "$1" >&2; exit 1; }

[ "$MODE" = dev ] || [ "$MODE" = prod ] || die "foydalanish: bash scripts/setup.sh dev|prod"

# --- yordamchilar --------------------------------------------------------------
get_env() { grep -E "^$2=" "$1" 2>/dev/null | tail -n1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//' || true; }

set_env() {  # set_env FILE KEY VALUE — mavjud qatorni almashtiradi yoki qo'shadi
  if grep -qE "^$2=" "$1"; then
    KEY="$2" VALUE="$3" perl -pi -e 's/^\Q$ENV{KEY}\E=.*/$ENV{KEY}=$ENV{VALUE}/' "$1"
  else
    printf '%s=%s\n' "$2" "$3" >> "$1"
  fi
}

as_postgres() {  # buyruqni postgres foydalanuvchisi nomidan bajaradi
  if [ "$(id -un)" = postgres ]; then (cd /tmp && "$@")
  elif command -v sudo >/dev/null 2>&1; then (cd /tmp && sudo -u postgres "$@")
  else (cd /tmp && su postgres -c "$(printf '%q ' "$@")"); fi
}

PHP_VERSION=$(php -r 'echo PHP_MAJOR_VERSION.".".PHP_MINOR_VERSION;' 2>/dev/null || echo 8.3)

host_of() { printf '%s' "$1" | sed -E 's#^[a-z]+://##; s#[:/].*$##'; }

# --- 1. talablar ---------------------------------------------------------------
step "1/7 Talablarni tekshirish"
bash "$ROOT/scripts/check-requirements.sh" | tail -n 3 || die "majburiy talablar bajarilmagan — bash scripts/check-requirements.sh"

# --- manzillar ---------------------------------------------------------------
if [ "$MODE" = prod ]; then
  SITE_URL=${SITE_URL:-https://qollan.uz}
  API_PUBLIC_URL=${API_PUBLIC_URL:-https://api.qollan.uz}
  INTERNAL_API_URL=${INTERNAL_API_URL:-http://127.0.0.1:8081}   # Nginx ichki porti (Next.js SSR → Laravel)
  INTERNAL_SITE_URL=${INTERNAL_SITE_URL:-http://127.0.0.1:3000}  # Laravel → Next.js (kesh yangilash)
else
  SITE_URL=${SITE_URL:-http://localhost:3000}
  API_PUBLIC_URL=${API_PUBLIC_URL:-http://localhost:8000}
  INTERNAL_API_URL=${INTERNAL_API_URL:-http://localhost:8000}
  INTERNAL_SITE_URL=${INTERNAL_SITE_URL:-http://localhost:3000}
fi
SITE_HOST=$(host_of "$SITE_URL")
API_HOST=$(host_of "$API_PUBLIC_URL")

DB_NAME=${DB_NAME:-qollan}
DB_USER=${DB_USER:-qollan}
DB_HOST=${DB_HOST:-127.0.0.1}
DB_PORT=${DB_PORT:-5432}
[[ "$DB_NAME" =~ ^[a-z_][a-z0-9_]*$ && "$DB_USER" =~ ^[a-z_][a-z0-9_]*$ ]] || die "DB_NAME va DB_USER faqat kichik lotin harf, raqam va _ dan iborat bo'lsin"

# --- 2. backend/.env -----------------------------------------------------------
step "2/7 backend/.env"
[ -f "$ENV_FILE" ] || cp "$BACKEND/.env.example" "$ENV_FILE"
DB_PASSWORD=${DB_PASSWORD:-$(get_env "$ENV_FILE" DB_PASSWORD)}
DB_PASSWORD=${DB_PASSWORD:-$(openssl rand -hex 16)}
[[ "$DB_PASSWORD" =~ ^[A-Za-z0-9._-]+$ ]] || die "DB_PASSWORD faqat harf, raqam va . _ - belgilaridan iborat bo'lsin"

REVALIDATE_SECRET=$(get_env "$ENV_FILE" FRONTEND_REVALIDATE_SECRET)
REVALIDATE_SECRET=${REVALIDATE_SECRET:-$(openssl rand -hex 32)}

set_env "$ENV_FILE" APP_NAME Qollan
set_env "$ENV_FILE" APP_URL "$API_PUBLIC_URL"
set_env "$ENV_FILE" DB_CONNECTION pgsql
set_env "$ENV_FILE" DB_HOST "$DB_HOST"
set_env "$ENV_FILE" DB_PORT "$DB_PORT"
set_env "$ENV_FILE" DB_DATABASE "$DB_NAME"
set_env "$ENV_FILE" DB_USERNAME "$DB_USER"
set_env "$ENV_FILE" DB_PASSWORD "$DB_PASSWORD"
set_env "$ENV_FILE" FRONTEND_URL "$SITE_URL"
set_env "$ENV_FILE" FRONTEND_REVALIDATE_URL "$INTERNAL_SITE_URL/api/revalidate"
set_env "$ENV_FILE" FRONTEND_REVALIDATE_SECRET "$REVALIDATE_SECRET"
set_env "$ENV_FILE" RATE_LIMIT_EXEMPT_IPS "127.0.0.1,::1"
# Google/Yandex kirish va Turnstile kalitlari: faqat berilganda yoziladi, aks holda .env dagi qiymat qoladi.
for KEY in GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET YANDEX_CLIENT_ID YANDEX_CLIENT_SECRET GITHUB_CLIENT_ID GITHUB_CLIENT_SECRET TURNSTILE_SITE_KEY TURNSTILE_SECRET_KEY; do
  if [ -n "${!KEY:-}" ]; then set_env "$ENV_FILE" "$KEY" "${!KEY}"
  elif ! grep -qE "^$KEY=" "$ENV_FILE"; then set_env "$ENV_FILE" "$KEY" ""; fi
done

if [ "$MODE" = prod ]; then
  set_env "$ENV_FILE" APP_ENV production
  set_env "$ENV_FILE" APP_DEBUG false
  set_env "$ENV_FILE" LOG_LEVEL warning
  set_env "$ENV_FILE" SESSION_DOMAIN ".$SITE_HOST"
  set_env "$ENV_FILE" SESSION_SECURE_COOKIE true
  set_env "$ENV_FILE" SANCTUM_STATEFUL_DOMAINS "$SITE_HOST"
else
  set_env "$ENV_FILE" APP_ENV local
  set_env "$ENV_FILE" APP_DEBUG true
  set_env "$ENV_FILE" LOG_LEVEL debug
  set_env "$ENV_FILE" SESSION_DOMAIN ""
  set_env "$ENV_FILE" SESSION_SECURE_COOKIE false
  set_env "$ENV_FILE" SANCTUM_STATEFUL_DOMAINS "localhost:3000,127.0.0.1:3000"
fi
chmod 600 "$ENV_FILE"
echo "backend/.env yangilandi"

# --- 3. PostgreSQL ------------------------------------------------------------
step "3/7 PostgreSQL: rol, baza va pg_trgm"
if [ "${SKIP_DB_CREATE:-0}" != 1 ]; then
  as_postgres psql -v ON_ERROR_STOP=1 -q -c "DO \$\$ BEGIN
    IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '$DB_USER') THEN
      CREATE ROLE \"$DB_USER\" LOGIN PASSWORD '$DB_PASSWORD';
    ELSE
      ALTER ROLE \"$DB_USER\" LOGIN PASSWORD '$DB_PASSWORD';
    END IF;
  END \$\$;"
  if [ "$(as_postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'")" != 1 ]; then
    as_postgres createdb -O "$DB_USER" "$DB_NAME"
    echo "baza yaratildi: $DB_NAME"
  fi
  as_postgres psql -q -d "$DB_NAME" -c "CREATE EXTENSION IF NOT EXISTS pg_trgm;"
else
  echo "SKIP_DB_CREATE=1 — o'tkazib yuborildi"
fi

# --- 4. Laravel ----------------------------------------------------------------
step "4/7 Backend: composer, kalit, migratsiyalar"
cd "$BACKEND"
export COMPOSER_NO_INTERACTION=1
[ "$(id -u)" = 0 ] && export COMPOSER_ALLOW_SUPERUSER=1
if [ "$MODE" = prod ]; then composer install --no-dev --optimize-autoloader --no-progress
else composer install --no-progress; fi

[ -n "$(get_env "$ENV_FILE" APP_KEY)" ] || php artisan key:generate --force
php artisan config:clear   # yangi .env o'qilsin (bazaga tegmaydi — jadvallar hali bo'lmasligi mumkin)
php artisan migrate --force

languages=$(PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -tAc "SELECT count(*) FROM languages")
if [ "$languages" = 0 ]; then
  [ -n "${ADMIN_EMAIL:-}" ] || echo "Diqqat: ADMIN_EMAIL/ADMIN_PASSWORD berilmagan — admin yaratilmaydi."
  ADMIN_EMAIL=${ADMIN_EMAIL:-} ADMIN_PASSWORD=${ADMIN_PASSWORD:-} ADMIN_NAME=${ADMIN_NAME:-Admin} php artisan db:seed --force
  echo "boshlang'ich ma'lumotlar yuklandi"
else
  echo "ma'lumotlar bor ($languages til) — seed o'tkazib yuborildi (tahrirlangan kontent saqlanadi)"
fi
php artisan storage:link >/dev/null 2>&1 || true

if [ "$MODE" = prod ]; then
  php artisan optimize:clear
  php artisan optimize
  if [ "$(id -u)" = 0 ] && id www-data >/dev/null 2>&1; then
    chown -R www-data:www-data storage bootstrap/cache
    chown www-data:www-data "$ENV_FILE"   # PHP-FPM o'qiy olishi uchun (600 — boshqalar o'qiy olmaydi)
  fi
else
  php artisan optimize:clear   # eski (masalan prod) keshlar qolib ketmasin
fi

# --- 5. Next.js ------------------------------------------------------------------
step "5/7 Frontend: paketlar va build"
cd "$FRONTEND"
FRONTEND_ENV=$([ "$MODE" = prod ] && echo .env.production.local || echo .env.local)
cat > "$FRONTEND_ENV" <<EOF
API_URL=$INTERNAL_API_URL
PUBLIC_API_URL=$API_PUBLIC_URL
SITE_URL=$SITE_URL
REVALIDATE_SECRET=$REVALIDATE_SECRET
EOF
chmod 600 "$FRONTEND_ENV"
npm ci --no-audit --no-fund
if [ "$MODE" = prod ]; then
  npm run build
  # standalone server statik fayllarni o'zi ko'chirmaydi
  rm -rf .next/standalone/public .next/standalone/.next/static
  cp -r public .next/standalone/public
  mkdir -p .next/standalone/.next && cp -r .next/static .next/standalone/.next/static
  if [ "$(id -u)" = 0 ] && id www-data >/dev/null 2>&1; then
    chown -R www-data:www-data .next/standalone/.next   # fetch keshi shu yerga yoziladi
  fi
fi

# --- 6. Server konfiguratsiyasi (faqat prod) --------------------------------------------
if [ "$MODE" = prod ]; then
  step "6/7 Nginx va systemd fayllari (deploy/generated/)"
  RUN_USER=${RUN_USER:-www-data}
  PHP_FPM_SOCK=${PHP_FPM_SOCK:-/run/php/php${PHP_VERSION}-fpm.sock}
  [ -S "$PHP_FPM_SOCK" ] || echo "Diqqat: $PHP_FPM_SOCK topilmadi — php${PHP_VERSION}-fpm o'rnatilganini va ishlayotganini tekshiring."
  mkdir -p "$ROOT/deploy/generated"
  for template in "$ROOT/deploy/nginx/qollan.conf" "$ROOT/deploy/systemd/qollan-frontend.service"; do
    sed -e "s#__ROOT__#$ROOT#g" -e "s#__SITE_HOST__#$SITE_HOST#g" -e "s#__API_HOST__#$API_HOST#g" \
        -e "s#__USER__#$RUN_USER#g" -e "s#__PHP_FPM_SOCK__#$PHP_FPM_SOCK#g" \
        "$template" > "$ROOT/deploy/generated/$(basename "$template")"
  done
  ls -1 "$ROOT/deploy/generated"
else
  step "6/7 Server konfiguratsiyasi — dev rejimida kerak emas"
fi

# --- 7. Keyingi qadamlar ------------------------------------------------------------
step "7/7 Tayyor"
if [ "$MODE" = dev ]; then
  cat <<EOF
Ikki terminalda ishga tushiring:
  cd backend  && php artisan serve                 # $API_PUBLIC_URL  (API hujjati: /docs/api)
  cd frontend && npm run dev                       # $SITE_URL
EOF
else
  cat <<EOF
Endi (bir marta) quyidagilarni bajaring — batafsil: docs/ORNATISH.md
  sudo cp deploy/generated/qollan.conf /etc/nginx/sites-available/qollan
  sudo ln -sf /etc/nginx/sites-available/qollan /etc/nginx/sites-enabled/qollan
  sudo nginx -t && sudo systemctl reload nginx
  sudo cp deploy/generated/qollan-frontend.service /etc/systemd/system/
  sudo systemctl daemon-reload && sudo systemctl enable --now qollan-frontend
  sudo certbot --nginx -d $SITE_HOST -d www.$SITE_HOST -d $API_HOST
Yangilashdan keyin: sudo systemctl restart qollan-frontend && sudo systemctl reload php${PHP_VERSION}-fpm
EOF
fi
