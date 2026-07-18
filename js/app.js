/* Theo — UI layer. Screens: decide (inputs) → reveal (the pick + hype reel)
 * → feedback, plus the taste-profile page. No framework, no build step. */

(() => {
  let profile = Engine.loadProfile();
  let currentInputs = null;
  let currentResult = null;
  let spinExcludes = [];
  let reelTimer = null;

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

  renderDecide();
})();
