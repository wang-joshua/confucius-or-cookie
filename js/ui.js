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
    gumball: "Fortune machine: get a fortune", bamboo: "Lucky bamboo",
    shelf: "Bamboo library", desk: "Writing desk", scroll: "Hanging scroll", pine: "Pine by the window", ox: "Lao Zi's ox", vessel: "Bronze ritual vessel",
    legge: "James Legge's books", gate: "Moon gate: back to the restaurant"
  };
  const ROOMS = { restaurant: "Golden Lucky Kitchen", study: "The philosopher's study" };
  const COUNTED = ["box", "table", "menu", "kitchen", "calendar", "cat", "register", "gumball", "bamboo", "painting",
    "shelf", "desk", "scroll", "pine", "legge", "vessel", "ox", "gate"];
  const seen = new Set();
  function markSeen(id) {
    if (!COUNTED.includes(id) || seen.has(id)) return;
    seen.add(id); WORLD.visited(id);
    $("explored").textContent = `Explored ${seen.size} of ${COUNTED.length}`;
  }
  window.UI = { markSeen, open: (id) => open(id) };
  $("explored").textContent = `Explored 0 of ${COUNTED.length}`;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));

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
  const isOpen = () => !panel.hidden || !$("quiz").hidden || !welcome.hidden || (typeof gb !== "undefined" && !gb.hidden) || traveling;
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
    if (c.special === "gumball") { markSeen(id); return gumball(); }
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

  /* ---------- moving between rooms: zoom into the painting / through the moon gate ---------- */
  const portal = document.createElement("div");
  portal.className = "portal"; portal.hidden = true; portal.setAttribute("aria-hidden", "true");
  portal.innerHTML = `<div class="portal-art"></div><p class="portal-line"></p>`;
  document.body.appendChild(portal);
  if (WORLD.landImg) portal.querySelector(".portal-art").style.backgroundImage = `url(${WORLD.landImg})`;
  let traveling = false;
  async function travel(to) {
    if (traveling) return; traveling = true;
    closePanel();
    const from = WORLD.current, door = from === "restaurant" ? "painting" : "gate", arrive = to === "study" ? "gate" : "painting";
    portal.className = "portal " + (to === "study" ? "to-study" : "to-diner");
    portal.querySelector(".portal-line").textContent = to === "study" ? "Stepping into the painting…" : "Back to the Golden Lucky Kitchen";
    portal.hidden = false;
    WORLD.zoom(door, 0, 1, 1000);
    await wait(420); portal.classList.add("on");
    await wait(900);
    WORLD.setScene(to);
    $("room-name").textContent = ROOMS[to];
    document.body.dataset.room = to;
    WORLD.zoom(arrive, 1, 0, 1100);
    await wait(250); portal.classList.remove("on"); portal.classList.add("leaving");
    await wait(800); portal.hidden = true; traveling = false;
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
  // their 3D heads, rendered from the scene, serve as name icons
  const face = (who) => WORLD.avatars && WORLD.avatars[who]
    ? `<img class="who face" src="${WORLD.avatars[who]}" alt="">`
    : `<span class="who mk" lang="zh-Hant">${who === "kong" ? "孔" : "老"}</span>`;
  function dinnerHTML(c) {
    return `<p class="dinner-intro">${c.intro}</p>
      <p class="disclaimer">${esc(c.disclaimer)}</p>
      <p class="label">Hand them a fortune</p>
      <div class="hand">${c.rounds.map((r, i) => `<button class="hand-slip" data-r="${i}" aria-pressed="false">${esc(r.fortune)}</button>`).join("")}</div>
      <div class="convo" id="convo" aria-live="polite"></div>`;
  }
  function bindDinner(c) {
    const convo = $("convo"), slips = $("panel-body").querySelectorAll(".hand-slip");
    slips.forEach((b) => b.addEventListener("click", () => {
      slips.forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
      const r = c.rounds[+b.dataset.r];
      const said = (who, name, line, d) => `<div class="said ${who}" style="animation-delay:${d}s">${face(who)}<div class="bubble"><p class="name">${name}</p><p>“${esc(line.q)}”</p><p class="ref">${esc(line.ref)}</p></div></div>`;
      convo.innerHTML = `
        <div class="said you"><span class="who">YOU</span><div class="bubble"><p class="slipb">${esc(r.fortune)}</p></div></div>
        ${said("kong", "Confucius", r.kong, reduce ? 0 : 0.5)}
        ${said("lao", "Lao Zi", r.lao, reduce ? 0 : 1.1)}
        <div class="said note" style="animation-delay:${reduce ? 0 : 1.7}s"><div class="bubble"><p>${esc(r.note)}</p></div></div>`;
      if (!reduce) convo.scrollIntoView({ behavior: "smooth", block: "start" });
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
  function bars(key, label) {
    const v = COMPARE[key], max = Math.max(v.fortunes, v.analects, v.daodejing) || 1;
    const row = (cls, name, val) => `<div class="b ${cls}"><span class="bn">${name}</span><i style="--w:${(val / max) * 100}%"></i><span class="bv">${val}</span></div>`;
    return `${label ? `<p class="bars-l">${label}</p>` : ""}<div class="bars">${row("f", "Fortunes", v.fortunes)}${row("a", "Analects", v.analects)}${row("d", "Daodejing", v.daodejing)}</div>`;
  }
  const pairUp = (classic, ref, fortune, note) => `<div class="pair"><p class="pc">“${classic}”<span>${ref}</span></p><p class="pf">${fortune}<span>real fortune</span></p>${note ? `<p class="pn">${note}</p>` : ""}</div>`;
  function mountMenu(el) {
    const counts = FORTUNES.reduce((a, f) => ((a[f[1]] = (a[f[1]] || 0) + 1), a), {});
    const dish = (name, big, unit, body) => `<li><div class="dish-top"><h3>${name}</h3><span class="leader"></span><span class="price">${big}<small>${unit}</small></span></div>${body}</li>`;
    const C = COMPARE, n = (k, t) => C[k][t];
    const sold = [["Virtue", "virtue"], ["The \"superior man\" (junzi)", "superior man"], ["Ritual and propriety (li)", "ritual / propriety"], ["Rulers and government", "ruler / government"], ["The Tao, the Way", "Tao / the Way"], ["Heaven", "Heaven"]];
    el.innerHTML = `
      <p class="menu-lede">I counted how often each kind of word shows up, per 1,000 words, in all 244 fortunes and in the <b>full</b> Legge translations of the <i>Analects</i> and the <i>Daodejing</i>. Each dish is one finding and what I think it says about how the "wisdom" got repackaged.</p>
      <p class="menu-key"><span class="k f">Fortunes</span><span class="k a">Analects</span><span class="k d">Daodejing</span></p>

      <h3 class="course">What the fortunes serve</h3>
      <p class="course-sub">Way more common in fortunes than in either book.</p>
      <ol class="dishes">
        ${dish("The \"You\" Special", "10×", "more \"you\"", `${bars("you")}
          <p>Every fortune talks to you. The classics talk to students and rulers: the <i>Analects</i> is mostly "The Master said…" to one specific person, and the <i>Daodejing</i> talks about "the sage" (${n("sage", "daodejing")} per 1,000) but almost never "you" (${n("you", "daodejing")}). Advice about leading other people becomes a message for one customer.</p>`)}
        ${dish("Fried Futures", "4×", "more \"will\"", `${bars("will")}
          <p>Fortunes announce what's going to happen to you. Both books are about how to act right now. In them, the future is something you shape by how you live, not something a cookie tells you.</p>`)}
        ${dish("Success and Money Combo", "16×", "more \"success\"", `${bars("success", "\"success\"")}${bars("money / wealth / rich", "\"money,\" \"wealth,\" \"rich\"")}
          ${pairUp("The mind of the superior man is conversant with righteousness; the mind of the mean man is conversant with gain.", "Analects IV.16", "You will be unusually successful in business.", "Confucius uses wanting gain to describe the <i>small</i> person. The fortune makes it the prize. This is Yin and Miike's point: the cookie sells the American Dream.")}`)}
        ${dish("Heart and Happiness Soup", "35×", "more \"heart\"", `${bars("heart", "\"heart\"")}${bars("happy / happiness", "\"happy,\" \"happiness\"")}
          <p>Fortunes say "heart," "happy" and "dreams" all the time. The two books almost never do. "Dream" shows up ${n("dream", "fortunes")} times per 1,000 words in fortunes and zero in both books.</p>
          ${pairUp("At seventy, I could follow what my heart desired, without transgressing what was right.", "Analects II.4", "Home is where your heart is.", "Confucius says he could only trust his heart at seventy, after a lifetime of learning that started at fifteen. Fortunes say follow it now. That's American self-help, not Confucius.")}`)}
        ${dish("Friends, Hold the Family", "3.5×", "more \"friend\"", `${bars("friend", "\"friend\"")}${bars("family / filial", "\"family,\" \"parents,\" \"filial\"…")}
          ${pairUp("Filial piety and fraternal submission!—are they not the root of all benevolent actions?", "Analects I.2, said by Confucius's student Yu", "Old friends make best friends.", "Fortunes talk about friends you choose. The <i>Analects</i> starts with parents and older brothers, the relationships you're born into. The center of Confucian ethics becomes optional.")}`)}
      </ol>

      <h3 class="course">Sold out</h3>
      <p class="course-sub">All over the classics, missing from the fortunes.</p>
      <table class="soldout"><thead><tr><th></th><th class="f">Fortunes</th><th class="a">Analects</th><th class="d">Daodejing</th></tr></thead>
        <tbody>${sold.map(([name, k]) => `<tr><th>${name}</th><td class="f${n(k, "fortunes") === 0 ? " zero" : ""}">${n(k, "fortunes")}</td><td>${n(k, "analects")}</td><td>${n(k, "daodejing")}</td></tr>`).join("")}</tbody></table>
      <p>Everything that connects a person to other people (ritual, family, government) or to something bigger (Heaven, the Way) is gone. Even luck changes hands. The <i>Analects</i> repeats a saying that "riches and honours depend upon Heaven" (XII.5), so a gentleman should focus on the one thing he controls, his own conduct. The fortune takes luck away from Heaven and hands it straight to you.</p>

      <h3 class="course">How the recipe changed</h3>
      <p class="course-sub">I put every quiz passage next to the closest real fortune. Four shifts kept showing up.</p>
      <div class="shifts">
        <div class="shift"><p class="sh-k">Who it's about</p><p class="sh-a">The junzi, the sage, a ruler, a student</p><p class="sh-arrow">→</p><p class="sh-b">You</p></div>
        <div class="shift"><p class="sh-k">When</p><p class="sh-a">How to live right now</p><p class="sh-arrow">→</p><p class="sh-b">What's going to happen to you</p></div>
        <div class="shift"><p class="sh-k">The goal</p><p class="sh-a">Virtue, order, the Way</p><p class="sh-arrow">→</p><p class="sh-b">Success, luck, love</p></div>
        <div class="shift"><p class="sh-k">Context</p><p class="sh-a">A conversation, a chapter, a reason</p><p class="sh-arrow">→</p><p class="sh-b">One line, no context</p></div>
      </div>
      <div class="pairs">
        ${pairUp("He who is satisfied with his lot is rich.", "Daodejing 33", "Be satisfied with what you already own.", "\"Your lot in life\" becomes \"your stuff.\"")}
        ${pairUp("The wise are free from perplexities; the virtuous from anxiety; and the bold from fear.", "Analects IX.28", "Courage is not the absence of fear; it is the conquest of it.", "Three virtues shrink to one, and ren (virtue) disappears.")}
        ${pairUp("Do not be desirous to have things done quickly…", "Analects XIII.17, said to a new governor", "He who hurries cannot walk with dignity.", "Advice on governing a town becomes advice on walking.")}
      </div>

      <h3 class="course">From the chef</h3>
      <ol class="dishes">
        ${dish("House recipe: \"He who…\"", "49", "in Legge's Daodejing", `<p>Only <b>2</b> fortunes use "He who." The "Confucius say" voice comes from Victorian English translations, not from Chinese or even from the cookies. In Chinese, 知者不言 is just four characters: "knower not speak."</p>`)}
        ${dish("Imported ingredients", "4", "Western quotes", `<ul class="imports">
            <li><q>The heart has its reasons, which the reasons dos not know.</q><span>Blaise Pascal, French, 1600s</span></li>
            <li><q>Genius is one percent inspiration and ninety-nine percent perspiration.</q><span>usually credited to Thomas Edison</span></li>
            <li><q>Do onto others as you wish others do onto you.</q><span>the Golden Rule, from the Bible</span></li>
            <li><q>Three can keep a secret if you get rid of two.</q><span>Ben Franklin, <i>Poor Richard's Almanack</i></span></li></ul>`)}
        ${dish("The four flavors", "48%", "\"wisdom\"", `<div class="flavors">${[["w", "Wisdom"], ["a", "Advice"], ["p", "Prophecy"], ["c", "Compliment"], ["o", "Other"]].map(([k, nm]) => `<div class="fl"><span class="fn">${nm}</span><i style="--w:${counts[k] / 1.2}%"></i><span class="fv2">${counts[k]}</span></div>`).join("")}</div>
          <p>Yin and Miike's four types. My set has way more "wisdom" than theirs (15%), probably because whoever saved these kept the quotable ones.</p>`)}
      </ol>
      <div class="chef"><p class="chef-h">Chef's note</p>
        <p>Put together, the numbers show what got kept and what got thrown out. Americans kept the <i>sound</i> of Chinese wisdom: short balanced lines, "He who…," a sage-like voice. They threw out what the books are actually about, which is how to be a good person among other people and in a bigger order. What's left in the cookie is the American Dream (success, money), American self-help (heart, dreams, happiness) and American individualism (you, friends you pick), all in a package that looks Chinese.</p></div>`;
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
      <p>I went into this thinking fortune cookies were a watered-down version of Chinese philosophy. Now I don't think they're Chinese philosophy at all. They're an American product: a Japanese cracker, made by Chinese American companies, full of sayings about success, luck and "you," and written in the voice of a Victorian translator.</p>
      <p>The quiz shows why it works so well. Short, vague lines are hard to place either way, because Legge's English already sounds like a fortune. But once you read the full passages, the difference is obvious. Confucius and Lao Zi were talking about character, community and how to govern. The fortunes promise one person a better week.</p>
      <p>What stuck with me most is how much history the cookie hides. It only became "Chinese" because Japanese American bakers were locked up during World War II. The "ancient wisdom" inside is less than a hundred years old, and most of it was written in New York.</p>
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
        ${q.pair ? `<div class="pairbox"><p class="pl">Closest real fortune</p><p class="pfq">${esc(q.pair.f)}</p><p class="pd">${esc(q.pair.diff)}</p></div>` : `<div class="pairbox none"><p class="pl">Closest real fortune</p><p class="pd">None. Not one of the 244 fortunes tries a paradox like this.</p></div>`}</div></details>`).join("")}</div>`;
  }

  /* ---------- the fortune machine (gumball close-up) ---------- */
  const gb = document.createElement("div");
  gb.className = "gb"; gb.hidden = true; gb.setAttribute("role", "dialog"); gb.setAttribute("aria-modal", "true"); gb.setAttribute("aria-label", "Fortune machine");
  gb.innerHTML = `
    <div class="gb-card">
      <button class="close gb-x" aria-label="Close">×</button>
      <div class="gb-stage">
        <svg class="gb-machine" viewBox="0 0 400 545" aria-hidden="true">
          <defs><radialGradient id="gl" cx="38%" cy="30%" r="72%"><stop offset="0" stop-color="#ffffff" stop-opacity=".6"/><stop offset=".5" stop-color="#ffffff" stop-opacity=".08"/><stop offset="1" stop-color="#cfe2ff" stop-opacity=".22"/></radialGradient></defs>
          <g class="gb-body">
          <g class="gb-globe"><circle cx="200" cy="150" r="140" fill="#EEF5FF" opacity=".28"/>
            ${[[152,252,"#E53935"],[200,256,"#F2C14E"],[248,252,"#2A6FDB"],[112,210,"#3BA55D"],[156,212,"#F6F4EE"],[200,214,"#E53935"],[244,212,"#F08A24"],[288,210,"#2A6FDB"],[134,170,"#F2C14E"],[178,172,"#2A6FDB"],[222,170,"#3BA55D"],[266,172,"#E53935"],[160,130,"#F08A24"],[205,128,"#F6F4EE"],[250,132,"#E53935"]].map(([x, y, c]) => `<g class="ball"><circle cx="${x}" cy="${y}" r="22" fill="${c}"/><circle cx="${x - 7}" cy="${y - 7}" r="5.5" fill="#fff" opacity=".55"/></g>`).join("")}
            <circle cx="200" cy="150" r="140" fill="url(#gl)" stroke="rgba(255,255,255,.35)" stroke-width="2"/></g>
          <rect x="176" y="2" width="48" height="16" rx="4" fill="#C4161C"/>
          <rect x="70" y="282" width="260" height="22" rx="5" fill="#C9CDD2"/>
          <path d="M80 304 H320 L334 505 H66 Z" fill="#C4161C"/><path d="M80 304 H320 L322 336 H78 Z" fill="#A31218"/>
          <text x="200" y="327" text-anchor="middle" font-family="Ultra, serif" font-size="18" fill="#F2C14E">FORTUNES 25¢</text>
          <g class="gb-knob"><circle cx="200" cy="385" r="40" fill="#C9CDD2"/><circle cx="200" cy="385" r="32" fill="#E2E5E8"/><rect x="191" y="352" width="18" height="66" rx="8" fill="#8A8F96"/></g>
          <rect x="158" y="436" width="84" height="46" rx="8" fill="#2a1e17"/><path d="M152 478 H248 V490 H152 Z" fill="#C9CDD2"/>
          <rect x="56" y="503" width="288" height="12" rx="3" fill="#8F0F14"/>
          </g>
          <g class="cap"><path d="M168 462 A32 32 0 0 0 232 462 Z" fill="#F4F6FA" stroke="#d9dde3" stroke-width="2"/><g class="cap-top"><path d="M168 462 A32 32 0 0 1 232 462 Z" fill="#E53935"/><path d="M178 450 A18 18 0 0 1 196 441" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>
        </svg>
        <div class="gb-slip" aria-live="polite"><p class="gb-text"></p><p class="gb-meta"></p></div>
      </div>
      <div class="gb-actions"><button class="act gb-turn">Turn the knob</button></div>
      <p class="gb-note">Every fortune here is a real one from my 244-fortune dataset.</p>
    </div>`;
  document.body.appendChild(gb);
  const TYPE = { p: "Prophecy: predicts your future", c: "Compliment: praises you", a: "Advice: tells you what to do", w: "Wisdom: a general saying", o: "Other: a joke or an ad" };
  let bag = [], spinning = false;
  async function turn() {
    if (spinning) return; spinning = true;
    if (!bag.length) bag = FORTUNES.map((_, i) => i).sort(() => Math.random() - 0.5);
    const f = FORTUNES[bag.pop()];
    const st = gb.querySelector(".gb-stage"), btn = gb.querySelector(".gb-turn");
    btn.disabled = true;
    st.className = "gb-stage"; void st.offsetWidth;
    st.classList.add("turning"); await wait(800);
    st.classList.add("drop"); await wait(900);
    st.classList.add("open"); await wait(450);
    gb.querySelector(".gb-text").textContent = f[0];
    gb.querySelector(".gb-meta").textContent = TYPE[f[1]];
    st.classList.add("unfold"); await wait(700);
    btn.textContent = "Turn it again"; btn.disabled = false; spinning = false;
  }
  function gumball() {
    WORLD.hover(null); tip.hidden = true;
    gb.hidden = false; requestAnimationFrame(() => gb.classList.add("in"));
    gb.querySelector(".gb-stage").className = "gb-stage";
    gb.querySelector(".gb-turn").textContent = "Turn the knob";
    gb.querySelector(".gb-turn").focus({ preventScroll: true });
  }
  const closeGb = () => { gb.classList.remove("in"); setTimeout(() => (gb.hidden = true), reduce ? 0 : 250); };
  gb.querySelector(".gb-turn").addEventListener("click", turn);
  gb.querySelector(".gb-x").addEventListener("click", closeGb);
  gb.addEventListener("click", (e) => { if (e.target === gb) closeGb(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !gb.hidden) closeGb(); });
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
