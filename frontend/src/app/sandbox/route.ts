import { sandboxCsp } from "@/lib/security";

/**
 * JS oynasi hujjati. iframe `sandbox="allow-scripts"` bilan (opaque origin) yuklanadi, ota sahifadan
 * bitta `{kind:"render", html}` xabarini kutadi va uni o'z hujjatiga yozadi. `srcdoc` ishlatilmaydi,
 * chunki u asosiy saytning nonce CSP'sini meros qilib oladi va foydalanuvchi skriptlarini to'sadi.
 */
const PAGE = `<!doctype html><meta charset="utf-8"><script>
window.addEventListener("message", function (e) {
  if (e.source !== parent || !e.data || e.data.kind !== "render" || typeof e.data.html !== "string") return;
  document.open(); document.write(e.data.html); document.close();
}, { once: true });
parent.postMessage({ kind: "ready", text: "" }, "*");
</script>`;

export async function GET(request: Request): Promise<Response> {
  const network = new URL(request.url).searchParams.get("net") === "1";

  return new Response(PAGE, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": sandboxCsp(network),
      "Cache-Control": "public, max-age=3600",
    },
  });
}
