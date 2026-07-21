/* Theo — UI layer. Vanilla JS, no build step.
 * Screens: compose (inputs) → thinking → reveal (pick + dish reel) → feedback,
 * the personal profile (taste + dietary), and Match Mode (shared swipe deck). */

(() => {
  let profile = Engine.loadProfile();
  let currentInputs = null;
  let currentResult = null;
  let spinExcludes = [];
  let reelTimer = null;
  let composeSel = null; // persisted mood selections across re-renders

  const MATCH_KEY = "theo-match-v1";
  const DECK_SIZE = 12;

  const $ = (sel) => document.querySelector(sel);
  const app = $("#app");

  // Warm, candlelit gradients for dish plates and swipe cards — no photos needed.
  const REEL_GRADIENTS = [
    "linear-gradient(145deg,#3a1519,#7a2f22)",
    "linear-gradient(145deg,#1f2e22,#40583a)",
    "linear-gradient(145deg,#2a1a2e,#6b3a52)",
    "linear-gradient(145deg,#2b1c10,#8a5a24)",
    "linear-gradient(145deg,#14232b,#2f5560)",
  ];

  // ---------- icons (clean line SVGs, inherit color) ----------

  const ICONS = {
    back: '<path d="M15 18l-6-6 6-6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>',
    video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z" fill="currentColor" stroke="none"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/>',
    users: '<circle cx="9" cy="9" r="3"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0"/><path d="M16 6.5a3 3 0 0 1 0 5.8M15.5 14a5.5 5.5 0 0 1 5 6"/>',
    bookmark: '<path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.6L5 21V4.5a1 1 0 0 1 1-1z"/>',
    shuffle: '<path d="M16 4h4v4M20 4l-6 6M4 20l6-6M16 20h4v-4M4 4l16 16" opacity="0"/><path d="M4 6h3l10 12h3M14 6h6M17 3l3 3-3 3M4 18h3l3-3.6M17 21l3-3-3-3"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
    heart: '<path d="M12 20s-7-4.6-7-9.6A3.9 3.9 0 0 1 12 7a3.9 3.9 0 0 1 7 3.4C19 15.4 12 20 12 20z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    sliders: '<path d="M4 8h10M18 8h2M4 16h2M10 16h10"/><circle cx="16" cy="8" r="2.2"/><circle cx="8" cy="16" r="2.2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
    star: '<path d="M12 4l2.3 5 5.2.5-3.9 3.5 1.2 5.2L12 20.8 7.2 23.7l1.2-5.2L4.5 15l5.2-.5z" transform="scale(0.9) translate(1.2,-1.5)"/>',
    leaf: '<path d="M5 19C5 11 11 5 19 5c0 8-6 14-14 14z"/><path d="M5 19c3-5 6-8 11-10"/>',
  };
  function svg(name, cls) {
    return `<svg class="ic ${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ""}</svg>`;
  }

  // ---------- screen: compose ----------

  function defaultCompose() {
    return {
      cuisines: [], areas: profile.homeArea ? [profile.homeArea] : [],
      vibes: [], price: 0, occasion: null, adventure: 50,
    };
  }
  if (!composeSel) composeSel = defaultCompose();

  function renderDecide() {
    stopReel();
    const chip = (val, label, on) => `<button class="pill-chip${on ? " on" : ""}" data-val="${val}">${label}</button>`;
    const dietCount = profile.diets.length;

    app.innerHTML = `
      <div class="topbar">
        <button class="ghost-btn" id="nav-profile">${svg("user")}<span>Profile${dietCount ? ` · ${dietCount} dietary` : ""}</span></button>
      </div>
      <header class="masthead">
        <div class="wordmark">Theo</div>
        <p class="lede">Two of you. One good meal. No more <em>"I don't know, what do you want."</em></p>
      </header>

      <section class="hero-actions">
        <button class="btn-primary big" id="surprise-btn">Surprise us tonight</button>
        <span class="or">or set the scene</span>
      </section>

      <section class="card compose">
        <div class="field">
          <label class="field-label">Craving</label>
          <div class="pill-wrap" id="cuisine-wrap">
            ${CUISINES.map((x) => chip(x, Engine.cap(x), composeSel.cuisines.includes(x))).join("")}
          </div>
        </div>

        <div class="field">
          <label class="field-label">Neighborhoods</label>
          <div class="hood-tags" id="hood-tags"></div>
          <div class="hood-search">
            ${svg("search")}
            <input id="hood-search" type="text" placeholder="Search a neighborhood — e.g. Upper East Side" autocomplete="off">
          </div>
          <div class="hood-results" id="hood-results"></div>
        </div>

        <div class="field">
          <label class="field-label">Budget</label>
          <div class="segmented" id="price-seg">
            ${[[1, "$", "Cheap eats"], [2, "$$", "Casual"], [3, "$$$", "Night out"], [4, "$$$$", "Go big"]]
              .map(([v, sym, lbl]) => `<button class="seg${composeSel.price === v ? " on" : ""}" data-val="${v}"><span class="seg-sym">${sym}</span><span class="seg-lbl">${lbl}</span></button>`).join("")}
          </div>
        </div>

        <div class="field">
          <label class="field-label">Vibe</label>
          <div class="pill-wrap" id="vibe-wrap">
            ${VIBES.map((v) => chip(v, Engine.cap(v), composeSel.vibes.includes(v))).join("")}
          </div>
        </div>

        <div class="field">
          <label class="field-label">Occasion</label>
          <div class="pill-wrap" id="occasion-wrap">
            ${OCCASIONS.map((o) => chip(o, Engine.cap(o), composeSel.occasion === o)).join("")}
          </div>
        </div>

        <div class="field">
          <label class="field-label">${svg("sliders", "inline")} Adventure</label>
          <input type="range" id="adventure" class="range" min="0" max="100" value="${composeSel.adventure}">
          <div class="range-ends"><span>Tried &amp; true</span><span>Something new</span></div>
        </div>

        <div class="compose-actions">
          <button class="btn-primary" id="decide-btn">Find our table</button>
          <button class="btn-secondary" id="match-btn">${svg("heart")}<span>Swipe to decide, together</span></button>
          ${loadMatch() ? `<button class="link-btn" id="resume-match">Resume your match in progress →</button>` : ""}
        </div>
      </section>

      <footer class="footer">${RESTAURANTS.length} of New York's best — icons, newcomers, and neighborhood secrets.</footer>
    `;

    // multi-select pills
    ["cuisine-wrap", "vibe-wrap"].forEach((id) => {
      const key = id === "cuisine-wrap" ? "cuisines" : "vibes";
      $("#" + id).addEventListener("click", (e) => {
        const b = e.target.closest(".pill-chip"); if (!b) return;
        const v = b.dataset.val, arr = composeSel[key];
        const i = arr.indexOf(v);
        if (i >= 0) arr.splice(i, 1); else arr.push(v);
        b.classList.toggle("on");
      });
    });
    // single-select occasion
    $("#occasion-wrap").addEventListener("click", (e) => {
      const b = e.target.closest(".pill-chip"); if (!b) return;
      const v = b.dataset.val, was = composeSel.occasion === v;
      $("#occasion-wrap").querySelectorAll(".pill-chip").forEach((c) => c.classList.remove("on"));
      composeSel.occasion = was ? null : v;
      if (!was) b.classList.add("on");
    });
    // budget segmented
    $("#price-seg").addEventListener("click", (e) => {
      const b = e.target.closest(".seg"); if (!b) return;
      const v = +b.dataset.val, was = composeSel.price === v;
      $("#price-seg").querySelectorAll(".seg").forEach((c) => c.classList.remove("on"));
      composeSel.price = was ? 0 : v;
      if (!was) b.classList.add("on");
    });
    // adventure
    $("#adventure").addEventListener("input", (e) => { composeSel.adventure = +e.target.value; });

    // neighborhoods
    renderHoodTags();
    renderHoodResults("");
    $("#hood-search").addEventListener("input", (e) => renderHoodResults(e.target.value));

    $("#surprise-btn").addEventListener("click", () => {
      currentInputs = Object.assign(readInputs(), { cuisines: [], areas: [], vibes: [], occasion: null, adventure: 72 });
      spinExcludes = [];
      renderThinking();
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

  function renderHoodTags() {
    const c = $("#hood-tags"); if (!c) return;
    c.innerHTML = composeSel.areas.length
      ? composeSel.areas.map((id) =>
          `<span class="hood-tag">${neighborhoodName(id)}<button class="hood-tag-x" data-id="${id}" aria-label="Remove ${neighborhoodName(id)}">${svg("x")}</button></span>`).join("")
      : `<span class="hood-empty">Anywhere in the city</span>`;
    c.querySelectorAll(".hood-tag-x").forEach((b) => b.addEventListener("click", () => {
      composeSel.areas = composeSel.areas.filter((a) => a !== b.dataset.id);
      renderHoodTags(); renderHoodResults($("#hood-search").value);
    }));
  }

  function renderHoodResults(q) {
    const box = $("#hood-results"); if (!box) return;
    const query = (q || "").trim().toLowerCase();
    let html = "";
    neighborhoodsByZone().forEach((g) => {
      const hoods = g.hoods.filter((h) =>
        !composeSel.areas.includes(h.id) &&
        (!query || h.name.toLowerCase().includes(query) || g.zone.name.toLowerCase().includes(query)));
      if (!hoods.length) return;
      html += `<div class="hood-group"><div class="hood-zone">${g.zone.name}</div>` +
        hoods.map((h) => `<button class="hood-opt" data-id="${h.id}">${h.name}<span class="hood-count">${h.count}</span></button>`).join("") +
        `</div>`;
    });
    box.innerHTML = html || `<div class="hood-none">No neighborhood matches “${q}”.</div>`;
    box.querySelectorAll(".hood-opt").forEach((b) => b.addEventListener("click", () => {
      if (!composeSel.areas.includes(b.dataset.id)) composeSel.areas.push(b.dataset.id);
      const search = $("#hood-search"); if (search) search.value = "";
      renderHoodTags(); renderHoodResults("");
    }));
  }

  function readInputs() {
    return {
      cuisines: composeSel.cuisines.slice(),
      areas: composeSel.areas.slice(),
      vibes: composeSel.vibes.slice(),
      price: composeSel.price,
      occasion: composeSel.occasion,
      adventure: composeSel.adventure,
      diets: profile.diets.slice(),
    };
  }

  // ---------- screen: thinking ----------

  const THINKING_LINES = [
    "Reading the room…",
    "Weighing cravings against the mood…",
    "Checking who just got discovered…",
    "Cross-referencing your taste…",
    "Overruling “I don't know”…",
  ];

  function renderThinking() {
    app.innerHTML = `
      <div class="thinking">
        <div class="candle"><span class="flame"></span></div>
        <p id="think-line">${THINKING_LINES[0]}</p>
      </div>`;
    let i = 0;
    const int = setInterval(() => {
      i++;
      const el = $("#think-line");
      if (el && i < THINKING_LINES.length) el.textContent = THINKING_LINES[i];
    }, 430);
    setTimeout(() => {
      clearInterval(int);
      currentResult = Engine.recommend(currentInputs, profile, spinExcludes);
      renderReveal();
    }, 1850);
  }

  // ---------- screen: reveal ----------

  function slugTag(name) { return name.toLowerCase().replace(/[^a-z0-9]/g, ""); }

  function renderReveal() {
    const { pick, why, similarity, runners } = currentResult;
    const savedNow = profile.saved.includes(pick.id);
    const caution = Engine.dietCaution(pick, currentInputs || { diets: profile.diets });

    const igUrl = `https://www.instagram.com/explore/tags/${slugTag(pick.name)}/`;
    const ttUrl = `https://www.tiktok.com/search?q=${encodeURIComponent(pick.name + " nyc")}`;
    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pick.name + " " + pick.hood + " " + pick.borough)}`;
    const resyUrl = `https://resy.com/cities/new-york-ny/search?query=${encodeURIComponent(pick.name)}`;
    const beliUrl = `https://www.google.com/search?q=${encodeURIComponent(pick.name + " " + pick.borough + " beli")}`;

    app.innerHTML = `
      <div class="reveal">
        <button class="link-btn back" id="back-btn">${svg("back")}Change the mood</button>
        <p class="eyebrow">Tonight, you're going to</p>
        <h1 class="pick-name">${pick.name}</h1>
        <p class="pick-meta">
          <span class="tag-cat cat-${pick.category}">${categoryLabel(pick.category)}</span>
          ${neighborhoodName(pick.area)}, ${pick.borough} · ${Engine.dollars(pick.price)} · ${bookLabel(pick.book)}
        </p>
        <p class="blurb">${pick.blurb}</p>

        <div class="reel" id="reel">
          <div class="reel-progress">${pick.dishes.map(() => `<span class="bar"><i></i></span>`).join("")}</div>
          <div class="reel-stage" id="reel-stage"></div>
          <div class="reel-tap left" id="reel-prev" aria-label="Previous dish"></div>
          <div class="reel-tap right" id="reel-next" aria-label="Next dish"></div>
        </div>
        <p class="reel-caption">See it for real —
          <a target="_blank" rel="noopener" href="${igUrl}">Instagram reels</a> ·
          <a target="_blank" rel="noopener" href="${ttUrl}">TikTok visits</a>
        </p>

        <div class="why">
          <h3>Why this pick</h3>
          <ul>${why.map((w) => `<li>${w}</li>`).join("")}</ul>
          ${similarity ? `<p class="note note-taste">${similarity.text}</p>` : ""}
          ${caution ? `<p class="note note-diet">${svg("leaf")} ${caution}</p>` : ""}
        </div>

        <div class="act-grid">
          <a class="act" target="_blank" rel="noopener" href="${igUrl}">${svg("instagram")}<span>Instagram</span></a>
          <a class="act" target="_blank" rel="noopener" href="${ttUrl}">${svg("video")}<span>TikTok</span></a>
          <a class="act" target="_blank" rel="noopener" href="${mapUrl}">${svg("pin")}<span>Map</span></a>
          <a class="act" target="_blank" rel="noopener" href="${resyUrl}">${svg("calendar")}<span>Book on Resy</span></a>
          <a class="act" target="_blank" rel="noopener" href="${beliUrl}">${svg("users")}<span>Find on Beli</span></a>
        </div>

        <div class="decide-row">
          <button class="chip-btn" id="save-btn">${svg("bookmark")}<span>${savedNow ? "Saved" : "Save for later"}</span></button>
          <button class="chip-btn" id="spin-btn">${svg("shuffle")}<span>Spin again</span></button>
          <button class="chip-btn primary" id="been-btn">${svg("check")}<span>We went — rate it</span></button>
        </div>

        ${runners.length ? `
        <div class="runners">
          <h3>If not, then</h3>
          ${runners.map((r) => `
            <button class="runner" data-id="${r.id}">
              <div class="runner-top"><strong>${r.name}</strong><span class="runner-meta">${neighborhoodName(r.area)} · ${Engine.dollars(r.price)}</span></div>
              <div class="runner-blurb">${r.blurb}</div>
            </button>`).join("")}
        </div>` : ""}
      </div>
    `;

    startReel(pick);

    $("#back-btn").addEventListener("click", renderDecide);
    $("#spin-btn").addEventListener("click", () => { spinExcludes.push(pick.id); renderThinking(); });
    $("#save-btn").addEventListener("click", () => {
      if (!profile.saved.includes(pick.id)) profile.saved.push(pick.id);
      Engine.saveProfile(profile);
      $("#save-btn").querySelector("span").textContent = "Saved";
    });
    $("#been-btn").addEventListener("click", () => renderFeedback(pick));
    document.querySelectorAll(".runner").forEach((el) => el.addEventListener("click", () => {
      const r = Engine.byId(el.dataset.id);
      const ex = Engine.explainPick(r, currentInputs, profile);
      profile.seen[r.id] = (profile.seen[r.id] || 0) + 1; Engine.saveProfile(profile);
      currentResult = { pick: r, why: ex.why, similarity: ex.similarity, runners: [pick, ...runners].filter((x) => x.id !== r.id).slice(0, 2) };
      window.scrollTo(0, 0); renderReveal();
    }));
  }

  // Stories-style auto-advancing dish reel — typographic, no icons.
  function startReel(pick) {
    let idx = 0;
    const stage = $("#reel-stage");
    const bars = [...document.querySelectorAll(".reel-progress .bar i")];

    function show(i) {
      idx = (i + pick.dishes.length) % pick.dishes.length;
      const [name, desc] = pick.dishes[idx];
      stage.style.background = REEL_GRADIENTS[idx % REEL_GRADIENTS.length];
      stage.innerHTML = `
        <div class="reel-index">Signature · ${idx + 1} of ${pick.dishes.length}</div>
        <div class="reel-dish">${name}</div>
        <div class="reel-desc">${desc}</div>
        <div class="reel-venue">${pick.name}</div>`;
      bars.forEach((b, j) => { b.style.transition = "none"; b.style.width = j < idx ? "100%" : "0%"; });
      requestAnimationFrame(() => { bars[idx].style.transition = "width 3.4s linear"; bars[idx].style.width = "100%"; });
    }
    const advance = () => { clearInterval(reelTimer); show(idx + 1); reelTimer = setInterval(() => show(idx + 1), 3500); };
    stopReel();
    show(0);
    reelTimer = setInterval(() => show(idx + 1), 3500);
    $("#reel-next").addEventListener("click", advance);
    $("#reel-prev").addEventListener("click", () => { clearInterval(reelTimer); show(idx - 1); reelTimer = setInterval(() => show(idx + 1), 3500); });
  }

  function stopReel() { if (reelTimer) { clearInterval(reelTimer); reelTimer = null; } }

  // ---------- screen: feedback ----------

  function renderFeedback(pick) {
    stopReel();
    app.innerHTML = `
      <div class="card feedback">
        <button class="link-btn back" id="back-btn">${svg("back")}Back</button>
        <h1 class="card-title">How was ${pick.name}?</h1>
        <div class="verdicts">
          <button class="verdict loved" data-v="loved"><b>Loved it</b><small>More like this</small></button>
          <button class="verdict fine" data-v="fine"><b>It was fine</b><small>No strong feelings</small></button>
          <button class="verdict nope" data-v="disliked"><b>Not for us</b><small>Steer away</small></button>
        </div>
        <div id="reasons-block" class="hidden">
          <p class="field-label">What missed? <span class="muted">We'll avoid only that — not everything like it.</span></p>
          <div class="pill-wrap" id="reason-wrap">
            ${Object.entries(Engine.DIMENSION_LABELS).map(([k, v]) => `<button class="pill-chip" data-val="${k}">${v}</button>`).join("")}
          </div>
          <button class="btn-primary" id="submit-dislike">Note it</button>
        </div>
        <p id="fb-done" class="hidden note note-taste"></p>
      </div>`;

    $("#back-btn").addEventListener("click", renderReveal);
    document.querySelectorAll(".verdict").forEach((btn) => {
      btn.addEventListener("click", () => {
        const v = btn.dataset.v;
        if (v === "disliked") {
          document.querySelectorAll(".verdict").forEach((b) => b.classList.remove("on"));
          btn.classList.add("on");
          $("#reasons-block").classList.remove("hidden");
          return;
        }
        profile = Engine.recordFeedback(profile, pick.id, v, []);
        finishFeedback(v === "loved"
          ? "Noted. We'll hunt down more places with this exact DNA."
          : "Okay — we'll keep that in mind, lightly.");
      });
    });
    $("#reason-wrap").addEventListener("click", (e) => {
      const b = e.target.closest(".pill-chip"); if (b) b.classList.toggle("on");
    });
    $("#submit-dislike").addEventListener("click", () => {
      const reasons = [...document.querySelectorAll("#reason-wrap .pill-chip.on")].map((el) => el.dataset.val);
      profile = Engine.recordFeedback(profile, pick.id, "disliked", reasons);
      finishFeedback(reasons.length
        ? "Understood — we'll steer away from " + reasons.map((r) => Engine.DIMENSION_LABELS[r]).join(", ") + " like that. Standouts can still earn an exception."
        : "Understood — " + pick.name + " is off the list.");
    });

    function finishFeedback(msg) {
      const rb = $("#reasons-block"); if (rb) rb.classList.add("hidden");
      const done = $("#fb-done");
      done.textContent = msg;
      done.classList.remove("hidden");
      setTimeout(renderDecide, 2200);
    }
  }

  // ---------- screen: profile ----------

  function renderProfile() {
    stopReel();
    const weights = Object.entries(profile.weights).sort((a, b) => b[1] - a[1]);
    const loves = weights.filter(([, w]) => w >= 1).slice(0, 8);
    const avoids = weights.filter(([, w]) => w <= -1).slice(-8).reverse();
    const visits = profile.history.slice(0, 12);
    const saved = profile.saved.map(Engine.byId).filter(Boolean);
    const verdictTag = (v) => v === "loved" ? '<span class="v-tag v-loved">Loved</span>'
      : v === "fine" ? '<span class="v-tag v-fine">Fine</span>' : '<span class="v-tag v-nope">Passed</span>';

    const hoodOptions = ZONES.map((z) => {
      const opts = neighborhoodsByZone().find((g) => g.zone.id === z.id);
      if (!opts) return "";
      return `<optgroup label="${z.name}">${opts.hoods.map((h) =>
        `<option value="${h.id}"${profile.homeArea === h.id ? " selected" : ""}>${h.name}</option>`).join("")}</optgroup>`;
    }).join("");

    app.innerHTML = `
      <div class="card">
        <button class="link-btn back" id="back-btn">${svg("back")}Back to deciding</button>
        <h1 class="card-title">Your profile</h1>
        <p class="muted">Theo remembers your dietary needs on every recommendation, and learns your taste from each place you rate.</p>

        <h2 class="section">Dietary restrictions</h2>
        <p class="muted small">We'll never recommend a spot that can't accommodate these. Halal and kosher we flag for you to confirm.</p>
        <div class="pill-wrap" id="diet-wrap">
          ${Object.entries(DIET_LABELS).map(([k, v]) => `<button class="pill-chip${profile.diets.includes(k) ? " on" : ""}" data-val="${k}">${v}</button>`).join("")}
        </div>

        <h2 class="section">Home neighborhood</h2>
        <p class="muted small">Optional — we'll default your search here.</p>
        <select id="home-area" class="select">
          <option value="">No default</option>
          ${hoodOptions}
        </select>

        <h2 class="section">What you love</h2>
        ${loves.length
          ? `<div class="pill-wrap static">${loves.map(([t, w]) => `<span class="pill-chip static-on">${Engine.tokenLabel(t)}</span>`).join("")}</div>`
          : `<p class="muted">Nothing yet — rate a place and Theo starts learning.</p>`}

        <h2 class="section">What we steer around</h2>
        ${avoids.length
          ? `<div class="pill-wrap static">${avoids.map(([t]) => `<span class="pill-chip static-off">${Engine.tokenLabel(t)}</span>`).join("")}</div>
             <p class="muted small">Standout restaurants can still earn an exception.</p>`
          : `<p class="muted">No aversions on file.</p>`}

        <h2 class="section">History</h2>
        ${visits.length
          ? visits.map((h) => {
              const r = Engine.byId(h.id);
              const why = h.reasons && h.reasons.length ? ` <span class="muted small">— ${h.reasons.map((x) => Engine.DIMENSION_LABELS[x]).join(", ")}</span>` : "";
              return `<div class="list-row">${verdictTag(h.verdict)}<span><strong>${r ? r.name : h.id}</strong>${why}</span></div>`;
            }).join("")
          : `<p class="muted">No visits logged yet.</p>`}

        <h2 class="section">Saved for later</h2>
        ${saved.length
          ? saved.map((r) => `<div class="list-row"><strong>${r.name}</strong><span class="muted small">${neighborhoodName(r.area)} · ${Engine.dollars(r.price)}</span></div>`).join("")
          : `<p class="muted">Nothing saved yet.</p>`}

        <h2 class="section">Beli</h2>
        <p class="muted small">Beli has no public API yet, so Theo deep-links each pick to Beli search. Link it to prep for friend overlays when the API lands.</p>
        <button class="chip-btn" id="beli-btn">${svg("users")}<span>${profile.beliLinked ? "Linked ✓ — tap to unlink" : "Link my Beli"}</span></button>

        <h2 class="section">Reset</h2>
        <button class="chip-btn danger" id="reset-btn">${svg("x")}<span>Wipe everything Theo has learned</span></button>
      </div>`;

    $("#back-btn").addEventListener("click", renderDecide);
    $("#diet-wrap").addEventListener("click", (e) => {
      const b = e.target.closest(".pill-chip"); if (!b) return;
      const v = b.dataset.val, i = profile.diets.indexOf(v);
      if (i >= 0) profile.diets.splice(i, 1); else profile.diets.push(v);
      b.classList.toggle("on");
      Engine.saveProfile(profile);
    });
    $("#home-area").addEventListener("change", (e) => {
      profile.homeArea = e.target.value || null;
      Engine.saveProfile(profile);
      if (composeSel && !composeSel.areas.length && profile.homeArea) composeSel.areas = [profile.homeArea];
    });
    $("#beli-btn").addEventListener("click", () => {
      profile.beliLinked = !profile.beliLinked; Engine.saveProfile(profile); renderProfile();
    });
    $("#reset-btn").addEventListener("click", () => {
      if (confirm("Wipe your taste profile, dietary settings, history, and saves?")) {
        Engine.resetProfile(); profile = Engine.loadProfile(); composeSel = defaultCompose(); renderDecide();
      }
    });
  }

  // ---------- match mode ----------
  // Two phones, one deck. The host's link carries the exact card list, so both
  // partners swipe the same restaurants independently. Each side's likes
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
      <div class="card">
        <button class="link-btn back" id="back-btn">${svg("back")}Back</button>
        <h1 class="card-title">Swipe to decide</h1>
        <p class="muted">Send this to your partner. You'll each swipe the same ${s.deck.length} spots on your own phones — the first place you <em>both</em> like wins.</p>
        <div class="share-row">
          <input id="share-link" readonly value="${link}">
          <button class="chip-btn" id="copy-link">Copy</button>
          ${navigator.share ? `<button class="chip-btn" id="share-link-btn">Share…</button>` : ""}
        </div>
        <p class="muted small">The deck travels inside the link, so you both see identical cards.</p>
        <button class="btn-primary" id="start-swiping">I sent it — start swiping</button>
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
      ...((i.areas || []).map(neighborhoodName)),
      i.price ? Engine.dollars(i.price) : null,
      i.occasion ? Engine.cap(i.occasion) : null,
    ].filter(Boolean);
    app.innerHTML = `
      <div class="card center">
        <h1 class="card-title">You've been invited</h1>
        <p class="muted" style="margin:10px 0 16px">Your partner wants to settle dinner the fair way: you'll each swipe the same ${s.deck.length} restaurants. Match on one, and it's decided.</p>
        ${moodBits.length ? `<div class="pill-wrap static center-wrap">${moodBits.map((m) => `<span class="pill-chip static-on">${m}</span>`).join("")}</div>` : ""}
        <button class="btn-primary" id="start-swiping">Start swiping</button>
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
          <button class="link-btn" id="back-btn">${svg("back")}Exit</button>
          <span class="muted" id="swipe-progress"></span>
        </div>
        <div class="stack" id="stack"></div>
        <div class="swipe-actions">
          <button class="swipe-btn nope" id="nope-btn" aria-label="Pass">${svg("x")}</button>
          <button class="swipe-btn like" id="like-btn" aria-label="Like">${svg("heart")}</button>
        </div>
        <p class="muted small center">Swipe right on anything you'd happily eat tonight.</p>
      </div>`;

    $("#back-btn").addEventListener("click", renderDecide);
    $("#nope-btn").addEventListener("click", () => answer(false));
    $("#like-btn").addEventListener("click", () => answer(true));
    drawStack();

    function drawStack() {
      const i = s.answers.length;
      $("#swipe-progress").textContent = `${i + 1} / ${s.deck.length}`;
      const stack = $("#stack");
      stack.innerHTML = s.deck.slice(i, i + 3).map((id, j) => {
        const r = Engine.byId(id);
        if (!r) return "";
        return `
          <div class="swipe-card" data-depth="${j}" style="z-index:${10 - j}">
            <div class="swipe-top" style="background:${REEL_GRADIENTS[(i + j) % REEL_GRADIENTS.length]}">
              <span class="tag-cat cat-${r.category}">${categoryLabel(r.category)}</span>
              <span class="swipe-title">${r.name}</span>
              <span class="stamp stamp-like">LIKE</span>
              <span class="stamp stamp-nope">NOPE</span>
            </div>
            <div class="swipe-body">
              <p class="swipe-meta">${neighborhoodName(r.area)}, ${r.borough} · ${Engine.dollars(r.price)} · ${bookLabel(r.book)}</p>
              <p class="swipe-blurb">${r.blurb}</p>
              <p class="swipe-dish"><span class="swipe-dish-label">Signature</span> ${r.dishes[0][0]}</p>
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
        card.querySelector(".stamp-like").style.opacity = Math.max(0, Math.min(1, dx / 80));
        card.querySelector(".stamp-nope").style.opacity = Math.max(0, Math.min(1, -dx / 80));
      });
      const release = () => {
        if (!dragging) return;
        dragging = false;
        if (dx > 90) answer(true);
        else if (dx < -90) answer(false);
        else { card.style.transition = "transform 0.2s"; card.style.transform = ""; card.querySelector(".stamp-like").style.opacity = 0; card.querySelector(".stamp-nope").style.opacity = 0; }
        dx = 0;
      };
      card.addEventListener("pointerup", release);
      card.addEventListener("pointercancel", release);
    }

    function answer(liked) {
      const card = $(".swipe-card[data-depth='0']");
      if (card) {
        card.querySelector(liked ? ".stamp-like" : ".stamp-nope").style.opacity = 1;
        card.classList.add(liked ? "fling-right" : "fling-left");
      }
      setTimeout(() => {
        s.answers.push(liked); saveMatch(s);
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
      <div class="card center">
        <button class="link-btn back" id="back-btn">${svg("back")}Home</button>
        <h1 class="card-title">Your swipes are in</h1>
        <p class="muted">You liked ${liked} of ${s.deck.length}. Trade codes — send yours, type theirs, and the match appears.</p>
        <div class="code-big">${myCode}</div>
        <div class="share-row center-row">
          <button class="chip-btn" id="copy-code">Copy my code</button>
          ${navigator.share ? `<button class="chip-btn" id="share-code">Text it</button>` : ""}
        </div>
        <h2 class="section">Partner's code</h2>
        <div class="share-row">
          <input id="partner-code" placeholder="T-XXXX" autocapitalize="characters" autocomplete="off">
          <button class="btn-primary slim" id="reveal-match">Reveal</button>
        </div>
        <p class="note note-diet hidden" id="code-err"></p>
      </div>`;
    $("#back-btn").addEventListener("click", renderDecide);
    $("#copy-code").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(myCode); $("#copy-code").textContent = "Copied ✓"; } catch (e) {}
    });
    const sc = $("#share-code");
    if (sc) sc.addEventListener("click", () => navigator.share({ text: "My Theo dinner code: " + myCode }).catch(() => {}));
    $("#reveal-match").addEventListener("click", () => {
      const theirMask = codeToMask($("#partner-code").value, s.deck.length);
      const err = $("#code-err");
      if (theirMask === null) { err.textContent = "That code doesn't look right — it should be T- plus 4 characters."; err.classList.remove("hidden"); return; }
      let myMask = 0;
      s.answers.forEach((l, i) => { if (l) myMask |= (1 << i); });
      const mutual = s.deck.filter((_, i) => (myMask & theirMask) & (1 << i));
      renderMatchResult(s, mutual);
    });
  }

  function renderMatchResult(s, mutual) {
    if (!mutual.length) {
      app.innerHTML = `
        <div class="card center">
          <h1 class="card-title">No match this round</h1>
          <p class="muted" style="margin:12px 0 20px">Zero overlap — impressive, honestly. Deal a fresh deck (the old cards won't return) and go again.</p>
          <button class="btn-primary" id="redeal">Deal a new deck</button>
          <button class="link-btn" id="home-btn" style="margin-top:12px">Let Theo just decide</button>
        </div>`;
      $("#redeal").addEventListener("click", () => {
        const oldExcludes = s.deck.slice();
        const inputs = s.inputs || readInputs();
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
        <p class="eyebrow">It's a match</p>
        <h1 class="pick-name">${winner.name}</h1>
        <p class="muted">You both swiped right. The decision is made — no takebacks.</p>
        ${alsoMatched.length ? `<p class="muted small" style="margin-top:10px">You also matched on ${alsoMatched.map((r) => r.name).join(", ")} — saved for next time.</p>` : ""}
        <button class="btn-primary" id="see-plan" style="max-width:320px;margin:26px auto 0">See tonight's plan</button>
      </div>`;

    alsoMatched.forEach((r) => { if (!profile.saved.includes(r.id)) profile.saved.push(r.id); });
    Engine.saveProfile(profile);
    clearMatch();

    $("#see-plan").addEventListener("click", () => {
      currentInputs = s.inputs || readInputs();
      const ex = Engine.explainPick(winner, currentInputs, profile);
      currentResult = {
        pick: winner,
        why: ["You both swiped right — a certified mutual yes.", ...ex.why].slice(0, 4),
        similarity: ex.similarity,
        runners: [],
      };
      spinExcludes = [];
      renderReveal();
    });
  }

  // ---------- helpers ----------

  function categoryLabel(c) {
    return { classic: "Tried & True", trendy: "Trendy", new: "New on the Scene",
      "hidden-gem": "Hidden Gem", casual: "Casual Legend", splurge: "Splurge" }[c] || Engine.cap(c);
  }
  function bookLabel(b) {
    return { "walk-in": "walk right in", easy: "easy reservation", tough: "book ahead",
      impossible: "tough table" }[b] || b;
  }

  // ---------- boot ----------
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
