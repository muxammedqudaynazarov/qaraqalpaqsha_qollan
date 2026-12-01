#!/usr/bin/env bash
# Qollan — serverda kerakli dasturlarni tekshirish.
# Foydalanish: bash scripts/check-requirements.sh
# Natija: har bir talab uchun ✓ / ✗ / ! va o'rnatish bo'yicha maslahat. Majburiy talab yetishmasa — chiqish kodi 1.

set -u

RED=$'\e[31m'; GREEN=$'\e[32m'; YELLOW=$'\e[33m'; BOLD=$'\e[1m'; RESET=$'\e[0m'
[ -t 1 ] || { RED=; GREEN=; YELLOW=; BOLD=; RESET=; }

failures=0
warnings=0

ok()   { printf "  ${GREEN}✓${RESET} %-28s %s\n" "$1" "$2"; }
bad()  { printf "  ${RED}✗${RESET} %-28s %s\n      → %s\n" "$1" "$2" "$3"; failures=$((failures + 1)); }
warn() { printf "  ${YELLOW}!${RESET} %-28s %s\n      → %s\n" "$1" "$2" "$3"; warnings=$((warnings + 1)); }
section() { printf "\n${BOLD}%s${RESET}\n" "$1"; }

# version_ge 8.3.6 8.3  → true
version_ge() { [ "$(printf '%s\n%s\n' "$2" "$1" | sort -V | head -n1)" = "$2" ]; }

# require NAME MIN "versiya buyrug'i" "o'rnatish maslahati"
require() {
  local name=$1 min=$2 cmd=$3 hint=$4 version
  if ! version=$(eval "$cmd" 2>/dev/null) || [ -z "$version" ]; then
    bad "$name" "topilmadi" "$hint"
  elif version_ge "$version" "$min"; then
    ok "$name" "$version"
  else
    bad "$name" "$version (kerak: ≥ $min)" "$hint"
  fi
}

optional() {
  local name=$1 cmd=$2 purpose=$3 hint=$4 version
  if version=$(eval "$cmd" 2>/dev/null) && [ -n "$version" ]; then
    ok "$name" "$version"
  else
    warn "$name" "topilmadi — $purpose" "$hint"
  fi
}

SUDO="sudo "; [ "$(id -u)" = 0 ] && SUDO=""
PV=$(php -r 'echo PHP_MAJOR_VERSION.".".PHP_MINOR_VERSION;' 2>/dev/null || echo "8.3")

printf "${BOLD}Qollan — talablar tekshiruvi${RESET}\n"
if [ -r /etc/os-release ]; then . /etc/os-release; printf "Tizim: %s\n" "${PRETTY_NAME:-aniqlanmadi}"; fi

section "1. Backend (Laravel)"
require "PHP" "8.3" "php -r 'echo PHP_MAJOR_VERSION.\".\".PHP_MINOR_VERSION.\".\".PHP_RELEASE_VERSION;'" \
  "${SUDO}apt install php8.3-cli php8.3-fpm"

