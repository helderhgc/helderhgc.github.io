/* LIDDEC · optional background music for the simulator page.
   Adds a "♪" button to the site header (play / pause, volume, the music's credit and selection criteria)
   and a credit line to the footer. The music never starts by itself: the reader chooses to play it.
   Not shown while the video recorder runs (?tour=rec): the video gets the music as its own audio track.
   The music, its credit and its selection criteria come from window.LIDDEC_BGM (set by the page);
   default: Für Elise (L. van Beethoven), recording by V. Gao (2006), public domain (CC0). */
(() => {
  "use strict";
  if (/[?&]tour=rec\b/.test(location.search)) return;
  // Each page may set window.LIDDEC_BGM = { file, key, en: {...}, pt: {...} } before loading this script;
  // without it, the defaults below (Für Elise) are used.
  const DEF = {
    file: "music/furelise_beethoven_CC0_gaodifan_2006.mp3", key: "liddec.bgm.volume",
    en: { work: "<b>Für Elise</b> (Bagatelle in A minor, WoO 59), by Ludwig van Beethoven. Piano recording by V. Gao (2006), Wikimedia Commons.",
          crit: "<b>Selection criteria:</b> a public-domain recording (CC0), so the CC BY 4.0 license of this material does not change; a calm, well-known piece for solo piano that does not compete with reading; low, adjustable volume, and off until you choose to play it.",
          foot: "♪ Optional background music (♪ button at the top): <i>Für Elise</i>, L. van Beethoven, piano recording by V. Gao (2006), Wikimedia Commons, public domain (CC0). Chosen because it is in the public domain and is a calm piece for solo piano that does not compete with reading." },
    pt: { work: "<b>Für Elise</b> (Bagatela em lá menor, WoO 59), de Ludwig van Beethoven. Gravação ao piano de V. Gao (2006), Wikimedia Commons.",
          crit: "<b>Critérios de escolha:</b> gravação em domínio público (CC0), para não alterar a licença CC BY 4.0 deste material; peça calma e conhecida, para piano solo, que não compete com a leitura; volume baixo e ajustável, e desligada até você escolher tocar.",
          foot: "♪ Música de fundo opcional (botão ♪ no topo): <i>Für Elise</i>, L. van Beethoven, gravação ao piano de V. Gao (2006), Wikimedia Commons, domínio público (CC0). Escolhida por estar em domínio público e ser uma peça calma para piano solo, que não compete com a leitura." } };
  const CFG = window.LIDDEC_BGM || DEF;
  const FILE = CFG.file, KEY = CFG.key || "liddec.bgm.volume";
  const T = {
    en: Object.assign({ btn: "♪ Music", head: "Background music (optional)", play: "▶ Play", pause: "❚❚ Pause", vol: "Volume" }, CFG.en),
    pt: Object.assign({ btn: "♪ Música", head: "Música de fundo (opcional)", play: "▶ Tocar", pause: "❚❚ Pausar", vol: "Volume" }, CFG.pt) };
  const lang = () => (document.documentElement.lang || "en").indexOf("pt") === 0 ? "pt" : "en";

  const css = `
  .bgm { position: relative; display: inline-flex; }
  .bgm-panel { position: absolute; right: 0; top: calc(100% + 8px); z-index: 50; width: 330px; background: #fff; color: #1d2433;
               border: 1px solid #c9d3ea; border-radius: 12px; box-shadow: 0 10px 28px rgba(11,31,77,.25); padding: 12px 14px;
               font: 13px/1.45 Arial, Helvetica, sans-serif; text-align: left; }
  .bgm-panel[hidden] { display: none; }
  .bgm-panel h3 { margin: 0 0 8px; font-size: 13px; color: #0B1F4D; letter-spacing: .02em; }
  .bgm-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
  .bgm-row button { font: 700 13px Arial, Helvetica, sans-serif; color: #fff; background: #0B1F4D; border: 0; border-radius: 8px;
                    padding: 6px 12px; cursor: pointer; min-width: 92px; }
  .bgm-row input[type=range] { flex: 1; accent-color: #0B1F4D; }
  .bgm-row output { width: 38px; text-align: right; font-variant-numeric: tabular-nums; color: #4a5672; }
  header.site-header .bgm-panel p { margin: 6px 0 0; color: #2b3550; font-size: 13px; }
  header.site-header .bgm-panel b { color: #0B1F4D; }
  .bgm-btn[aria-pressed="true"] { background: #FFD75A !important; color: #0B1F4D !important; border-color: #FFD75A !important; }
  footer.site-footer p.bgm-foot { font-size: 12px; color: #5a6680; margin-top: 10px; }`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const audio = new Audio(FILE); audio.loop = true; audio.preload = "none";
  let vol = parseFloat(localStorage.getItem(KEY)); if (!(vol >= 0 && vol <= 1)) vol = 0.25;
  audio.volume = vol;

  const wrap = document.createElement("div"); wrap.className = "bgm";
  wrap.innerHTML = `<button type="button" class="lang bgm-btn" aria-haspopup="true" aria-expanded="false" aria-pressed="false"></button>
    <div class="bgm-panel" hidden role="dialog"><h3></h3>
      <div class="bgm-row"><button type="button" class="bgm-play"></button></div>
      <div class="bgm-row"><label class="bgm-vl"></label><input type="range" min="0" max="100" step="1" class="bgm-vol"><output></output></div>
      <p class="bgm-work"></p><p class="bgm-crit"></p></div>`;
  const header = document.querySelector("header.site-header");
  const anchor = document.getElementById("langToggle") || document.querySelector("header.site-header #lang");
  if (header) header.insertBefore(wrap, anchor || null);
  const btn = wrap.querySelector(".bgm-btn"), panel = wrap.querySelector(".bgm-panel"), play = wrap.querySelector(".bgm-play"),
        range = wrap.querySelector(".bgm-vol"), out = wrap.querySelector("output");
  range.value = Math.round(vol * 100);
  const foot = document.createElement("p"); foot.className = "bgm-foot";
  const footer = document.querySelector("footer.site-footer"); if (footer) footer.appendChild(foot);

  function render() {
    const L = T[lang()];
    btn.textContent = L.btn; btn.title = L.head; btn.setAttribute("aria-label", L.head); btn.setAttribute("aria-pressed", !audio.paused);
    panel.querySelector("h3").textContent = L.head; play.textContent = audio.paused ? L.play : L.pause;
    wrap.querySelector(".bgm-vl").textContent = L.vol; out.textContent = range.value + "%";
    wrap.querySelector(".bgm-work").innerHTML = L.work; wrap.querySelector(".bgm-crit").innerHTML = L.crit; foot.innerHTML = L.foot;
  }
  btn.onclick = (e) => { e.stopPropagation(); panel.hidden = !panel.hidden; btn.setAttribute("aria-expanded", !panel.hidden); };
  document.addEventListener("click", (e) => { if (!wrap.contains(e.target)) { panel.hidden = true; btn.setAttribute("aria-expanded", false); } });
  play.onclick = () => { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); };
  audio.addEventListener("play", render); audio.addEventListener("pause", render);
  range.oninput = () => { audio.volume = range.value / 100; localStorage.setItem(KEY, audio.volume); out.textContent = range.value + "%"; };
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  render();
})();
