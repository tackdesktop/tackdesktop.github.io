"use strict";
const root = document.documentElement;
const pick = (pt, en) => (root.lang === "en" ? en : pt);
const kept = (v) => { try { return v ? localStorage.setItem("lang", v) : localStorage.getItem("lang"); } catch { return null; } };
let releases = [];

const el = (tag, text, ...kids) => {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  n.append(...kids);
  return n;
};

function show() {
  if (!releases.length) return;
  const day = (iso) => new Date(iso).toLocaleDateString(root.lang, { day: "numeric", month: "short", year: "numeric" });
  const last = releases[0];
  document.getElementById("version").textContent = pick(`Versão ${last.tag_name.slice(1)}, de ${day(last.published_at)}. Código aberto, não oficial.`, `Version ${last.tag_name.slice(1)}, ${day(last.published_at)}. Open source, unofficial.`);
  document.getElementById("releases").replaceChildren(...releases.slice(0, 6).map((r) => {
    const link = el("a", r.tag_name.slice(1));
    link.href = r.html_url;
    const when = el("time", day(r.published_at));
    when.dateTime = r.published_at;
    // the notes are Markdown: only their list items are shown, as plain text
    const items = (r.body || "").split(/\r?\n/).map((l) => l.match(/^\s*[-*]\s+(.*)/)).filter(Boolean)
      .map((m) => el("li", m[1].replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*`]/g, "")));
    const row = el("article", "", el("div", "", el("h3", "", link), when), items.length ? el("ul", "", ...items) : el("p", r.name || r.tag_name));
    row.className = "release";
    return row;
  }));
}

function speak(lang) {
  root.lang = lang;
  document.title = pick("Tack: o Teams com o jeito do Slack", "Tack: Teams, the way Slack feels");
  show();
}

speak(kept() || ((navigator.language || "").toLowerCase().startsWith("pt") ? "pt-BR" : "en"));
document.getElementById("lang").addEventListener("click", () => {
  const next = pick("en", "pt-BR");
  kept(next);
  speak(next);
});
document.getElementById("copy").addEventListener("click", async () => {
  const code = document.getElementById("cmd"), said = document.getElementById("copied");
  try {
    await navigator.clipboard.writeText(code.textContent);
    said.textContent = pick("Copiado. Cole no Terminal e aperte Enter.", "Copied. Paste it in Terminal and press Enter.");
  } catch {
    getSelection().selectAllChildren(code);
    said.textContent = pick("Aperte ⌘C para copiar.", "Press ⌘C to copy.");
  }
});
fetch("https://api.github.com/repos/tackdesktop/tack/releases?per_page=6")
  .then((r) => (r.ok ? r.json() : []))
  .then((list) => { releases = list.filter((r) => !r.draft && !r.prerelease); show(); })
  .catch(() => {}); // the link to the changelog stays
