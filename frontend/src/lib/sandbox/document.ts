import { protectLoops } from "./loopProtect";

export type SandboxLanguage = "html" | "css" | "javascript";

/** iframe atributlari: faqat skriptlar — same-origin, top navigation, popup, forma, modal yo'q (spec 5.8). */
export const SANDBOX_ATTRS = { sandbox: "allow-scripts", referrerPolicy: "no-referrer" } as const;

const CSS_DEMO = "<h1>Sarlavha</h1><p>Bul abzac teksti. <a href=\"#\">Silteme</a></p><ul><li>Birinshi</li><li>Ekinshi</li></ul><button>Túyme</button>";

function csp(network: boolean): string {
  return [
    "default-src 'none'",
    "script-src 'unsafe-inline'",
    "style-src 'unsafe-inline'",
    "img-src data: blob:",
    "font-src data:",
    network ? "connect-src https:" : "connect-src 'none'",
    "form-action 'none'",
    "base-uri 'none'",
  ].join("; ");
}

/** Konsol, xatolar va alert'larni ota sahifaga matn sifatida yuboradi. */
const BRIDGE = `(function(){
var send=function(kind,level,text){try{parent.postMessage({kind:kind,level:level,text:String(text)},"*")}catch(e){}};
var fmt=function(v){if(typeof v==="string")return v;try{return JSON.stringify(v)}catch(e){return String(v)}};
["log","info","warn","error"].forEach(function(level){var orig=console[level];console[level]=function(){send("log",level,Array.prototype.map.call(arguments,fmt).join(" "));try{orig.apply(console,arguments)}catch(e){}}});
window.alert=function(m){send("log","info",fmt(m))};window.confirm=function(m){send("log","info",fmt(m));return false};window.prompt=function(m){send("log","info",fmt(m));return null};
window.addEventListener("error",function(e){send("error","error",e.message||"Error")});
window.addEventListener("unhandledrejection",function(e){send("error","error",fmt(e.reason&&e.reason.message||e.reason))});
window.addEventListener("load",function(){send("done","log","")});
})();`;

const escapeClosing = (code: string, tag: string) => code.replace(new RegExp(`</(${tag})`, "gi"), "<\\/$1");

function protectInlineScripts(html: string): string {
  return html.replace(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi, (whole, attrs = "", body: string) =>
    /\ssrc\s*=/i.test(attrs) ? whole : `<script${attrs}>${protectLoops(body)}</script>`,
  );
}

/** iframe `srcdoc` uchun to'liq hujjat: avval CSP va ko'prik, keyin foydalanuvchi kodi. */
export function buildSandboxDocument({ language, code, network }: { language: SandboxLanguage; code: string; network: boolean }): string {
  const head = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp(network)}"><script>${BRIDGE}</script>`;

  switch (language) {
    case "html":
      return head + protectInlineScripts(code.replace(/^\s*<!doctype[^>]*>/i, ""));
    case "css":
      return `${head}<style>${escapeClosing(code, "style")}</style><body>${CSS_DEMO}</body>`;
    case "javascript":
      return `${head}<body><script>${escapeClosing(protectLoops(code), "script")}</script></body>`;
  }
}
