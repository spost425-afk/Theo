/* Theo — UI layer. Screens: decide (inputs) → reveal (the pick + hype reel)
 * → feedback, plus the taste-profile page. No framework, no build step. */

(() => {
  let profile = Engine.loadProfile();
  let currentInputs = null;
  let currentResult = null;
  let spinExcludes = [];
  let reelTimer = null;

  const MATCH_KEY = "theo-match-v1";
  const DECK_SIZE = 12;

  const $ = (sel) => document.querySelector(sel);
  const app = $("#app");

  const CUISINE_EMOJI = {
    italian: "🍝", french: "🥖", american: "🍔", steakhouse: "🥩", japanese: "🍣",
    korean: "🍖", chinese: "🥟", thai: "🌶️", mexican: "🌮", indian: "🍛",
    mediterranean: "🫒", "middle-eastern": "🧆", caribbean: "🏝️", peruvian: "🐟",
    seafood: "🦪", pizza: "🍕", "deli-jewish": "🥪", spanish: "🥘", british: "🍺",
  };

  const REEL_GRADIENTS = [
    "linear-gradient(135deg,#2b1055,#7597de)",
    "linear-gradient(135deg,#42275a,#734b6d)",
    "linear-gradient(135deg,#141e30,#243b55)",
    "linear-gradient(135deg,#3a1c71,#d76d77)",
    "linear-gradient(135deg,#0f2027,#2c5364)",
  ];

  // ---------- screen: decide ----------

  function renderDecide() {
    stopReel();
    const c = (name) => CUISINE_EMOJI[name] || "🍽️";
    app.innerHTML = `
      <header class="hero">
        <div class="brand">THEO</div>
        <p class="tagline">Stop saying "I don't know, what do you want?"<br>Tell us the mood. We'll pick the table.</p>
        <button class="linklike" id="nav-profile">Your taste profile ${tasteBadge()}</button>
      </header>

      <section class="panel">
        <h2>What are we feeling?</h2>
        <div class="chips" id="cuisine-chips">
          ${CUISINES.map((x) => `<button class="chip" data-val="${x}">${c(x)} ${Engine.cap(x)}</button>`).join("")}
        </div>
        <p class="hint">Pick any, or none for "dealer's choice."</p>

        <h2>Where?</h2>
        <div class="chips" id="area-chips">
          <button class="chip selected" data-val="anywhere">🗽 Anywhere</button>
          ${Object.entries(AREAS).map(([k, v]) => `<button class="chip" data-val="${k}">${v}</button>`).join("")}
        </div>

        <h2>Vibe check</h2>
        <div class="chips" id="vibe-chips">
          ${VIBES.map((v) => `<button class="chip" data-val="${v}">${vibeEmoji(v)} ${Engine.cap(v)}</button>`).join("")}
        </div>

        <h2>Budget</h2>
        <div class="chips" id="price-chips">
          <button class="chip" data-val="1">$ · cheap eats</button>
          <button class="chip" data-val="2">$$ · casual</button>
          <button class="chip" data-val="3">$$$ · night out</button>
          <button class="chip" data-val="4">$$$$ · go big</button>
        </div>

        <h2>Occasion</h2>
        <div class="chips" id="occasion-chips">
          ${OCCASIONS.map((o) => `<button class="chip" data-val="${o}">${occEmoji(o)} ${Engine.cap(o)}</button>`).join("")}
        </div>

        <h2>How adventurous tonight?</h2>
        <div class="slider-row">
          <span>Old reliable</span>
          <input type="range" id="adventure" min="0" max="100" value="50">
          <span>Surprise us</span>
        </div>

        <button class="cta" id="decide-btn">🎯 Decide for us</button>
        <button class="cta secondary" id="match-btn">💞 Or swipe on it together</button>
        ${loadMatch() ? `<button class="linklike resume" id="resume-match">Resume your match in progress →</button>` : ""}
      </section>

      <footer class="foot">Knows ${RESTAURANTS.length} of NYC's best — icons, newcomers, and spots nobody's discovered yet.</footer>
    `;

    ["cuisine-chips", "vibe-chips"].forEach((id) => {
      $("#" + id).addEventListener("click", (e) => {
        if (e.target.classList.contains("chip")) e.target.classList.toggle("selected");
      });
    });
    ["area-chips", "price-chips", "occasion-chips"].forEach((id) => {
      $("#" + id).addEventListener("click", (e) => {
        if (!e.target.classList.contains("chip")) return;
        const wasOn = e.target.classList.contains("selected");
        [...$("#" + id).children].forEach((ch) => ch.classList.remove("selected"));
        // area always needs a selection; price/occasion can toggle off
        if (!wasOn || id === "area-chips") e.target.classList.add("selected");
        if (id === "area-chips" && wasOn) e.target.classList.add("selected");
      });
    });

    $("#decide-btn").addEventListener("click", () => {
      currentInputs = readInputs();
      spinExcludes = [];
      renderThinking();
    });
    $("#match-btn").addEventListener("click", () => {
      const inputs = readInputs();
      const deck = Engine.deckFor(inputs, profile, DECK_SIZE).map((r) => r.id);
      saveMatch({ deck, inputs, role: "host", answers: [] });
      renderMatchShare();
    });
    const resume = $("#resume-match");
    if (resume) resume.addEventListener("click", () => {
      const s = loadMatch();
      if (!s) return renderDecide();
      if (s.answers.length >= s.deck.length) renderMatchCode();
      else if (s.role === "host" && s.answers.length === 0) renderMatchShare();
      else renderSwipe();
    });
    $("#nav-profile").addEventListener("click", renderProfile);
  }

  function readInputs() {
    const grab = (id) => [...document.querySelectorAll("#" + id + " .chip.selected")].map((el) => el.dataset.val);
    return {
      cuisines: grab("cuisine-chips"),
      area: grab("area-chips")[0] || "anywhere",
      vibes: grab("vibe-chips"),
      price: +(grab("price-chips")[0] || 0),
      occasion: grab("occasion-chips")[0] || null,
      adventure: +$("#adventure").value,
    };
  }

  // ---------- screen: thinking ----------

  const THINKING_LINES = [
    "Consulting the food gods…",
    "Cross-referencing your taste profile…",
    "Checking who just got discovered…",
    "Weighing vibes against cravings…",
    "Overruling 'I don't know'…",
  ];

  function renderThinking() {
    app.innerHTML = `
      <div class="thinking">
        <div class="orb"></div>
        <p id="think-line">${THINKING_LINES[0]}</p>
      </div>`;
    let i = 0;
    const int = setInterval(() => {
      i++;
      const el = $("#think-line");
      if (el && i < THINKING_LINES.length) el.textContent = THINKING_LINES[i];
    }, 450);
    setTimeout(() => {
      clearInterval(int);
      currentResult = Engine.recommend(currentInputs, profile, spinExcludes);
      renderReveal();
    }, 1900);
  }

  // ---------- screen: reveal ----------

  function renderReveal() {
    const { pick, why, similarity, runners } = currentResult;
    const savedNow = profile.saved.includes(pick.id);

    app.innerHTML = `
      <div class="reveal">
        <button class="linklike back" id="back-btn">← Change the mood</button>
        <p class="kicker">Tonight, you're going to</p>
        <h1 class="pick-name">${pick.name}</h1>
        <p class="pick-meta">
          <span class="badge badge-${pick.category}">${categoryLabel(pick.category)}</span>
          ${pick.hood}, ${pick.borough} · ${Engine.dollars(pick.price)} · ${bookLabel(pick.book)}
        </p>
        <p class="blurb">${pick.blurb}</p>

        <div class="reel" id="reel">
          <div class="reel-progress">${pick.dishes.map(() => `<span class="bar"><i></i></span>`).join("")}</div>
          <div class="reel-stage" id="reel-stage"></div>
          <div class="reel-tap left" id="reel-prev"></div>
          <div class="reel-tap right" id="reel-next"></div>
        </div>

        <div class="why">
          <h3>Why this pick</h3>
          <ul>${why.map((w) => `<li>${w}</li>`).join("")}</ul>
          ${similarity ? `<p class="similarity">💡 ${similarity.text}</p>` : ""}
        </div>

        <div class="actions">
          <a class="pill" target="_blank" rel="noopener" href="https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(pick.name + " NYC")}">📸 Recent reels</a>
          <a class="pill" target="_blank" rel="noopener" href="https://www.tiktok.com/search?q=${encodeURIComponent(pick.name + " NYC")}">🎬 TikTok visits</a>
          <a class="pill" target="_blank" rel="noopener" href="https://www.google.com/maps/search/${encodeURIComponent(pick.name + " " + pick.hood + " " + pick.borough)}">📍 Map</a>
          <a class="pill" target="_blank" rel="noopener" href="https://resy.com/cities/new-york-ny/search?query=${encodeURIComponent(pick.name)}">🪑 Book on Resy</a>
          <a class="pill" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent("site:beliapp.com OR beli " + pick.name + " " + pick.borough)}">🟠 Find on Beli</a>
        </div>

        <div class="actions">
          <button class="pill" id="save-btn">${savedNow ? "📌 Saved" : "📌 Save for later"}</button>
          <button class="pill" id="spin-btn">🎲 Not tonight — spin again</button>
          <button class="pill" id="been-btn">✅ We went — rate it</button>
        </div>

        ${runners.length ? `
        <div class="runners">
          <h3>The runners-up</h3>
          ${runners.map((r) => `
            <div class="runner">
              <div><strong>${r.name}</strong> <span class="muted">· ${r.hood} · ${Engine.dollars(r.price)}</span></div>
              <div class="muted small">${r.blurb}</div>
            </div>`).join("")}
        </div>` : ""}
      </div>
    `;

    startReel(pick);

    $("#back-btn").addEventListener("click", renderDecide);
    $("#spin-btn").addEventListener("click", () => {
      spinExcludes.push(pick.id);
      renderThinking();
    });
    $("#save-btn").addEventListener("click", () => {
      if (!profile.saved.includes(pick.id)) profile.saved.push(pick.id);
      Engine.saveProfile(profile);
      $("#save-btn").textContent = "📌 Saved";
    });
    $("#been-btn").addEventListener("click", () => renderFeedback(pick));
  }

  // Stories-style auto-advancing dish reel.
  function startReel(pick) {
    let idx = 0;
    const stage = $("#reel-stage");
    const bars = [...document.querySelectorAll(".reel-progress .bar i")];
    const emoji = CUISINE_EMOJI[pick.cuisine[0]] || "🍽️";

    function show(i) {
      idx = (i + pick.dishes.length) % pick.dishes.length;
      const [name, desc] = pick.dishes[idx];
      stage.style.background = REEL_GRADIENTS[idx % REEL_GRADIENTS.length];
      stage.innerHTML = `
        <div class="reel-emoji">${emoji}</div>
        <div class="reel-dish">${name}</div>
        <div class="reel-desc">${desc}</div>
        <div class="reel-tag">${pick.name} · dish ${idx + 1}/${pick.dishes.length}</div>`;
      bars.forEach((b, j) => {
        b.style.transition = "none";
        b.style.width = j < idx ? "100%" : "0%";
      });
      requestAnimationFrame(() => {
        bars[idx].style.transition = "width 3.4s linear";
        bars[idx].style.width = "100%";
      });
    }

    stopReel();
    show(0);
    reelTimer = setInterval(() => show(idx + 1), 3500);
    $("#reel-next").addEventListener("click", () => { clearInterval(reelTimer); show(idx + 1); reelTimer = setInterval(() => show(idx + 1), 3500); });
    $("#reel-prev").addEventListener("click", () => { clearInterval(reelTimer); show(idx - 1); reelTimer = setInterval(() => show(idx + 1), 3500); });
  }

  function stopReel() {
    if (reelTimer) { clearInterval(reelTimer); reelTimer = null; }
  }

  // ---------- screen: feedback ----------

  function renderFeedback(pick) {
    stopReel();
    app.innerHTML = `
      <div class="panel feedback">
        <button class="linklike back" id="back-btn">← Back</button>
        <h1>How was ${pick.name}?</h1>
        <div class="verdicts">
          <button class="verdict" data-v="loved">😍<br>Loved it</button>
          <button class="verdict" data-v="fine">😐<br>It was fine</button>
          <button class="verdict" data-v="disliked">😤<br>Not for us</button>
        </div>
        <div id="reasons-block" class="hidden">
          <h2>What missed? <span class="muted small">(so we only avoid that, not everything like it)</span></h2>
          <div class="chips" id="reason-chips">
            ${Object.entries(Engine.DIMENSION_LABELS).map(([k, v]) => `<button class="chip" data-val="${k}">${v}</button>`).join("")}
          </div>
          <button class="cta" id="submit-dislike">Got it — never again</button>
        </div>
        <p id="fb-done" class="hidden similarity"></p>
      </div>`;

    $("#back-btn").addEventListener("click", renderReveal);
    document.querySelectorAll(".verdict").forEach((btn) => {
      btn.addEventListener("click", () => {
        const v = btn.dataset.v;
        if (v === "disliked") {
          document.querySelectorAll(".verdict").forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
          $("#reasons-block").classList.remove("hidden");
          return;
        }
        profile = Engine.recordFeedback(profile, pick.id, v, []);
        finishFeedback(v === "loved"
          ? "Noted. We'll hunt down more places with this exact DNA. 🧬"
          : "Okay — we'll keep that in mind, lightly.");
      });
    });
    $("#reason-chips").addEventListener("click", (e) => {
      if (e.target.classList.contains("chip")) e.target.classList.toggle("selected");
    });
    $("#submit-dislike").addEventListener("click", () => {
      const reasons = [...document.querySelectorAll("#reason-chips .chip.selected")].map((el) => el.dataset.val);
      profile = Engine.recordFeedback(profile, pick.id, "disliked", reasons);
      finishFeedback(reasons.length
        ? "Understood — we'll steer away from " + reasons.map((r) => Engine.DIMENSION_LABELS[r]).join(", ") + " like that. Standouts can still earn an exception."
        : "Understood — " + pick.name + " is off the list.");
    });

    function finishFeedback(msg) {
      $("#reasons-block") && $("#reasons-block").classList.add("hidden");
      const done = $("#fb-done");
      done.textContent = msg;
      done.classList.remove("hidden");
      setTimeout(renderDecide, 2200);
    }
  }

  // ---------- screen: taste profile ----------

  function renderProfile() {
    stopReel();
    const weights = Object.entries(profile.weights).sort((a, b) => b[1] - a[1]);
    const loves = weights.filter(([, w]) => w >= 1).slice(0, 8);
    const avoids = weights.filter(([, w]) => w <= -1).slice(-8).reverse();
    const visits = profile.history.slice(0, 12);
    const saved = profile.saved.map(Engine.byId).filter(Boolean);

    app.innerHTML = `
      <div class="panel">
        <button class="linklike back" id="back-btn">← Back to deciding</button>
        <h1>Your taste profile</h1>
        <p class="muted">Theo learns every time you rate a place. Feedback is dimensional — hate a vibe, and only that vibe gets avoided.</p>

        <h2>💚 What you love</h2>
        ${loves.length
          ? `<div class="chips static">${loves.map(([t, w]) => `<span class="chip on">${Engine.tokenLabel(t)} <em>+${w}</em></span>`).join("")}</div>`
          : `<p class="muted">Nothing learned yet — go eat somewhere and tell us how it went.</p>`}

        <h2>🚫 What we steer around</h2>
        ${avoids.length
          ? `<div class="chips static">${avoids.map(([t, w]) => `<span class="chip off">${Engine.tokenLabel(t)} <em>${w}</em></span>`).join("")}</div>
             <p class="hint">Standout restaurants can still override these when they're truly worth it.</p>`
          : `<p class="muted">No aversions on file. Lucky streak.</p>`}

        <h2>📖 History</h2>
        ${visits.length
          ? visits.map((h) => {
              const r = Engine.byId(h.id);
              const face = h.verdict === "loved" ? "😍" : h.verdict === "fine" ? "😐" : "😤";
              const why = h.reasons && h.reasons.length ? ` <span class="muted small">(${h.reasons.map((x) => Engine.DIMENSION_LABELS[x]).join(", ")})</span>` : "";
              return `<div class="runner">${face} <strong>${r ? r.name : h.id}</strong>${why}</div>`;
            }).join("")
          : `<p class="muted">No visits logged yet.</p>`}

        <h2>📌 Saved for later</h2>
        ${saved.length
          ? saved.map((r) => `<div class="runner"><strong>${r.name}</strong> <span class="muted">· ${r.hood} · ${Engine.dollars(r.price)}</span></div>`).join("")
          : `<p class="muted">Nothing saved yet.</p>`}

        <h2>🟠 Beli</h2>
        <p class="muted small">Link Beli to see which friends have been to your pick. Beli has no public API yet, so for now Theo deep-links each recommendation to Beli search${profile.beliLinked ? " — linked ✓" : "."}</p>
        <button class="pill" id="beli-btn">${profile.beliLinked ? "Unlink Beli" : "Link my Beli"}</button>

        <h2>⚠️ Danger zone</h2>
        <button class="pill danger" id="reset-btn">Reset everything Theo has learned</button>
      </div>`;

    $("#back-btn").addEventListener("click", renderDecide);
    $("#beli-btn").addEventListener("click", () => {
      profile.beliLinked = !profile.beliLinked;
      Engine.saveProfile(profile);
      renderProfile();
    });
    $("#reset-btn").addEventListener("click", () => {
      if (confirm("Wipe your taste profile, history, and saves?")) {
        Engine.resetProfile();
        profile = Engine.loadProfile();
        renderDecide();
      }
    });
  }

  // ---------- match mode ----------
  // Two phones, one deck. The host's link carries the exact card list, so both
  // partners swipe the same 12 restaurants independently. Each side's likes
  // compress into a short code; enter your partner's code and the first
  // mutual right-swipe (decks are ranked, so first = best) is the decision.

  function loadMatch() {
    try {
      const s = JSON.parse(localStorage.getItem(MATCH_KEY));
      return s && Array.isArray(s.deck) && s.deck.length ? s : null;
    } catch (e) { return null; }
  }
  function saveMatch(s) { localStorage.setItem(MATCH_KEY, JSON.stringify(s)); }
  function clearMatch() { localStorage.removeItem(MATCH_KEY); }

  function b64urlEncode(obj) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function b64urlDecode(str) {
    try {
      const b = str.replace(/-/g, "+").replace(/_/g, "/");
      return JSON.parse(decodeURIComponent(escape(atob(b))));
    } catch (e) { return null; }
  }

  function matchLink(s) {
    const payload = b64urlEncode({ v: 1, d: s.deck, i: s.inputs });
    return location.origin + location.pathname + "#m=" + payload;
  }

  // Likes bitmask <-> human-friendly code (e.g. "T-2FA·K", checksum included).
  function likesToCode(answers) {
    let mask = 0;
    answers.forEach((liked, i) => { if (liked) mask |= (1 << i); });
    const raw = mask.toString(36).toUpperCase().padStart(3, "0");
    const chk = ((mask * 7 + 3) % 36).toString(36).toUpperCase();
    return "T-" + raw + chk;
  }
  function codeToMask(code, deckLen) {
    const clean = (code || "").toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/^T/, "");
    if (clean.length !== 4) return null;
    const mask = parseInt(clean.slice(0, 3), 36);
    const chk = ((mask * 7 + 3) % 36).toString(36).toUpperCase();
    if (isNaN(mask) || chk !== clean[3] || mask >= (1 << deckLen)) return null;
    return mask;
  }

  function renderMatchShare() {
    stopReel();
    const s = loadMatch();
    if (!s) return renderDecide();
    const link = matchLink(s);
    app.innerHTML = `
      <div class="panel">
        <button class="linklike back" id="back-btn">← Back</button>
        <h1>💞 Match Mode</h1>
        <p class="muted">Send this link to your partner. You'll each swipe the same ${s.deck.length} spots on your own phones — first restaurant you <em>both</em> like wins. No more "I don't know."</p>
        <div class="share-row">
          <input id="share-link" readonly value="${link}">
          <button class="pill" id="copy-link">Copy</button>
          ${navigator.share ? `<button class="pill" id="share-link-btn">Share…</button>` : ""}
        </div>
        <p class="hint">The deck they see is identical to yours — it travels inside the link.</p>
        <button class="cta" id="start-swiping">I sent it — start my swiping</button>
      </div>`;
    $("#back-btn").addEventListener("click", renderDecide);
    $("#copy-link").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(link); $("#copy-link").textContent = "Copied ✓"; }
      catch (e) { $("#share-link").select(); document.execCommand("copy"); $("#copy-link").textContent = "Copied ✓"; }
    });
    const sb = $("#share-link-btn");
    if (sb) sb.addEventListener("click", () => navigator.share({ title: "Theo — swipe on dinner", text: "Swipe on tonight's restaurant with me:", url: link }).catch(() => {}));
    $("#start-swiping").addEventListener("click", renderSwipe);
  }

  function renderMatchJoin() {
    const s = loadMatch();
    if (!s) return renderDecide();
    const i = s.inputs || {};
    const moodBits = [
      ...(i.cuisines || []).map(Engine.cap),
      i.area && i.area !== "anywhere" ? AREAS[i.area] : null,
      i.price ? Engine.dollars(i.price) : null,
      i.occasion ? Engine.cap(i.occasion) : null,
    ].filter(Boolean);
    app.innerHTML = `
      <div class="panel center">
        <h1>💌 You've been summoned</h1>
        <p class="muted" style="margin:10px 0 16px">Your partner wants to settle dinner the fair way: you'll each swipe the same ${s.deck.length} restaurants. Match on one, and the decision is made.</p>
        ${moodBits.length ? `<div class="chips static centered">${moodBits.map((m) => `<span class="chip">${m}</span>`).join("")}</div>` : ""}
        <button class="cta" id="start-swiping">Start swiping</button>
      </div>`;
    $("#start-swiping").addEventListener("click", renderSwipe);
  }

  function renderSwipe() {
    stopReel();
    const s = loadMatch();
    if (!s) return renderDecide();
    if (s.answers.length >= s.deck.length) return renderMatchCode();

    app.innerHTML = `
      <div class="swipe-screen">
        <div class="swipe-head">
          <button class="linklike" id="back-btn">← Exit</button>
          <span class="muted" id="swipe-progress"></span>
        </div>
        <div class="stack" id="stack"></div>
        <div class="swipe-actions">
          <button class="swipe-btn nope" id="nope-btn">✕</button>
          <button class="swipe-btn like" id="like-btn">♥</button>
        </div>
        <p class="hint center">Swipe right on anything you'd happily eat tonight — you can like as many as you want.</p>
      </div>`;

    $("#back-btn").addEventListener("click", renderDecide);
    $("#nope-btn").addEventListener("click", () => answer(false));
    $("#like-btn").addEventListener("click", () => answer(true));
    drawStack();

    function drawStack() {
      const i = s.answers.length;
      $("#swipe-progress").textContent = `Card ${i + 1} of ${s.deck.length}`;
      const stack = $("#stack");
      stack.innerHTML = s.deck.slice(i, i + 3).map((id, j) => {
        const r = Engine.byId(id);
        if (!r) return "";
        const emoji = CUISINE_EMOJI[r.cuisine[0]] || "🍽️";
        return `
          <div class="swipe-card" data-depth="${j}" style="z-index:${10 - j}">
            <div class="swipe-card-top" style="background:${REEL_GRADIENTS[(i + j) % REEL_GRADIENTS.length]}">
              <span class="swipe-emoji">${emoji}</span>
              <span class="stamp stamp-like">LIKE</span>
              <span class="stamp stamp-nope">NOPE</span>
            </div>
            <div class="swipe-card-body">
              <span class="badge badge-${r.category}">${categoryLabel(r.category)}</span>
              <h2>${r.name}</h2>
              <p class="muted small">${r.hood}, ${r.borough} · ${Engine.dollars(r.price)} · ${bookLabel(r.book)}</p>
              <p class="swipe-blurb">${r.blurb}</p>
              <p class="swipe-dish">⭐ ${r.dishes[0][0]} — <span class="muted">${r.dishes[0][1]}</span></p>
            </div>
          </div>`;
      }).join("") || "";
      attachDrag();
    }

    function attachDrag() {
      const card = $(".swipe-card[data-depth='0']");
      if (!card) return;
      let startX = 0, dx = 0, dragging = false;
      card.addEventListener("pointerdown", (e) => {
        dragging = true; startX = e.clientX; card.setPointerCapture(e.pointerId);
        card.style.transition = "none";
      });
      card.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        dx = e.clientX - startX;
        card.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
        const like = card.querySelector(".stamp-like"), nope = card.querySelector(".stamp-nope");
        like.style.opacity = Math.max(0, Math.min(1, dx / 80));
        nope.style.opacity = Math.max(0, Math.min(1, -dx / 80));
      });
      const release = () => {
        if (!dragging) return;
        dragging = false;
        if (dx > 90) answer(true);
        else if (dx < -90) answer(false);
        else { card.style.transition = "transform 0.2s"; card.style.transform = ""; resetStamps(card); }
        dx = 0;
      };
      card.addEventListener("pointerup", release);
      card.addEventListener("pointercancel", release);
    }

    function resetStamps(card) {
      card.querySelector(".stamp-like").style.opacity = 0;
      card.querySelector(".stamp-nope").style.opacity = 0;
    }

    function answer(liked) {
      const card = $(".swipe-card[data-depth='0']");
      if (card) {
        card.querySelector(liked ? ".stamp-like" : ".stamp-nope").style.opacity = 1;
        card.classList.add(liked ? "fling-right" : "fling-left");
      }
      setTimeout(() => {
        s.answers.push(liked);
        saveMatch(s);
        if (s.answers.length >= s.deck.length) renderMatchCode();
        else drawStack();
      }, 240);
    }
  }

  function renderMatchCode() {
    stopReel();
    const s = loadMatch();
    if (!s) return renderDecide();
    const myCode = likesToCode(s.answers);
    const liked = s.answers.filter(Boolean).length;
    app.innerHTML = `
      <div class="panel center">
        <button class="linklike back" id="back-btn">← Home</button>
        <h1>Your swipes are in</h1>
        <p class="muted">You liked ${liked} of ${s.deck.length}. Now trade codes — text yours, type theirs, and the match appears.</p>
        <div class="code-big">${myCode}</div>
        <div class="share-row">
          <button class="pill" id="copy-code">Copy my code</button>
          ${navigator.share ? `<button class="pill" id="share-code">Text it</button>` : ""}
        </div>
        <h2 style="margin-top:26px">Partner's code</h2>
        <div class="share-row">
          <input id="partner-code" placeholder="T-XXXX" autocapitalize="characters" autocomplete="off">
          <button class="pill" id="reveal-match">Reveal the match</button>
        </div>
        <p class="hint" id="code-err"></p>
      </div>`;
    $("#back-btn").addEventListener("click", renderDecide);
    $("#copy-code").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(myCode); $("#copy-code").textContent = "Copied ✓"; } catch (e) {}
    });
    const sc = $("#share-code");
    if (sc) sc.addEventListener("click", () => navigator.share({ text: "My Theo dinner code: " + myCode }).catch(() => {}));
    $("#reveal-match").addEventListener("click", () => {
      const theirMask = codeToMask($("#partner-code").value, s.deck.length);
      if (theirMask === null) { $("#code-err").textContent = "That code doesn't look right — it should be T- plus 4 characters."; return; }
      let myMask = 0;
      s.answers.forEach((l, i) => { if (l) myMask |= (1 << i); });
      const mutual = s.deck.filter((_, i) => (myMask & theirMask) & (1 << i));
      renderMatchResult(s, mutual);
    });
  }

  function renderMatchResult(s, mutual) {
    if (!mutual.length) {
      app.innerHTML = `
        <div class="panel center">
          <h1>😅 No match this round</h1>
          <p class="muted" style="margin:12px 0 20px">Zero overlap — impressive, honestly. Deal a fresh deck (the old cards won't come back) and go again.</p>
          <button class="cta" id="redeal">🔄 Deal a new deck</button>
          <button class="linklike" id="home-btn" style="margin-top:12px">Give up and let Theo just decide</button>
        </div>`;
      $("#redeal").addEventListener("click", () => {
        const oldExcludes = s.deck.slice();
        const inputs = s.inputs || { cuisines: [], area: "anywhere", vibes: [], price: 0, occasion: null, adventure: 50 };
        const ranked = Engine.deckFor(inputs, profile, DECK_SIZE + oldExcludes.length)
          .filter((r) => !oldExcludes.includes(r.id)).slice(0, DECK_SIZE);
        saveMatch({ deck: ranked.map((r) => r.id), inputs, role: "host", answers: [] });
        renderMatchShare();
      });
      $("#home-btn").addEventListener("click", renderDecide);
      return;
    }

    const winner = Engine.byId(mutual[0]);
    const alsoMatched = mutual.slice(1).map(Engine.byId).filter(Boolean);
    app.innerHTML = `
      <div class="match-hit">
        <div class="match-burst">💥</div>
        <p class="kicker">It's a match</p>
        <h1 class="pick-name">${winner.name}</h1>
        <p class="muted">You both swiped right. The decision is made — no takebacks.</p>
        ${alsoMatched.length ? `<p class="hint" style="margin-top:10px">You also matched on ${alsoMatched.map((r) => r.name).join(", ")} — saved for next time.</p>` : ""}
        <button class="cta" id="see-plan" style="max-width:340px;margin:26px auto 0">🎉 See tonight's plan</button>
      </div>`;

    // Matched-but-not-chosen spots go to saved for future nights.
    alsoMatched.forEach((r) => { if (!profile.saved.includes(r.id)) profile.saved.push(r.id); });
    Engine.saveProfile(profile);
    clearMatch();

    $("#see-plan").addEventListener("click", () => {
      currentInputs = s.inputs || { cuisines: [], area: "anywhere", vibes: [], price: 0, occasion: null, adventure: 50 };
      const ex = Engine.explainPick(winner, currentInputs, profile);
      currentResult = {
        pick: winner,
        why: ["You both swiped right — this is a certified mutual yes 💞", ...ex.why].slice(0, 4),
        similarity: ex.similarity,
        runners: [],
      };
      spinExcludes = [];
      renderReveal();
    });
  }

  // ---------- helpers ----------

  function tasteBadge() {
    const n = profile.history.length;
    return n ? `· ${n} rated` : "";
  }

  function vibeEmoji(v) {
    return { romantic: "🕯️", sceney: "🕶️", "old-school": "🎩", cozy: "🧣", buzzy: "⚡", elegant: "🥂",
      casual: "👟", fun: "🎉", intimate: "🤫", lively: "🔊", "low-key": "🌙", grand: "🏛️" }[v] || "✨";
  }

  function occEmoji(o) {
    return { "date-night": "❤️", "special-occasion": "🎂", "casual-dinner": "🍽️", "group-hang": "👯",
      "quick-bite": "⚡", "drinks-and-snacks": "🍸", "weekend-lunch": "☀️" }[o] || "🍴";
  }

  function categoryLabel(c) {
    return { classic: "Tried & True", trendy: "Trendy", new: "New on the Scene",
      "hidden-gem": "Hidden Gem", casual: "Casual Legend", splurge: "Splurge" }[c] || Engine.cap(c);
  }

  function bookLabel(b) {
    return { "walk-in": "walk right in", easy: "easy reservation", tough: "book ahead",
      impossible: "notoriously tough table" }[b] || b;
  }

  // ---------- boot ----------
  // A #m= hash means a partner shared a Match Mode deck — join it.
  const joinHash = location.hash.match(/^#m=(.+)$/);
  if (joinHash) {
    const payload = b64urlDecode(joinHash[1]);
    history.replaceState(null, "", location.pathname);
    const deck = payload && Array.isArray(payload.d) ? payload.d.filter((id) => Engine.byId(id)) : [];
    if (deck.length >= 3) {
      saveMatch({ deck, inputs: payload.i || null, role: "guest", answers: [] });
      renderMatchJoin();
    } else {
      renderDecide();
    }
  } else {
    renderDecide();
  }
})();
