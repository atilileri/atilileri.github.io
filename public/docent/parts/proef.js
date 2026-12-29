// PROTOTYPE for ticket 5, shared by the three proef-*.html pages. The real parts come with ticket 6.
// Based on docs/research/page-technology/docent/parts/parts.js (branch research/page-technology).
import { WORDS, VOICES } from "./proef-words.js";
const WORD = /\p{L}+(?:['’-]\p{L}+)*/gu;
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

class DPage extends HTMLElement {
  connectedCallback() {
    this.key = "docent:" + this.id;
    try { this.taps = JSON.parse(localStorage.getItem(this.key)) ?? []; } catch { this.taps = []; }
    this.voices();
    this.wrapWords();
    for (const a of this.querySelectorAll("d-choice a[tr]")) a.after(make("button", { className: "vraag", textContent: "?", ariaLabel: "Türkçesi" }));
    this.window = make("aside", { hidden: true });
    this.append(this.window);
    this.querySelectorAll("d-gap").forEach((g, i) => (g.id = "g" + i));
    for (const [kind, what] of this.taps) this.apply(kind, what);
    this.show();
    this.addEventListener("click", (e) => this.tap(e));
  }
  wrapWords() {
    const walk = document.createTreeWalker(this, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walk.nextNode()) if (!walk.currentNode.parentElement.closest("d-word, a, button, footer")) texts.push(walk.currentNode);
    for (const text of texts) {
      const parts = document.createDocumentFragment();
      let at = 0;
      for (const m of text.data.matchAll(WORD)) {
        parts.append(text.data.slice(at, m.index), make("d-word", { textContent: m[0] }));
        at = m.index + m[0].length;
      }
      parts.append(text.data.slice(at));
      text.replaceWith(parts);
    }
  }
  tap(e) {
    const at = (s) => e.target.closest(s);
    if (at("aside")) return;
    if (at(".opnieuw")) { localStorage.removeItem(this.key); scrollTo(0, 0); return location.reload(); }
    const play = at("[data-play]");
    if (play) return play.replaceWith(make("iframe", { src: play.dataset.play, allow: "autoplay; encrypted-media; fullscreen", allowFullscreen: true, title: play.textContent }));
    const help = at(".vraag"), path = at("d-choice a"), gap = at("d-gap:not([open])"), word = at("d-word") ?? gap?.querySelector("d-word");
    if (path) {
      e.preventDefault();
      if (!path.closest("d-choice").hasAttribute("done")) this.keep("choice", path.hash.slice(1));
    }
    if (gap) this.keep("gap", gap.id);
    if (help) return this.explain(help.previousElementSibling.textContent, { tr: help.previousElementSibling.getAttribute("tr") });
    if (!word) return (this.window.hidden = true);
    const text = word.textContent;
    this.explain(text, WORDS[text.toLowerCase()] ?? {}, word.closest("d-gap")?.getAttribute("note"));
    const under = word.getBoundingClientRect().bottom - this.window.getBoundingClientRect().top + 16;
    if (under > 0) scrollBy({ top: under, behavior: "smooth" });
  }
  keep(kind, what) {
    this.taps.push([kind, what]);
    try { localStorage.setItem(this.key, JSON.stringify(this.taps)); } catch {}
    this.apply(kind, what);
    this.show();
  }
  apply(kind, what) {
    const el = this.querySelector("#" + CSS.escape(what));
    if (!el) return;
    el.setAttribute("open", "");
    if (kind !== "choice") return;
    const path = this.querySelector(`d-choice a[href="#${what}"]`);
    path.setAttribute("chosen", "");
    path.closest("d-choice").setAttribute("done", "");
  }
  // Text after a choice (data-after), or after one path of it (data-with).
  show() {
    for (const part of this.querySelectorAll("[data-after]")) {
      const ready = this.querySelector("#" + part.dataset.after).hasAttribute("done");
      part.hidden = !(ready && (!part.dataset.with || this.querySelector("#" + part.dataset.with).hasAttribute("open")));
    }
  }
  // Turkish first, then English, then article and plural, then why the word has this form.
  explain(text, w, note) {
    const voice = VOICES[text.toLowerCase()] ?? VOICES[w.base];
    const more = [w.art && `${w.art} ${w.base ?? text.toLowerCase()}`, w.pl && `de ${w.pl}`, !w.art && w.base].filter(Boolean).join(" · ");
    const row = make("div", {}, make("b", { textContent: text, lang: "nl" }));
    if (voice) row.append(make("button", { textContent: "🔊", ariaLabel: "Luister", onclick: () => new Audio("sounds/" + voice.file).play() }));
    this.window.replaceChildren(row, make("strong", { textContent: w.tr ?? "?", lang: "tr" }));
    if (w.en) this.window.append(make("span", { textContent: w.en, lang: "en" }));
    if (more) this.window.append(make("small", { textContent: more }));
    if (note) this.window.append(make("em", { textContent: note }));
    this.window.hidden = false;
  }
  // The foot: start again, the other two pages, and the speakers with their licences.
  voices() {
    const used = new Set();
    for (const m of this.textContent.matchAll(WORD)) {
      const t = m[0].toLowerCase(), v = VOICES[t] ?? VOICES[WORDS[t]?.base];
      if (v) used.add(v);
    }
    const list = make("ol");
    for (const v of used) list.append(make("li", {}, make("a", { href: v.page, textContent: v.title }), ` · ${v.by} · `, make("a", { href: v.lic, textContent: v.name })));
    const others = [["proef-mysterie", "De rode sleutel"], ["proef-mol", "Een boot vol gaten"], ["proef-ai", "Muse: lief of gevaarlijk?"]].filter(([id]) => id !== this.id);
    this.append(make("footer", {},
      make("p", {}, ...others.flatMap(([id, name]) => [make("a", { href: id + ".html", textContent: name }), make("br")])),
      make("button", { className: "opnieuw", textContent: "Opnieuw beginnen" }),
      make("details", {}, make("summary", { textContent: "Stemmen" }), list)));
  }
}
customElements.define("d-page", DPage);
