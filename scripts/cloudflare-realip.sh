#!/usr/bin/env bash
# Cloudflare proksisi (to'q sariq bulut) yoqilganda Nginx haqiqiy mijoz IP'sini ko'rishi uchun.
# Cloudflare'ning joriy IP ro'yxatini yuklab, realip konfiguratsiyasini yozadi va Nginx'ni qayta yuklaydi.
# Bundan keyin PHP-FPM'ga ham haqiqiy IP boradi — backend/.env da TRUSTED_PROXIES bo'sh qoladi.
#
# Foydalanish: bash scripts/cloudflare-realip.sh            (root yoki sudo bilan)
# Ro'yxat vaqti-vaqti bilan o'zgaradi — oyiga bir marta qayta ishga tushirish tavsiya etiladi.

set -euo pipefail

OUT=${OUT:-/etc/nginx/conf.d/cloudflare-realip.conf}
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT

{
  echo "# Cloudflare IP oraliqlari — $(date -u +%F) yangilangan (scripts/cloudflare-realip.sh)"
  for list in ips-v4 ips-v6; do
    curl -fsS --max-time 20 "https://www.cloudflare.com/$list" \
      | tr -d '\r' | grep -E '^[0-9a-fA-F:.]+/[0-9]+$' | sed -e 's/^/set_real_ip_from /' -e 's/$/;/'
  done
  echo "real_ip_header CF-Connecting-IP;"
} > "$tmp"

count=$(grep -c '^set_real_ip_from' "$tmp" || true)
[ "$count" -ge 10 ] || { echo "Xato: Cloudflare IP ro'yxati yuklanmadi ($count ta yozuv)." >&2; exit 1; }

install -m 644 "$tmp" "$OUT"
echo "Yozildi: $OUT ($count ta oraliq)"

if command -v nginx >/dev/null 2>&1; then
  nginx -t && systemctl reload nginx && echo "Nginx qayta yuklandi."
fi
