/* quiz.js — reach into the takeout box, crack a cookie, guess where the slip came from. */
whenWorld(() => {
  const $ = (id) => document.getElementById(id);
  const ROUNDS = 10;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const quiz = $("quiz"), cookie = $("cookie"), qslip = $("qslip"), text = $("quote-text"), lucky = $("quote-lucky");
  const bamboo = $("bamboo"), carton = $("carton-wrap"), tally = $("tally"), live = $("live");
  const steps = ["step-reach", "step-crack", "step-pick", "reveal", "end"];
  const step = (id) => steps.forEach((s) => ($(s).hidden = s !== id));
  let game = [], i = 0, results = [], busy = false, started = false;

  function newGame() {
    const phil = shuffle(POOL.filter((q) => q.kind === "phil")).slice(0, ROUNDS / 2);
    const cook = shuffle(POOL.filter((q) => q.kind === "cookie")).slice(0, ROUNDS / 2);
    do { game = shuffle(phil.concat(cook)); } while (/(phil,phil,phil|cookie,cookie,cookie)/.test(game.map((q) => q.kind).join()));
    i = 0; results = [];
    tally.innerHTML = game.map(() => "<li></li>").join("");
    round();
  }
  function round() {
    $("round").textContent = `Cookie ${i + 1} of ${ROUNDS}`;
    [...tally.children].forEach((li, n) => li.classList.toggle("now", n === i));
    carton.className = "carton-wrap"; carton.hidden = false;
    cookie.hidden = true; cookie.className = "cookie";
    qslip.hidden = true; qslip.className = "qslip"; lucky.hidden = true; lucky.innerHTML = "";
    bamboo.hidden = true; bamboo.className = "bamboo"; bamboo.innerHTML = "";
    step("step-reach");
    $("choices").querySelectorAll("button").forEach((b) => { b.disabled = false; b.classList.remove("on"); });
    busy = false;
    $("reach").focus({ preventScroll: true });
  }

  async function reach() {
    if (busy) return; busy = true;
    carton.classList.add("shake");
    await wait(450);
    carton.classList.add("away");
    cookie.hidden = false; cookie.classList.add("pop");
    step("step-crack"); busy = false;
    $("crack").focus({ preventScroll: true });
  }
  async function crack() {
    if (busy || cookie.hidden) return; busy = true;
    cookie.classList.add("cracked");
    text.textContent = game[i].q;
    await wait(380);
    carton.hidden = true;
    qslip.hidden = false; qslip.classList.add("unroll");
    await wait(500);
    step("step-pick"); busy = false;
    $("choices").querySelector("button").focus({ preventScroll: true });
  }

  function strips(zh) {
    const out = [];
    zh.split(/[,，;；。、:：!！?？]/).filter(Boolean).forEach((s) => { while (s.length > 7) { const c = Math.ceil(s.length / 2); out.push(s.slice(0, c)); s = s.slice(c); } out.push(s); });
    return out;
  }
  const roman = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12, XIII: 13, XIV: 14, XV: 15 };
  function sourceLine(q) {
    if (q.kind === "cookie") return "A real fortune cookie, from the 244-fortune dataset";
    const [book, ref] = q.src.split(" ");
    if (book === "Analects") { const [b, c] = ref.split("."); return `Confucius, Analects, Book ${roman[b]}, Chapter ${c} (trans. Legge)`; }
    return `Lao Zi, Daodejing, Chapter ${ref} (trans. Legge)`;
  }

  async function pick(btn) {
    if (busy) return; busy = true;
    const q = game[i], ok = btn.dataset.pick === q.kind;
    results.push({ q: q.q, kind: q.kind, src: q.src || "", ok });
    $("choices").querySelectorAll("button").forEach((b) => (b.disabled = true));
    btn.classList.add("on");
    const li = tally.children[i]; li.classList.add(ok ? "ok" : "miss", q.kind);
    li.setAttribute("aria-label", `Cookie ${i + 1}: ${ok ? "right" : "wrong"}`);
    cookie.classList.add("gone");
    if (q.kind === "phil") {
      const A = q.book === "Analects";
      bamboo.innerHTML = strips(q.zh).map((s) => `<div class="strip"><p class="zh" lang="zh-Hant">${esc(s)}</p></div>`).join("") +
        `<svg class="seal" viewBox="0 0 60 60" aria-hidden="true"><rect x="3" y="3" width="54" height="54" rx="4"/><text x="30" y="27" text-anchor="middle">${A ? "子" : "老"}</text><text x="30" y="49" text-anchor="middle">${A ? "曰" : "子"}</text></svg>`;
      qslip.classList.add("turn");
      await wait(420);
      bamboo.hidden = false; bamboo.classList.add("show");
    } else {
      const nums = shuffle([...Array(49)].map((_, n) => n + 1)).slice(0, 6).sort((a, b) => a - b);
      lucky.innerHTML = "Lucky numbers " + nums.map((n, k) => `<span style="animation-delay:${0.25 + k * 0.07}s">${n}</span>`).join("");
      lucky.hidden = false; qslip.classList.add("printed");
    }
    $("verdict").textContent = ok ? "You got it." : "Not this one.";
    $("verdict").className = "verdict " + (ok ? "yes" : "no");
    const src = $("source"); src.textContent = sourceLine(q); src.className = "source " + q.kind;
    const phil = q.kind === "phil";
    $("phil-only").hidden = !phil;
    if (phil) {
      $("py").textContent = q.py;
      $("full").textContent = q.full ? `Full passage: "${q.full}"` : ""; $("full").hidden = !q.full;
      $("term").innerHTML = `<b lang="zh-Hant">${esc(q.term[0])}</b><span><i>${esc(q.term[1])}</i>: ${esc(q.term[2])}</span>`;
      $("fv").innerHTML = q.pair
        ? `<p>Closest real fortune in the dataset:</p><div>${esc(q.pair.f)}</div><p class="pd">${esc(q.pair.diff)}</p>`
        : `<p>Closest real fortune in the dataset:</p><p class="pd">None. Not one of the 244 fortunes tries a paradox like this.</p>`;
      $("fv").hidden = false;
      $("note").textContent = q.note;
    } else {
      $("fv").hidden = true;
      $("note").innerHTML = `<span class="tag">${esc(q.tag)}</span>${esc(q.note)}`;
    }
    $("next").textContent = i === ROUNDS - 1 ? "See your score" : "Next cookie";
    step("reveal");
    live.textContent = `${ok ? "Correct." : "Not quite."} ${sourceLine(q)}.`;
    $("next").focus({ preventScroll: true });
    busy = false;
  }

  function finish() {
    window.QUIZ_RESULTS = results;
    const score = results.filter((r) => r.ok).length;
    [...tally.children].forEach((li) => li.classList.remove("now"));
    $("round").textContent = "Box empty";
    carton.hidden = false; carton.className = "carton-wrap";
    cookie.hidden = true; qslip.hidden = true; bamboo.hidden = true;
    $("score").textContent = `${score} / ${ROUNDS}`;
    $("takeaway").textContent =
      score >= 9 ? "You can hear the difference. Most people can't. The menu board explains why." :
      score >= 6 ? "Better than a coin flip, but not by much. The short, vague lines are the hardest to place from either side." :
      "Don't feel bad. Fortunes are written to sound like this, and Legge's 1800s English already sounds like a fortune.";
    step("end");
    live.textContent = `Quiz finished. You scored ${score} out of ${ROUNDS}.`;
    $("to-register").focus({ preventScroll: true });
  }

  function open() {
    quiz.hidden = false;
    requestAnimationFrame(() => quiz.classList.add("in"));
    if (!started) { started = true; newGame(); } else if (!$("end").hidden) { /* keep the end screen */ } else round();
  }
  function close() { quiz.classList.remove("in"); setTimeout(() => (quiz.hidden = true), reduce ? 0 : 250); }

  $("reach").addEventListener("click", reach);
  $("carton-wrap").addEventListener("click", () => { if (!$("step-reach").hidden) reach(); });
  $("crack").addEventListener("click", crack);
  cookie.addEventListener("click", crack);
  $("choices").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pick(b); });
  $("next").addEventListener("click", () => { i++; if (i >= ROUNDS) finish(); else round(); });
  $("again").addEventListener("click", newGame);
  $("to-register").addEventListener("click", () => { close(); setTimeout(() => UI.open("register"), reduce ? 0 : 300); });
  $("quiz-close").addEventListener("click", close);
  window.QUIZ = { open };
});
