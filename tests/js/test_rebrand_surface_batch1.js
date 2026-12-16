/* Batch 1 surface rebrand regression test:
   Core shell, chat, voice, notifications, settings & auth copy in vi.json, en.json, and index.html.

       node tests/js/test_rebrand_surface_batch1.js
*/
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "../..");
const vi = JSON.parse(fs.readFileSync(path.join(ROOT, "dashboard/i18n/vi.json"), "utf8"));
const en = JSON.parse(fs.readFileSync(path.join(ROOT, "dashboard/i18n/en.json"), "utf8"));
const html = fs.readFileSync(path.join(ROOT, "dashboard/index.html"), "utf8");

let fails = 0;
function check(name, cond, extra) {
  console.log((cond ? "ok   " : "FAIL ") + name + (!cond && extra !== undefined ? "  " + JSON.stringify(extra) : ""));
  if (!cond) fails++;
}

const BATCH1_PREFIXES = new Set([
  "app", "auth", "bar", "boot", "bpick", "brand", "cact", "call", "chat",
  "cp", "crender", "dict", "fresh", "lim", "mpick", "nho", "noti", "page",
  "push", "qs", "ra", "setm", "settings", "setup", "top", "vbanner",
]);
const KEEP_EXACT = new Set([
  "page.packs.label", "noti.open_store", "noti.go_store",
  "noti.filter_info", "noti.by_core", "noti.open_core", "noti.ask_core",
  "noti.go_core", "noti.m_filtered_d", "mpick.core_pin_title",
]);
const ALLOWED_REMAINING = /JAVIS_(?:ADMIN_PASSWORD|ADMIN_USER|RESET_2FA)|JAVIS ACTIVATION CODE|javisos\.com/g;

// 1. No unexpected "javis" remains in any Batch 1 key
const leftovers = [];
for (const k of Object.keys(vi)) {
  const pref = k.split(".")[0];
  if (!BATCH1_PREFIXES.has(pref) || KEEP_EXACT.has(k)) continue;
  for (const [lang, dict] of [["vi", vi], ["en", en]]) {
    const cleaned = String(dict[k] || "").replace(ALLOWED_REMAINING, "");
    if (/javis/i.test(cleaned)) leftovers.push({ k, lang, val: dict[k] });
  }
}
check("no unapproved Javis text remains in Batch 1 i18n keys", leftovers.length === 0, leftovers.slice(0, 5));

// 2. Representative high-visibility keys are branded BBFlex / BBFlex OS
const sampleChecks = [
  ["chat.empty_hint", /BBFlex/, /BBFlex/],
  ["bar.mic", /BBFlex/, /BBFlex/],
  ["top.install_title", /BBFlex/, /BBFlex/],
  ["boot.starting", /BBFlex/, /BBFlex/],
  ["vbanner.text", /BBFlex/, /BBFlex/],
  ["setm.title", /BBFlex/, /BBFlex/],
  ["settings.vc_voice", /BBFlex/, /BBFlex/],
  ["noti.push_note", /BBFlex/, /BBFlex/],
  ["page.tasks.sub", /BBFlex/, /BBFlex/],
  ["qs.domain_ph", /bbflex\.tencuaban\.com/, /bbflex\.yourdomain\.com/],
  ["app.voice_sample", /BBFlex/, /BBFlex/],
  ["auth.reset_server", /BBFlex/, /BBFlex/],
  ["setup.way_logs_how", /BBFlex/, /BBFlex/],
];
for (const [k, viRe, enRe] of sampleChecks) {
  check(`Batch 1 key ${k} uses BBFlex in vi and en`, viRe.test(vi[k]) && enRe.test(en[k]), { vi: vi[k], en: en[k] });
}

// 3. Technical tokens and explicit exclusions are preserved verbatim
check("JAVIS_ADMIN_PASSWORD preserved in app.setup_locked_how and auth.reset_server",
  vi["app.setup_locked_how"].includes("JAVIS_ADMIN_PASSWORD")
  && en["app.setup_locked_how"].includes("JAVIS_ADMIN_PASSWORD")
  && vi["auth.reset_server"].includes("JAVIS_ADMIN_PASSWORD")
  && en["auth.reset_server"].includes("JAVIS_ADMIN_PASSWORD"));

check("JAVIS ACTIVATION CODE preserved in setup.way_logs_how",
  vi["setup.way_logs_how"].includes("JAVIS ACTIVATION CODE")
  && en["setup.way_logs_how"].includes("JAVIS ACTIVATION CODE"));

check("javisos.com preserved in settings.c2pa_desc",
  vi["settings.c2pa_desc"].includes("javisos.com") && en["settings.c2pa_desc"].includes("javisos.com"));

check("Javis Store label preserved",
  vi["page.packs.label"] === "Javis Store" && en["page.packs.label"] === "Javis Store");

check("Javis Core notice action preserved for Core batch",
  vi["noti.open_core"].includes("Javis Core") && en["noti.open_core"].includes("Javis Core"));

// 4. dashboard/index.html fallback text synced while preserving technical tokens and attribution
check("index.html fallback strings updated to BBFlex",
  html.includes('id="chatArea" data-i18n-empty="chat.empty_hint" data-empty-hint="Nói hoặc gõ để bắt đầu hội thoại với BBFlex."')
  && html.includes('id="voiceBtn" title="Đàm thoại: nói chuyện trực tiếp với BBFlex"')
  && html.includes('<span id="authTitle" data-i18n="auth.title">Đăng nhập BBFlex OS</span>')
  && html.includes('<span class="vb-text" id="vbText" data-i18n="vbanner.text">Cấu trúc vault chưa chuẩn cho BBFlex.</span>')
  && html.includes('<span class="noti-push-note" id="notificationPushNote" data-i18n="noti.push_note">Báo cả khi bạn không mở BBFlex</span>')
  && html.includes('id="setDomain" placeholder="Ví dụ: bbflex.tencuaban.com"'));

check("index.html preserves upstream attribution, docker commands, and internal IDs",
  html.includes(">by Javis Foundation</a>")
  && html.includes('<code>docker compose logs javis | grep "ACTIVATION CODE"</code>')
  && html.includes('<code>docker compose exec javis python server/admin_setup.py</code>')
  && html.includes('<script id="javis-lazy" type="application/json">'));

if (fails) {
  console.error(`\n${fails} check(s) failed`);
  process.exit(1);
}
console.log("\nAll Batch 1 surface rebrand checks passed.");
