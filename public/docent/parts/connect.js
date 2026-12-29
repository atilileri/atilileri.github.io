// verbinden.html: keeps the taps' Discord address in this browser. The address comes from a paste or
// from the private link, verbinden.html#<id>/<token>. What stands after # is never sent to a server.
const ADDRESS = "docent:address";
const HOOK = /(\d{17,20}\/[\w-]{60,})\/?\s*$/;
const byId = (id) => document.getElementById(id);
const status = byId("status"), field = byId("address"), copy = byId("copy");
const kept = () => localStorage.getItem(ADDRESS)?.match(HOOK)?.[1];

function show(text) {
  status.textContent = text ?? (kept() ? "✓ Bu cihaz docent'e bağlı." : "Bu cihaz docent'e bağlı değil.");
  copy.hidden = !kept();
}
async function connect(text) {
  const key = text.match(HOOK)?.[1];
  if (!key) return show("Bu bir webhook adresi değil.");
  const to = "https://discord.com/api/webhooks/" + key;
  show("Deneniyor…");
  try {
    const answer = await fetch(to);
    if (!answer.ok) return show("Discord bu adresi tanımıyor.");
  } catch { return show("Discord'a ulaşılamadı. Tekrar dene."); }
  localStorage.setItem(ADDRESS, to);
  field.value = "";
  show();
}
document.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); connect(field.value); });
copy.addEventListener("click", async () => {
  await navigator.clipboard.writeText(location.origin + location.pathname + "#" + kept());
  show("✓ Link kopyalandı. Diğer cihazda aç. Kimseyle paylaşma.");
});
const link = location.hash.slice(1);
history.replaceState(null, "", location.pathname); // the key doesn't stay in the address bar
show();
if (link) connect(link);