if command -v php >/dev/null 2>&1; then
  modules=$(php -m 2>/dev/null | tr '[:upper:]' '[:lower:]')
  missing=()
  for ext in ctype curl dom fileinfo filter intl mbstring openssl pdo pdo_pgsql pgsql session tokenizer xml zip; do
    grep -qx "$ext" <<<"$modules" || missing+=("$ext")
  done
  if [ ${#missing[@]} -eq 0 ]; then
    ok "PHP kengaytmalari" "hammasi bor"
  else
    bad "PHP kengaytmalari" "yo'q: ${missing[*]} (PHP ${PV} uchun)" \
      "${SUDO}apt install php${PV}-pgsql php${PV}-mbstring php${PV}-xml php${PV}-curl php${PV}-intl php${PV}-zip"
  fi
fi

require "Composer" "2.2" "composer --version --no-ansi 2>/dev/null | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -n1" \
  "https://getcomposer.org/download/ (yoki: ${SUDO}apt install composer)"

section "2. Ma'lumotlar bazasi (PostgreSQL)"
require "PostgreSQL (psql)" "14" "psql --version | grep -oE '[0-9]+(\.[0-9]+)?' | head -n1" \
  "${SUDO}apt install postgresql postgresql-contrib"
if command -v pg_isready >/dev/null 2>&1; then
  if pg_isready -q 2>/dev/null; then ok "PostgreSQL serveri" "ishlayapti"
  else bad "PostgreSQL serveri" "javob bermayapti" "${SUDO}systemctl enable --now postgresql"; fi
fi

section "3. Frontend (Next.js)"
require "Node.js" "20.9" "node --version | tr -d v" \
  "curl -fsSL https://deb.nodesource.com/setup_22.x | ${SUDO:+sudo -E }bash - && ${SUDO}apt install -y nodejs"
require "npm" "10" "npm --version" "Node.js bilan birga o'rnatiladi"

section "4. Umumiy"
require "git" "2.0" "git --version | grep -oE '[0-9]+\.[0-9]+(\.[0-9]+)?' | head -n1" "${SUDO}apt install git"
require "openssl" "1.1" "openssl version | grep -oE '[0-9]+\.[0-9]+(\.[0-9]+)?' | head -n1" "${SUDO}apt install openssl"

mem_mb=$(awk '/MemTotal/ {printf "%d", $2/1024}' /proc/meminfo 2>/dev/null || echo 0)
if [ "${mem_mb:-0}" -ge 1900 ]; then ok "Operativ xotira" "${mem_mb} MB"
else warn "Operativ xotira" "${mem_mb} MB" "Next.js build uchun ≥ 2 GB tavsiya etiladi (yoki swap qo'shing)"; fi

disk_mb=$(df -Pm . 2>/dev/null | awk 'NR==2 {print $4}')
if [ "${disk_mb:-0}" -ge 3000 ]; then ok "Bo'sh disk" "${disk_mb} MB"
else warn "Bo'sh disk" "${disk_mb:-?} MB" "kamida 3 GB bo'sh joy tavsiya etiladi"; fi

section "5. Prod server (ixtiyoriy)"
optional "Nginx" "nginx -v 2>&1 | grep -oE '[0-9]+\.[0-9]+\.[0-9]+'" "veb-server (prod)" "${SUDO}apt install nginx"
# PHP-FPM buyruq qatoridagi PHP bilan bir xil versiyada bo'lishi shart (kengaytmalar va kod bir xil ishlashi uchun).
other_fpm=$(ls /usr/sbin/php-fpm* 2>/dev/null | sed 's#.*/##' | grep -v "php-fpm${PV}$" | tr '\n' ' ')
if [ -x "/usr/sbin/php-fpm${PV}" ]; then
  ok "PHP-FPM" "php-fpm${PV}"
elif [ -n "$other_fpm" ]; then
  warn "PHP-FPM" "php-fpm${PV} yo'q (bor: ${other_fpm% }) — CLI PHP ${PV} bilan bir xil bo'lishi kerak" "${SUDO}apt install php${PV}-fpm"
else
  warn "PHP-FPM" "topilmadi — Laravel'ni Nginx orqali ishlatish (prod)" "${SUDO}apt install php${PV}-fpm"
fi
optional "Certbot" "certbot --version 2>&1 | grep -oE '[0-9]+\.[0-9]+\.[0-9]+'" "bepul HTTPS sertifikat (prod)" "${SUDO}apt install certbot python3-certbot-nginx"

section "6. Keyingi bosqichlar (hozir shart emas)"
optional "Docker" "docker --version | grep -oE '[0-9]+\.[0-9]+\.[0-9]+'" "kod ishga tushirish servisi (runner)" "https://docs.docker.com/engine/install/ubuntu/"
optional "gVisor (runsc)" "runsc --version 2>/dev/null | grep -oE 'release-[0-9.]+' | head -n1" "runner konteynerlarini izolyatsiya qilish" "https://gvisor.dev/docs/user_guide/install/"
optional "MySQL klienti" "mysql --version | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -n1" "SQL mashqlari sandbox'i" "runner bosqichida Docker konteynerida ishlaydi"

printf "\n"
if [ "$failures" -eq 0 ]; then
  printf "${GREEN}${BOLD}Tayyor:${RESET} majburiy talablar bajarilgan (%d ta ogohlantirish).\n" "$warnings"
  exit 0
fi
printf "${RED}${BOLD}%d ta majburiy talab bajarilmagan.${RESET} Yuqoridagi → maslahatlarni bajaring va qayta ishga tushiring.\n" "$failures"
exit 1
