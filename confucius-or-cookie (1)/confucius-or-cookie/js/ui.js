/* run once the 3D world is ready, even if it became ready before this file loaded */
function whenWorld(fn) { if (window.WORLD) fn(); else addEventListener("worldready", fn, { once: true }); }
/* ui.js — hovering, clicking, the panels, the explore list, and moving between rooms. */
whenWorld(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = $("gl"), tip = $("tip");

  const LABEL = {
    box: "Giant takeout box: the quiz", cat: "Waving lucky cat", calendar: "History wall", kitchen: "Kitchen door: the back office",
    menu: "Menu board: the analysis", register: "Register: your receipt", table: "Confucius and Lao Zi at dinner", painting: "The painting: step inside",
    shelf: "Bamboo library", desk: "Writing desk", scroll: "Hanging scroll", pine: "Pine by the window", ox: "Lao Zi's ox", vessel: "Bronze ritual vessel", gate: "Moon gate: back to the restaurant"
  };
  const ROOMS = { restaurant: "Golden Lucky Kitchen", study: "The philosopher's study" };
  const COUNTED = ["box", "cat", "calendar", "kitchen", "menu", "register", "table", "shelf", "desk", "scroll", "pine", "ox", "vessel"];
  const seen = new Set();
  function markSeen(id) {
    if (!COUNTED.includes(id) || seen.has(id)) return;
    seen.add(id); WORLD.visited(id);
    $("explored").textContent = `Explored ${seen.size} of ${COUNTED.length}`;
  }
  window.UI = { markSeen, open: (id) => open(id) };

  // the welcome slip (its button is wired up at the bottom of this file, so it works even before 3D loads)
  const welcome = $("welcome");
  window.afterWelcome = () => {
    if (WORLD.noGL) { $("list-btn").click(); return; }
    if (WORLD.canPan) $("world-hint").textContent = "Drag to look around. Tap anything with a gold marker";
    $("world-hint").hidden = false; setTimeout(() => $("world-hint").classList.add("fade"), 6000);
  };
  if (welcome.hidden) afterWelcome();

  /* ---------- hover + click on the 3D scene ---------- */
  let down = null;
  let last = null;
  canvas.addEventListener("pointermove", (e) => {
    if (!document.body.classList.contains("is-world") || isOpen()) return;
    if (down && last && WORLD.canPan) { WORLD.panBy(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return; }
    const id = WORLD.pickAt(e.clientX, e.clientY);
    WORLD.hover(id);
    canvas.style.cursor = id ? "pointer" : "default";
    if (id && e.pointerType === "mouse") { tip.hidden = false; tip.textContent = LABEL[id]; tip.style.left = e.clientX + 16 + "px"; tip.style.top = e.clientY + 14 + "px"; }
    else tip.hidden = true;
  });
  canvas.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; last = [e.clientX, e.clientY]; moved = false; });
  canvas.addEventListener("pointerup", (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) moved = true; setTimeout(() => { down = null; last = null; }, 0); });
  // plain click works for mouse, trackpad and touch alike
  canvas.addEventListener("click", (e) => {
    if (moved || isOpen()) { moved = false; return; }
    const id = WORLD.pickAt(e.clientX, e.clientY);
    tip.hidden = true;
    if (id) open(id);
  });
  let moved = false;

  /* ---------- panels ---------- */
  const panel = $("panel"), scrim = $("scrim");
  let lastFocus = null;
  const isOpen = () => !panel.hidden || !$("quiz").hidden || !welcome.hidden;
  function showPanel(kicker, title, html, cls) {
    lastFocus = document.activeElement;
    $("panel-kicker").textContent = kicker; $("panel-title").textContent = title;
    $("panel-body").innerHTML = html; $("panel-body").scrollTop = 0;
    panel.className = "panel " + (cls || "");
    panel.hidden = false; scrim.hidden = false;
    requestAnimationFrame(() => panel.classList.add("in"));
    WORLD.hover(null); tip.hidden = true;
    $("panel-close").focus({ preventScroll: true });
  }
  function closePanel() {
    if (panel.hidden) return;
    panel.classList.remove("in"); scrim.hidden = true;
    setTimeout(() => { panel.hidden = true; }, reduce ? 0 : 260);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  $("panel-close").addEventListener("click", closePanel);
  scrim.addEventListener("click", closePanel);
  addEventListener("keydown", (e) => { if (e.key === "Escape") { if (!$("quiz").hidden) $("quiz-close").click(); else closePanel(); } });

  function open(id) {
    if (id === "box") { markSeen(id); return window.QUIZ.open(); }
    const c = CONTENT[id];
    if (c.portal) { markSeen(id); return travel(c.portal); }
    const cls = [c.wide && "wide", c.scholar ? "scholar" : "diner", c.receipt && "receipt", c.menu && "menu"].filter(Boolean).join(" ");
    if (c.dialog) showPanel(c.kicker, c.title, dinnerHTML(c), cls + " wide");
    else showPanel(c.kicker, c.title, c.html, cls);
    if ($("wall-mount")) mountWall($("wall-mount"));
    if ($("menu-mount")) mountMenu($("menu-mount"));
    if ($("receipt-mount")) mountReceipt($("receipt-mount"));
    if ($("library-mount")) mountLibrary($("library-mount"));
    if (c.dialog) bindDinner(c);
    markSeen(id);
  }

  /* ---------- moving between rooms (the painting and the moon gate) ---------- */
  function travel(to) {
    closePanel();
    const ink = $("ink"), from = WORLD.current;
    const at = WORLD.screenOf(from === "restaurant" ? "painting" : "gate");
    ink.style.setProperty("--x", at.x + "px"); ink.style.setProperty("--y", at.y + "px");
    ink.className = "ink on " + (to === "study" ? "wash" : "red");
    setTimeout(() => {
      WORLD.setScene(to);
      $("room-name").textContent = ROOMS[to];
      document.body.dataset.room = to;
      ink.className = "ink off " + (to === "study" ? "wash" : "red");
    }, reduce ? 0 : 700);
  }

  /* ---------- explore list + about ---------- */
  $("list-btn").addEventListener("click", () => {
    const here = WORLD.current === "study" ? "study" : "restaurant";
    const list = (room) => WORLD.ids[room].map((id) => `<li><button class="list-item${seen.has(id) ? " seen" : ""}" data-go="${id}" data-room="${room}">${esc(LABEL[id])}${seen.has(id) ? " <span>seen</span>" : ""}</button></li>`).join("");
    showPanel("Everything you can click", "Things to explore",
      `${WORLD.noGL ? `<p class="aside">Your browser couldn't start the 3D view (WebGL may be turned off or blocked), so here's everything in the two rooms as a list. Turning on hardware acceleration in your browser settings usually brings the 3D rooms back.<br><small>Technical detail: ${esc(WORLD.error || "unknown")}</small></p>` : ""}<p>Click objects in the room, or use this list. Gold markers float over the things you haven't opened yet.</p>
       <h3>${esc(ROOMS.restaurant)}</h3><ul class="explore">${list("restaurant")}</ul>
       <h3>${esc(ROOMS.study)}</h3><ul class="explore">${list("study")}</ul>`, here === "study" ? "scholar" : "diner");
    $("panel-body").querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.go, room = b.dataset.room;
      closePanel();
      if (room !== WORLD.current && !CONTENT[id]?.portal) { travel(room); setTimeout(() => open(id), reduce ? 50 : 1100); }
      else setTimeout(() => open(id), reduce ? 0 : 280);
    }));
  });
  $("about-btn").addEventListener("click", () => showPanel("About this project", "Confucius or Cookie?", ABOUT, "diner wide"));

  /* ---------- dinner with Confucius and Lao Zi ---------- */
  function dinnerHTML(c) {
    return `<p class="dinner-intro">${c.intro}</p>
      <p class="label">Hand them a fortune</p>
      <div class="hand">${c.rounds.map((r, i) => `<button class="hand-slip" data-r="${i}">${esc(r.fortune)}</button>`).join("")}</div>
      <div class="convo" id="convo" aria-live="polite"></div>`;
  }
  function bindDinner(c) {
    const convo = $("convo");
    $("panel-body").querySelectorAll(".hand-slip").forEach((b) => b.addEventListener("click", () => {
      $("panel-body").querySelectorAll(".hand-slip").forEach((x) => x.classList.toggle("on", x === b));
      const r = c.rounds[+b.dataset.r];
      convo.innerHTML = `
        <div class="said you"><span class="who">You</span><div class="bubble slipb">${esc(r.fortune)}</div></div>
        <div class="said kong"><span class="who mk" lang="zh-Hant">孔</span><div class="bubble"><p class="name">Confucius</p><p>“${esc(r.kong.q)}”</p><p class="ref">${esc(r.kong.ref)}, trans. Legge</p></div></div>
        <div class="said lao"><span class="who mk" lang="zh-Hant">老</span><div class="bubble"><p class="name">Lao Zi</p><p>“${esc(r.lao.q)}”</p><p class="ref">${esc(r.lao.ref)}, trans. Legge</p></div></div>
        <div class="said note"><div class="bubble">${esc(r.note)}</div></div>`;
      convo.querySelectorAll(".said").forEach((el, i) => (el.style.animationDelay = (reduce ? 0 : i * 0.45) + "s"));
      convo.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    }));
  }

  /* ---------- the back office: wall of 244 fortunes ---------- */
  function mountWall(el) {
    const TYPE = { p: "Prophecy", c: "Compliment", a: "Advice", w: "Wisdom", o: "Other" };
    const DESC = { p: "predicts your future", c: "praises you", a: "tells you what to do", w: "a general saying", o: "a joke or an ad" };
    const F = [
      { id: "all", label: "All 244", test: () => true },
      ...Object.keys(TYPE).map((k) => ({ id: k, label: TYPE[k], test: (f) => f[1] === k })),
      { id: "you", label: "Says \"you\"", test: (f) => /\b(you|your|yours|yourself)\b/i.test(f[0]) },
      { id: "will", label: "Says \"will\"", test: (f) => /\bwill\b/i.test(f[0]) },
      { id: "succ", label: "Success or money", test: (f) => /succe|money|wealth|rich|prosper|business|profit|fortune/i.test(f[0]) },
      { id: "love", label: "Love, heart, friends", test: (f) => /\blov|heart|friend/i.test(f[0]) },
      { id: "hewho", label: "\"He who…\"", test: (f) => /\bhe who\b/i.test(f[0]) }
    ];
    el.innerHTML = `<div class="chips">${F.map((f) => `<button class="chip" data-f="${f.id}" aria-pressed="${f.id === "all"}">${esc(f.label)}</button>`).join("")}</div>
      <p class="wall-count" id="wall-count"></p>
      <div class="wall-wrap"><div class="wall" id="wall">${FORTUNES.map((f, n) => `<button data-n="${n}" aria-label="${esc(f[0])}"></button>`).join("")}</div>
      <p class="reader" id="reader">Tap a slip to read it.</p></div>`;
    const tiles = [...el.querySelectorAll(".wall button")], reader = el.querySelector("#reader"), count = el.querySelector("#wall-count");
    const read = (n) => { tiles.forEach((t, k) => t.classList.toggle("sel", k === n)); reader.innerHTML = `${esc(FORTUNES[n][0])}<small>${TYPE[FORTUNES[n][1]]}: ${DESC[FORTUNES[n][1]]}</small>`; };
    function apply(id) {
      const f = F.find((x) => x.id === id); let n = 0;
      FORTUNES.forEach((row, k) => { const hit = f.test(row); tiles[k].classList.toggle("dim", !hit); if (hit) n++; });
      el.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.f === id));
      count.innerHTML = id === "all" ? "<b>244</b> fortunes" : `<b>${n}</b> of 244 (${Math.round(n / 2.44)}%) match "${esc(f.label.replace(/"/g, ""))}"`;
      const first = FORTUNES.findIndex((r) => f.test(r)); if (id !== "all" && first >= 0) read(first);
    }
    el.querySelector(".chips").addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (c) apply(c.dataset.f); });
    el.querySelector(".wall").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) read(+b.dataset.n); });
    el.querySelector(".wall").addEventListener("mouseover", (e) => { const b = e.target.closest("button"); if (b && matchMedia("(hover: hover)").matches) read(+b.dataset.n); });
    apply("all");
  }

  /* ---------- the menu board: the analysis ---------- */
  function bars(key) {
    const v = COMPARE[key], max = Math.max(v.fortunes, v.analects, v.daodejing) || 1;
    const row = (cls, name, val) => `<div class="b ${cls}"><span class="bn">${name}</span><i style="--w:${(val / max) * 100}%"></i><span class="bv">${val}</span></div>`;
    return `<div class="bars">${row("f", "Fortunes", v.fortunes)}${row("a", "Analects", v.analects)}${row("d", "Daodejing", v.daodejing)}</div>`;
  }
  function mountMenu(el) {
    const counts = FORTUNES.reduce((a, f) => ((a[f[1]] = (a[f[1]] || 0) + 1), a), {});
    el.innerHTML = `
      <p class="menu-lede">I compared all 244 fortunes with the <b>complete</b> Legge translations of the <i>Analects</i> (28,242 words) and the <i>Daodejing</i> (10,378 words), counting how often each kind of word appears per 1,000 words. Here's what's being served.</p>
      <ol class="dishes">
        <li><h3>The "You" Special</h3><p class="desc">Who are they talking to?</p>${bars("you")}
          <p>Fortunes say "you" <b>10 times</b> as often as the <i>Analects</i> and more than <b>150 times</b> as often as the <i>Daodejing</i>. Flip it around and the <i>Analects</i> uses "I," "me" and "my" eight times as often as the fortunes (18.7 vs 2.2 per 1,000). That's Confucius talking about himself and his students. A fortune is always about the reader.</p></li>
        <li><h3>Fried Futures</h3><p class="desc">"Will" = a promise about tomorrow</p>${bars("will")}
          <p>Fortunes use "will" about four times as often. Prophecy is one of the four jobs Yin and Miike found fortunes doing: the cookie <b>predicts</b>. The classics almost never predict anything about the reader. They describe how a good person lives now.</p></li>
        <li><h3>Success Combo</h3><p class="desc">with a side of money, heart and dreams</p>${bars("success")}${bars("money / wealth / rich")}
          <p>"Success" is <b>16 times</b> more common in fortunes, and "dream" and "heart" barely exist in the classics (0 and 2 uses in the <i>Analects</i>). This matches Yin and Miike: fortunes define "fortune" mostly as money, prosperity and romance.</p></li>
        <li class="missing"><h3>Sold out: Virtue, Ritual, Government</h3><p class="desc">The classics' main courses, missing from the cookie</p>${bars("virtue")}${bars("ritual / propriety")}${bars("ruler / government")}
          <p>Rulers, princes and states come up about <b>7 times per 1,000 words</b> in both texts, and <b>never</b> in the fortunes. Confucius and Lao Zi wrote for people responsible for families and states. Fortunes are written for one person's day.</p></li>
        <li><h3>House Recipe: "He who…"</h3><p class="desc">Where the "Confucius say" voice comes from</p>
          <div class="trio"><div><b>49</b><span>times in Legge's <i>Daodejing</i></span></div><div><b>16</b><span>times in Legge's <i>Analects</i></span></div><div><b>2</b><span>times in all 244 fortunes</span></div></div>
          <p>The "He who…" style that American jokes and fortunes imitate comes from Victorian <b>English</b> translations, mostly of Lao Zi. In Chinese, a line like 知者不言 is just four characters: "knower not speak." The "ancient" voice was invented in English.</p></li>
        <li><h3>Imported Ingredients</h3><p class="desc">"Ancient Chinese wisdom" from somewhere else</p>
          <ul class="imports">
            <li><q>The heart has its reasons, which the reasons dos not know.</q><span>Blaise Pascal, French, 1600s</span></li>
            <li><q>Genius is one percent inspiration and ninety-nine percent perspiration.</q><span>usually credited to Thomas Edison</span></li>
            <li><q>Do onto others as you wish others do onto you.</q><span>the Golden Rule, from the Bible</span></li>
            <li><q>Three can keep a secret if you get rid of two.</q><span>Ben Franklin, <i>Poor Richard's Almanack</i></span></li>
            <li><q>An inch of time is an inch of gold.</q><span>a real Chinese saying (一寸光陰一寸金), but not from Confucius or Lao Zi</span></li>
            <li><q>If you chase two rabbits both will escape.</q><span>a proverb in many languages, including Japanese</span></li>
          </ul>
          <p>These are copied exactly from the dataset, typos included.</p></li>
        <li><h3>The Four Flavors</h3><p class="desc">Yin and Miike's four types of fortune, in my 244</p>
          <div class="flavors">${[["w", "Wisdom"], ["a", "Advice"], ["p", "Prophecy"], ["c", "Compliment"], ["o", "Other"]].map(([k, n]) => `<div class="fl"><span class="fn">${n}</span><i style="--w:${counts[k] / 2.44}%"></i><span class="fv2">${counts[k]}</span></div>`).join("")}</div>
          <p>My collection leans more toward "wisdom" (48%) than Yin and Miike's (15% of 595), probably because whoever saved these fortunes kept the quotable ones. Even so, about half of mine still predict, praise or advise "you." AI did the first sort, and I corrected about 40 by hand.</p></li>
      </ol>
      <div class="chef"><p class="chef-h">Chef's note</p>
        <p>Yin and Miike call fortune cookie sayings a "hybridized" text, a fusion of the American Dream and Chinese upward mobility. My counts back that up and add one thing: the parts that sound most Chinese, the "He who…" voice, the short balanced lines and the nature images, mostly come from <b>English translations</b>. The parts that are actually Confucian or Daoist, like virtue, ritual, the Way and responsibility for others, are exactly what's missing.</p></div>`;
  }

  /* ---------- the register: your receipt + my conclusions ---------- */
  function mountReceipt(el) {
    const R = window.QUIZ_RESULTS;
    const lines = R ? R.map((r) => `<div class="rl"><span>${r.ok ? "✓" : "✗"} ${esc(r.q.length > 34 ? r.q.slice(0, 32) + "…" : r.q)}</span><span>${r.kind === "phil" ? (r.src.startsWith("Analects") ? "孔" : "老") : "餅"}</span></div>`).join("") : `<p class="none">No order yet. Reach into the takeout box on the counter and crack some cookies first.</p>`;
    const score = R ? R.filter((r) => r.ok).length : 0;
    el.innerHTML = `<div class="paper-receipt">
      <p class="rc-h">GOLDEN LUCKY KITCHEN</p><p class="rc-s">Table 1 · Guest check</p><div class="rc-rule"></div>
      ${lines}
      <div class="rc-rule"></div>
      <div class="rl total"><span>Correct</span><span>${R ? score + " / " + R.length : "—"}</span></div>
      <div class="rc-rule"></div>
      <p class="rc-k">What I learned</p>
      <p>I started this project thinking fortune cookies were watered-down Chinese philosophy. Now I think they aren't Chinese philosophy at all. They're an American product: a Japanese cracker, baked by Chinese American companies, filled with sayings about success, luck and "you," and written in the voice of a Victorian translator.</p>
      <p>The quiz shows why the packaging works. Short, vague lines are hard to place from either side, because Legge's English already sounds like a fortune. But once you read the full passages, the difference is clear. Confucius and Lao Zi were talking about character, community and how to govern. The fortunes promise one reader a better week.</p>
      <p>What stays with me is how much history the cookie hides. It became "Chinese" because Japanese American bakers were locked up during World War II. The "ancient wisdom" is less than a hundred years old in its current form, and most of it was written in New York.</p>
      <div class="rc-rule"></div>
      <p class="rc-thanks">THANK YOU · COME AGAIN</p>
      <p class="rc-lucky">Lucky numbers 551 479 1878 1942 244</p>
    </div>`;
  }

  /* ---------- the bamboo library ---------- */
  function mountLibrary(el) {
    const strips = (zh) => zh.replace(/[,，;；。、:：!！?？]/g, " ").split(" ").filter(Boolean).map((s) => `<span>${esc(s)}</span>`).join("");
    el.innerHTML = `<div class="books">${POOL.filter((q) => q.kind === "phil").map((q) => `
      <details class="book-item"><summary><span class="vert" lang="zh-Hant">${strips(q.zh)}</span><span class="bt"><b>${esc(q.src)}</b><i>${esc(q.q.length > 70 ? q.q.slice(0, 68) + "…" : q.q)}</i></span></summary>
        <div class="bd"><p class="py">${esc(q.py)}</p><p class="fullq">“${esc(q.full || q.q)}”</p>
        <p class="termline"><b lang="zh-Hant">${esc(q.term[0])}</b> <i>${esc(q.term[1])}</i>: ${esc(q.term[2])}</p><p>${esc(q.note)}</p>
        <p class="asfortune"><span>If it were a fortune (my rewrite):</span> ${esc(q.fv)}</p></div></details>`).join("")}</div>`;
  }
});

/* The welcome button works right away, even while the 3D scene is still loading. */
(function () {
  const welcome = document.getElementById("welcome"), btn = document.getElementById("enter");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  btn.focus({ preventScroll: true });
  btn.addEventListener("click", () => {
    welcome.classList.add("out");
    setTimeout(() => {
      welcome.hidden = true;
      if (window.afterWelcome) window.afterWelcome();
    }, reduce ? 0 : 450);
  });
})();
