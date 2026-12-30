// docent's parts. Every page loads this one file, so a change here changes every page, old ones too.
// The marks a page may use are listed in docs/page.md; scripts/check.mjs refuses anything else.
const WORD = /\p{L}+(?:['’-]\p{L}+)*/gu;
const ADDRESS = "docent:address"; // where taps go; put there by verbinden.html, never by a page
const load = (name) => fetch(new URL(name, import.meta.url)).then((r) => r.json());
const lists = Promise.all([load("words.json"), load("voices.json"), load("series.json")]);
const make = (tag, props = {}, ...kids) => {
  const element = Object.assign(document.createElement(tag), props);
  element.append(...kids);
  return element;
};
// Dutch with its Turkish under it, for everything that takes the reader somewhere.
const both = (nl, tr) => [make("span", { textContent: nl, lang: "nl" }), make("small", { textContent: tr, lang: "tr" })];

const ASKS = [
  ["poster", "Een poster hiervan", "Bunun posteri"],
  ["exam", "Een klein examen", "Küçük bir sınav"],
  ["more", "Meer zoals dit", "Bunun gibi bir sayfa daha"],
];

class DPage extends HTMLElement {
  async connectedCallback() {
    [this.words, this.voices, this.series] = await lists;
    this.key = "docent:" + this.id;
    this.state = { words: [], gaps: [], choices: [], asks: [], message: null, sent: null };
    try { Object.assign(this.state, JSON.parse(localStorage.getItem(this.key))); } catch {}

    this.foot();
    this.wrapWords();
    this.gaps();
    this.choices();
    this.clips();
    this.window = make("aside", { hidden: true });
    this.append(this.window);
    for (const change of ["resize", "scroll"]) visualViewport.addEventListener(change, () => this.place());

    this.show();
    this.addEventListener("click", (e) => this.tap(e));
    // Taps leave when the reader does. The next visit sends what didn't get through.
    document.addEventListener("visibilitychange", () => document.hidden && this.send());
    this.send();
    this.setAttribute("ready", "");
  }

  // Building the page

  wrapWords() {
    const walk = document.createTreeWalker(this, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walk.nextNode()) if (!walk.currentNode.parentElement.closest("d-word, a, d-clip, footer")) texts.push(walk.currentNode);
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
  // A closed gap shows the Turkish word; the Dutch opens on a tap.
  gaps() {
    this.querySelectorAll("d-gap").forEach((gap, i) => {
      gap.id = "gap-" + (i + 1);
      gap.prepend(make("span", { className: "turkish", lang: "tr", textContent: gap.getAttribute("tr") ?? this.meaning(gap.textContent).tr ?? "?" }));
    });
  }
  choices() {
    for (const a of this.querySelectorAll("d-choice a")) a.replaceChildren(...both(a.textContent, a.getAttribute("tr")));
  }
  // NTR's player may stand in a page and loads after a tap. Everything else opens on its own site.
  clips() {
    for (const clip of this.querySelectorAll("d-clip")) {
      const src = clip.getAttribute("src");
      const kids = both("▶ " + clip.textContent.trim(), clip.getAttribute("tr"));
      clip.replaceChildren(src.startsWith("https://player.ntr.nl/")
        ? make("button", { onclick: () => clip.replaceChildren(make("iframe", { src, title: clip.textContent, allow: "autoplay; encrypted-media; fullscreen", allowFullscreen: true })) }, ...kids)
        : make("a", { href: src, target: "_blank", rel: "noopener" }, ...kids));
    }
  }
  // The episodes beside this one: bram-eet-niet-2 has 1 and 3. series.json says how many there are.
  episodes() {
    const [, series, number] = this.id.match(/^(.+)-(\d+)$/) ?? [];
    return [[+number + 1, "next", "Volgende aflevering →", "Sonraki bölüm"], [number - 1, "previous", "← Vorige aflevering", "Önceki bölüm"]]
      .filter(([n]) => n >= 1 && n <= this.series[series])
      .map(([n, className, nl, tr]) => make("a", { className, href: `${series}-${n}.html` }, ...both(nl, tr)));
  }
  // Under the story: the next and the previous episode, the three buttons, start again, and the speakers with their licences.
  foot() {
    const used = new Set();
    for (const m of this.textContent.matchAll(WORD)) {
      const voice = this.voice(m[0]);
      if (voice) used.add(voice);
    }
    const speakers = [...used].map((v) => make("li", {}, make("a", { href: v.page, textContent: v.title }), ` · ${v.by} · `, make("a", { href: v.lic, textContent: v.name })));
    this.status = make("p", { className: "status", lang: "tr" });
    const episodes = this.episodes();
    this.end = make("section", { className: "end", hidden: true },
      ...(episodes.length ? [make("nav", {}, ...episodes)] : []),
      ...ASKS.map(([id, nl, tr]) => make("button", { value: id }, ...both(nl, tr))),
      this.status,
      make("button", { className: "again" }, ...both("Opnieuw beginnen", "Baştan başla")));
    this.append(make("footer", {}, this.end));
    if (speakers.length) this.lastChild.append(make("details", {}, make("summary", { textContent: "Stemmen" }), make("ol", {}, ...speakers)));
  }

  // Tapping

  tap(e) {
    const at = (selector) => e.target.closest(selector);
    if (at("aside, d-clip, details")) return;
    if (at(".again")) return this.again();
    const path = at("d-choice a"), ask = at(".end button"), gap = at("d-gap:not([open])");
    const word = at("d-word") ?? gap?.querySelector("d-word");
    if (path) {
      e.preventDefault();
      if (!path.closest("d-choice[done]")) this.keep("choices", path.hash.slice(1));
    }
    if (ask) { this.keep("asks", ask.value); this.send(); }
    if (gap) this.keep("gaps", gap.id);
    if (!word) return (this.window.hidden = true);
    if (!gap) this.keep("words", word.textContent.toLowerCase());
    this.explain(word);
  }
  // Each word, gap, choice and button counts once.
  keep(kind, what) {
    if (this.state[kind].includes(what)) return;
    this.state[kind].push(what);
    this.save();
    this.show();
    if (kind === "choices" && !this.end.hidden) this.send();
  }
  save() {
    try { localStorage.setItem(this.key, JSON.stringify(this.state)); } catch {}
  }
  again() {
    localStorage.removeItem(this.key);
    this.state.sent = this.report(); // so that leaving sends nothing
    scrollTo(0, 0);
    location.reload();
  }
  // Puts the page in the state that was kept: what is open, chosen and finished.
  show() {
    const { gaps, choices, asks } = this.state;
    for (const gap of this.querySelectorAll("d-gap")) gap.toggleAttribute("open", gaps.includes(gap.id));
    for (const scene of this.querySelectorAll("d-scene")) scene.toggleAttribute("open", choices.includes(scene.id));
    for (const a of this.querySelectorAll("d-choice a")) a.toggleAttribute("chosen", choices.includes(a.hash.slice(1)));
    for (const choice of this.querySelectorAll("d-choice")) choice.toggleAttribute("done", !!choice.querySelector("[chosen]"));
    for (const then of this.querySelectorAll("d-then")) then.toggleAttribute("open", this.querySelector("#" + CSS.escape(then.getAttribute("after"))).hasAttribute("done"));
    const waiting = [...this.querySelectorAll("d-choice:not([done])")].some((c) => !c.closest("d-scene:not([open]), d-then:not([open])"));
    this.end.hidden = waiting;
    for (const button of this.end.querySelectorAll("[value]")) button.toggleAttribute("chosen", asks.includes(button.value));
    this.tell();
  }

  // The word window: Turkish first, then English, article and plural, then why the word has this form.

  meaning(text) { return this.words[text.trim().toLowerCase()] ?? {}; }
  voice(text) { return this.voices[text.toLowerCase()] ?? this.voices[this.meaning(text).base]; }
  explain(word) {
    const text = word.textContent, w = { ...this.meaning(text) };
    if (word.hasAttribute("tr")) Object.assign(w, { tr: word.getAttribute("tr"), en: word.getAttribute("en"), art: null, pl: null, base: null });
    const voice = this.voice(text), note = word.closest("[note]")?.getAttribute("note");
    const more = [w.art && `${w.art} ${w.base ?? text.toLowerCase()}`, w.pl && `de ${w.pl}`, !w.art && w.base].filter(Boolean).join(" · ");
    const row = make("div", {}, make("b", { textContent: text, lang: "nl" }));
    if (voice) row.append(make("button", { textContent: "🔊", ariaLabel: "Dinle", onclick: () => new Audio(new URL("../sounds/" + voice.file, import.meta.url)).play() }));
    this.window.replaceChildren(row, make("strong", { textContent: w.tr ?? "?", lang: "tr" }));
    if (w.en) this.window.append(make("span", { textContent: w.en, lang: "en" }));
    if (more) this.window.append(make("small", { textContent: more, lang: "nl" }));
    if (note) this.window.append(make("em", { textContent: note, lang: "tr" }));
    this.window.hidden = false;
    this.place();
    const covered = word.getBoundingClientRect().bottom + 16 - this.window.getBoundingClientRect().top;
    if (covered > 0) scrollBy({ top: covered, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  // A zoomed phone shows only a part of the page, and "fixed" keeps to the whole. So then the window
  // goes to the bottom of the part in sight, in its usual size.
  place() {
    const { width, height, offsetLeft, offsetTop } = visualViewport, whole = document.documentElement.clientWidth;
    this.window.style = whole / width < 1.01 ? "" : `inset: 0 auto auto 0; width: ${whole}px; transform-origin: 0 0;
      transform: translate(${offsetLeft}px, ${offsetTop + height}px) scale(${width / whole}) translateY(-100%)`;
  }

  // Sending: one Discord message per page. The first tap makes it, later taps change it.

  report() {
    const { words, gaps, choices, asks } = this.state;
    if (!words.length && !gaps.length && !choices.length && !asks.length) return null;
    const opened = gaps.map((id) => this.querySelector("#" + id + " d-word")?.textContent.toLowerCase());
    const closed = [...this.querySelectorAll("d-gap:not([open])")].filter((gap) => !gap.closest("d-scene:not([open]), d-then:not([open])"));
    return JSON.stringify({
      page: this.id, done: !this.end.hidden, words, gaps: opened,
      closed: closed.map((gap) => gap.querySelector("d-word").textContent.toLowerCase()), choices, asks,
    });
  }
  send() {
    this.sending = (this.sending ?? Promise.resolve()).then(() => this.post()).catch(() => {}).then(() => this.tell());
  }
  async post() {
    const to = localStorage.getItem(ADDRESS), content = this.report();
    if (!to || !content || content === this.state.sent) return;
    const put = (message) => fetch(message ? `${to}/messages/${message}` : `${to}?wait=true`, {
      method: message ? "PATCH" : "POST", keepalive: true,
      headers: { "content-type": "application/json" }, body: JSON.stringify({ content }),
    });
    let answer = await put(this.state.message);
    if (answer.status === 404 && this.state.message) answer = await put(); // the message was deleted
    if (!answer.ok) return;
    this.state.message = (await answer.json()).id;
    this.state.sent = content;
    this.save();
  }
  // Says whether docent has the taps. A reader without the private link sees something only after asking.
  tell() {
    const to = localStorage.getItem(ADDRESS), sent = this.state.sent === this.report();
    this.status.textContent = to ? (sent ? "✓ docent aldı" : "docent'e gönderiliyor…") : this.state.asks.length ? "Bu cihaz docent'e bağlı değil." : "";
  }
}
customElements.define("d-page", DPage);
