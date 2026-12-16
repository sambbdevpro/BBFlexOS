/* Cách 2 (surface rebrand): ẩn mặc định thư mục hệ thống (.javis, .claude, Javis ở gốc brain)
   trên cây VAULT và File Manager, kèm nút bật/tắt "Hiện thư mục hệ thống" và đổi nhãn HUD đồ thị.

       node tests/js/test_vault_system_folders.js
*/
const fs = require("fs");
const path = require("path");
const D = path.join(__dirname, "../../dashboard");
const read = (f) => fs.readFileSync(path.join(D, f), "utf8");
const P = require(path.join(D, "vault-pins.js"));

let fails = 0;
function check(name, cond, extra) {
  console.log((cond ? "ok   " : "FAIL ") + name + (!cond && extra !== undefined ? "  " + JSON.stringify(extra) : ""));
  if (!cond) fails++;
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// 1. Pure rules in vault-pins.js
check("dot-folders are system entries at root and in subfolders",
  P.isSystemEntry({ name: ".javis", type: "dir" }, true)
  && P.isSystemEntry({ name: ".claude", type: "dir" }, true)
  && P.isSystemEntry({ name: ".git", type: "dir" }, false));

check("Javis folder is a system entry at brain root (case-insensitive) only",
  P.isSystemEntry({ name: "Javis", type: "dir" }, true)
  && P.isSystemEntry({ name: "javis", type: "dir" }, true)
  && !P.isSystemEntry({ name: "Javis", type: "dir" }, false));

check("regular files and user folders are never hidden as system folders",
  !P.isSystemEntry({ name: "AGENTS.md", type: "file" }, true)
  && !P.isSystemEntry({ name: "CLAUDE.md", type: "file" }, true)
  && !P.isSystemEntry({ name: ".env", type: "file" }, true)
  && !P.isSystemEntry({ name: "Javis", type: "file" }, true)
  && !P.isSystemEntry({ name: "wiki", type: "dir" }, true)
  && !P.isSystemEntry({ name: "00 - Dashboard", type: "dir" }, true));

check("isSystemBrainPath detects Javis/* and any dot-folder segment",
  P.isSystemBrainPath("Javis")
  && P.isSystemBrainPath("Javis/loops")
  && P.isSystemBrainPath(".javis")
  && P.isSystemBrainPath(".claude/skills")
  && P.isSystemBrainPath("notes/.hidden")
  && !P.isSystemBrainPath("wiki")
  && !P.isSystemBrainPath("sources/Javis")
  && !P.isSystemBrainPath(""));

const ROOT_SAMPLE = [
  { name: ".claude", type: "dir" },
  { name: ".javis", type: "dir" },
  { name: "00 - Dashboard", type: "dir" },
  { name: "agents", type: "dir" },
  { name: "Javis", type: "dir" },
  { name: "wiki", type: "dir" },
  { name: "AGENTS.md", type: "file" },
];
const hiddenNames = P.filterVisible(ROOT_SAMPLE, true, false).map((x) => x.name);
check("filterVisible hides .claude, .javis and Javis at brain root by default",
  same(hiddenNames, ["00 - Dashboard", "agents", "wiki", "AGENTS.md"]), hiddenNames);

const shownNames = P.filterVisible(ROOT_SAMPLE, true, true).map((x) => x.name);
check("filterVisible returns every folder when showSystem is enabled",
  same(shownNames, ROOT_SAMPLE.map((x) => x.name)), shownNames);

const subSample = [{ name: ".cache", type: "dir" }, { name: "Javis", type: "dir" }, { name: "note.md", type: "file" }];
const subNames = P.filterVisible(subSample, false, false).map((x) => x.name);
check("filterVisible keeps user subfolder named Javis inside subdirectories while hiding dot-folders",
  same(subNames, ["Javis", "note.md"]), subNames);

// 2. UI wiring, accessibility attributes, i18n parity, and HUD label mapping
const html = read("index.html");
const consoleJs = read("console.js");
const css = read("style.css");
const vi = JSON.parse(read("i18n/vi.json"));
const en = JSON.parse(read("i18n/en.json"));
const appJs = fs.readFileSync(path.join(D, "app.js"), "utf8");

check("i18n vi/en both define vault.show_sys",
  typeof vi["vault.show_sys"] === "string" && vi["vault.show_sys"].length > 0
  && typeof en["vault.show_sys"] === "string" && en["vault.show_sys"].length > 0);

check("index.html renders #vtSysToggle with accessible toggle attributes",
  html.includes('id="vtSysToggle"')
  && html.includes('aria-pressed="false"')
  && html.includes('data-i18n-aria="vault.show_sys"')
  && html.includes('data-i18n-title="vault.show_sys"'));

check("console.js wires both #vtSysToggle and #fmSysToggle with filterVisible & isSystemBrainPath",
  consoleJs.includes('VT_SHOW_SYS_KEY = "javis_vault_show_sys"')
  && consoleJs.includes('id="fmSysToggle"')
  && consoleJs.includes("pins.filterVisible")
  && consoleJs.includes("pins.isSystemBrainPath"));

check("style.css styles pressed toggle state, focus-visible ring, and muted .vt-sys rows",
  css.includes('.mini-btn[aria-pressed="true"]')
  && css.includes(".mini-btn:focus-visible")
  && css.includes(".vt-node.vt-sys, .fm-row.vt-sys"));

check("app.js displays BBFlex for javis graph cluster while spotlighting original c.name",
  appJs.includes('const displayName = catKey === "javis" ? "BBFlex" : c.name;')
  && appJs.includes("g.spotlightCategory(on ? null : c.name);"));

if (fails) {
  console.error(`\n${fails} check(s) failed`);
  process.exit(1);
}
console.log("\nAll vault system-folder checks passed.");
