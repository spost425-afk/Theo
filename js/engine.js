/* Theo — decision engine.
 *
 * Scores every restaurant against tonight's inputs plus the learned taste
 * profile, returns one ultimate pick (with runners-up) and human-readable
 * reasons — including what the pick shares with places the user loved.
 *
 * The taste profile is a bag of per-token weights. Tokens are namespaced
 * ("vibe:sceney", "cuisine:thai", "price:4", "noise:loud", "area:midtown",
 * "bridge:handmade-pasta") so feedback can target one dimension at a time:
 * hating a place for its vibe dings that vibe everywhere, not the cuisine.
 */

const PROFILE_KEY = "theo-profile-v1";

const Engine = (() => {

  // ---------- profile persistence ----------

  function blankProfile() {
    return {
      weights: {},          // token -> signed weight
      history: [],          // {id, verdict: loved|fine|disliked, reasons: [dimension], ts}
      saved: [],            // restaurant ids
      excluded: [],         // ids never to recommend again (disliked)
      seen: {},             // id -> times recommended
      beliLinked: false,
      diets: [],            // dietary restriction ids (persist across sessions)
      homeArea: null,       // optional default neighborhood
    };
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return blankProfile();
      return Object.assign(blankProfile(), JSON.parse(raw));
    } catch (e) {
      return blankProfile();
    }
  }

  function saveProfile(p) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
  }

  function resetProfile() {
    localStorage.removeItem(PROFILE_KEY);
  }

  // ---------- tokens ----------

  const bridgeIndex = {};
  Object.entries(TASTE_BRIDGES).forEach(([bridge, ids]) => {
    ids.forEach((id) => {
      (bridgeIndex[id] = bridgeIndex[id] || []).push(bridge);
    });
  });

  function tokensFor(r) {
    const t = [];
    r.cuisine.forEach((c) => t.push("cuisine:" + c));
    r.vibe.forEach((v) => t.push("vibe:" + v));
    t.push("price:" + r.price);
    t.push("noise:" + r.noise);
    t.push("area:" + r.area);
    t.push("category:" + r.category);
    (bridgeIndex[r.id] || []).forEach((b) => t.push("bridge:" + b));
    return t;
  }

  // Which tokens each feedback dimension touches. "food" reaches cuisine and
  // the curated taste-bridges (the actual cooking identity); "vibe" reaches
  // vibe tags; etc. "service" is restaurant-specific, so it only excludes.
  const DIMENSION_TOKENS = {
    food:     (r) => r.cuisine.map((c) => "cuisine:" + c).concat((bridgeIndex[r.id] || []).map((b) => "bridge:" + b)),
    vibe:     (r) => r.vibe.map((v) => "vibe:" + v),
    value:    (r) => ["price:" + r.price],
    noise:    (r) => ["noise:" + r.noise],
    scene:    (r) => r.vibe.includes("sceney") ? ["vibe:sceney", "category:trendy"] : ["category:" + r.category],
    location: (r) => ["area:" + r.area],
    service:  () => [],
  };

  const DIMENSION_LABELS = {
    food: "the food", vibe: "the vibe", value: "the value", noise: "the noise level",
    scene: "the scene", location: "the location", service: "the service",
  };

  // ---------- learning ----------

  function recordFeedback(profile, restaurantId, verdict, reasons) {
    const r = byId(restaurantId);
    if (!r) return profile;

    profile.history = profile.history.filter((h) => h.id !== restaurantId);
    profile.history.unshift({ id: restaurantId, verdict, reasons: reasons || [], ts: Date.now() });

    const all = tokensFor(r);
    if (verdict === "loved") {
      all.forEach((t) => bump(profile, t, +1.0));
      profile.excluded = profile.excluded.filter((id) => id !== restaurantId);
    } else if (verdict === "fine") {
      all.forEach((t) => bump(profile, t, +0.15));
    } else if (verdict === "disliked") {
      profile.excluded.includes(restaurantId) || profile.excluded.push(restaurantId);
      if (reasons && reasons.length) {
        // Targeted: only the dimensions that missed take the hit.
        reasons.forEach((dim) => {
          const fn = DIMENSION_TOKENS[dim];
          if (fn) fn(r).forEach((t) => bump(profile, t, -1.5));
        });
      } else {
        all.forEach((t) => bump(profile, t, -0.4));
      }
    }
    saveProfile(profile);
    return profile;
  }

  function bump(profile, token, delta) {
    const w = (profile.weights[token] || 0) + delta;
    profile.weights[token] = Math.max(-6, Math.min(6, Math.round(w * 100) / 100));
  }

  // ---------- scoring ----------

  function byId(id) {
    return RESTAURANTS.find((r) => r.id === id);
  }

  function score(r, inputs, profile) {
    let s = r.rating * 10; // editorial base: 43-49
    const why = [];

    // Cuisine: a selected-cuisine match is a big deal; zero overlap filters out
    // unless "surprise me" is cranked (handled by caller via candidate filter).
    if (inputs.cuisines.length) {
      const hit = r.cuisine.filter((c) => inputs.cuisines.includes(c));
      if (hit.length) {
        s += 18;
        why.push("Exactly the " + hit.map(cap).join(" / ") + " you're craving");
      }
    }

    // Neighborhood (multi-select). "multiple"-location spots always qualify.
    if (inputs.areas && inputs.areas.length) {
      if (r.area === "multiple" || inputs.areas.includes(r.area)) {
        s += 12;
        why.push("Right in " + neighborhoodName(r.area === "multiple" ? inputs.areas[0] : r.area));
      }
    }

    // Price: exact fit best, one notch off tolerable.
    if (inputs.price) {
      const diff = Math.abs(r.price - inputs.price);
      if (diff === 0) { s += 10; why.push(dollars(r.price) + " — right on budget"); }
      else if (diff === 1) { s += 2; }
      else { s -= 14; }
    }

    // Vibe
    if (inputs.vibes.length) {
      const hit = r.vibe.filter((v) => inputs.vibes.includes(v));
      s += hit.length * 8;
      if (hit.length) why.push(hit.map(cap).join(", ") + " — the exact energy you asked for");
    }

    // Occasion
    if (inputs.occasion && r.occasions.includes(inputs.occasion)) {
      s += 10;
      why.push("Built for a " + inputs.occasion.replace(/-/g, " "));
    }

    // Adventure dial: 0 = old reliable, 100 = surprise us.
    const adv = inputs.adventure / 100;
    if (r.category === "new") s += adv * 14 - 3;
    if (r.category === "hidden-gem") s += adv * 12 - 2;
    if (r.category === "classic") s += (1 - adv) * 10;
    if (r.category === "trendy") s += 4; // trendy plays both sides
    if (adv > 0.65 && (r.category === "new" || r.category === "hidden-gem")) {
      why.push(r.category === "new"
        ? "Fresh on the scene (" + r.opened + ") — you'd be early"
        : "A hidden gem most people haven't found yet");
    }
    if (adv < 0.35 && r.category === "classic") {
      why.push("Tried and true — a certified classic");
    }

    // Learned taste: dot product against profile weights.
    let taste = 0;
    const tasteHits = [];
    tokensFor(r).forEach((t) => {
      const w = profile.weights[t] || 0;
      if (!w) return;
      taste += w;
      if (Math.abs(w) >= 1) tasteHits.push({ token: t, w });
    });
    // Standout override: a truly exceptional spot only eats 40% of a learned
    // aversion — "you didn't love that vibe, but this one is worth it."
    let standoutOverride = false;
    if (taste < 0 && r.standout) {
      taste *= 0.4;
      standoutOverride = true;
    }
    s += taste * 3.5;

    const pos = tasteHits.filter((h) => h.w > 0);
    if (pos.length) {
      why.push("Matches your taste: you've loved " + pos.slice(0, 2).map((h) => tokenLabel(h.token)).join(" and "));
    }
    if (standoutOverride) {
      why.push("Normally we'd steer you elsewhere on this vibe — but this place is a standout exception");
    }

    // Fatigue: don't re-pitch the same place over and over.
    s -= (profile.seen[r.id] || 0) * 6;

    return { score: s, why };
  }

  // Find the strongest "you loved X, this shares Y" connection.
  function similarityToLoved(r, profile) {
    const lovedIds = profile.history.filter((h) => h.verdict === "loved").map((h) => h.id);
    let best = null;
    lovedIds.forEach((id) => {
      if (id === r.id) return;
      const loved = byId(id);
      if (!loved) return;
      const shared = tokensFor(r).filter((t) => tokensFor(loved).includes(t) && !t.startsWith("price:"));
      const bridges = shared.filter((t) => t.startsWith("bridge:"));
      const weight = shared.length + bridges.length * 2; // bridges are the strong signal
      if (weight >= 2 && (!best || weight > best.weight)) {
        best = { loved, shared, bridges, weight };
      }
    });
    if (!best) return null;
    const parts = [];
    best.bridges.slice(0, 2).forEach((b) => parts.push(bridgeLabel(b.slice(7))));
    if (!parts.length) {
      // Prefer the tokens that read as taste (cuisine, vibe) over logistics (area, noise).
      const readable = best.shared.filter((t) => t.startsWith("cuisine:") || t.startsWith("vibe:"));
      (readable.length ? readable : best.shared).slice(0, 2).forEach((t) => parts.push(tokenLabel(t)));
    }
    return {
      name: best.loved.name,
      text: "Like " + best.loved.name + ", which you loved, it's got " + parts.join(" and ") + ".",
    };
  }

  // ---------- recommendation ----------

  // Filter + score + sort. includeVisited keeps previously rated (non-disliked)
  // places in the pool — used by Match Mode, where a proven favorite is a
  // legitimate deck card even if one partner has been.
  function rankCandidates(inputs, profile, excludeIds, includeVisited) {
    const exclude = new Set([...(excludeIds || []), ...profile.excluded]);
    const visited = new Set(includeVisited ? [] : profile.history.map((h) => h.id));

    // Dietary restrictions are a hard constraint — filtered up front and never
    // relaxed away (better to show fewer options than the wrong one).
    let pool = RESTAURANTS.filter((r) =>
      !exclude.has(r.id) && !visited.has(r.id) && servesDiets(r, inputs.diets));

    // Hard filters next; relax these progressively if they empty the pool.
    const filters = [
      (r) => !inputs.cuisines.length || r.cuisine.some((c) => inputs.cuisines.includes(c)),
      (r) => !inputs.areas || !inputs.areas.length || r.area === "multiple" || inputs.areas.includes(r.area),
      (r) => !inputs.price || Math.abs(r.price - inputs.price) <= 1,
    ];
    let candidates = pool.filter((r) => filters.every((f) => f(r)));
    if (candidates.length < 1) candidates = pool.filter((r) => filters[0](r) && filters[2](r));
    if (candidates.length < 1) candidates = pool.filter((r) => filters[0](r));
    if (candidates.length < 1) candidates = pool;
    // Last resort: allow repeats, but still honor dietary safety.
    if (candidates.length < 1) candidates = RESTAURANTS.filter((r) => !exclude.has(r.id) && servesDiets(r, inputs.diets));

    return candidates
      .map((r) => {
        const { score: s, why } = score(r, inputs, profile);
        return { r, s, why };
      })
      .sort((a, b) => b.s - a.s);
  }

  function recommend(inputs, profile, excludeIds) {
    const scored = rankCandidates(inputs, profile, excludeIds, false);

    // Tiny top-of-list shuffle so back-to-back spins don't feel robotic,
    // while the winner is always drawn from the genuine top tier.
    const tier = scored.slice(0, Math.min(3, scored.length));
    const pickIdx = Math.floor(Math.random() * tier.length * 0.999);
    const winner = tier[pickIdx];
    const runners = scored.filter((x) => x !== winner).slice(0, 2);

    profile.seen[winner.r.id] = (profile.seen[winner.r.id] || 0) + 1;
    saveProfile(profile);

    return {
      pick: winner.r,
      why: winner.why.slice(0, 4),
      similarity: similarityToLoved(winner.r, profile),
      runners: runners.map((x) => x.r),
    };
  }

  // Match Mode: build a shared swipe deck. Widens the vibe/occasion scoring
  // via the host's inputs but ships as explicit ids, so both phones see the
  // identical deck regardless of their own profiles.
  function deckFor(inputs, profile, n) {
    let ranked = rankCandidates(inputs, profile, [], true).map((x) => x.r);
    // Tight filters (e.g. one cuisine + one neighborhood + a diet) can yield a
    // thin list — backfill from the diet-safe pool so the deck is always full.
    if (ranked.length < n) {
      const broad = rankCandidates(Object.assign({}, inputs, { cuisines: [], areas: [] }), profile, [], true).map((x) => x.r);
      broad.forEach((r) => { if (ranked.length < n && !ranked.includes(r)) ranked.push(r); });
    }
    // Take the top tier but interleave a couple of wildcards from further
    // down so the deck doesn't feel like N flavors of the same answer.
    const top = ranked.slice(0, n - 2);
    const wild = ranked.slice(n - 2, n + 8);
    while (top.length < n && wild.length) {
      top.splice(3 + Math.floor(Math.random() * Math.max(1, top.length - 3)), 0,
        wild.splice(Math.floor(Math.random() * wild.length), 1)[0]);
    }
    return top.slice(0, n);
  }

  // Reasons + loved-place similarity for an already-chosen restaurant
  // (Match Mode winners aren't picked by recommend(), but still deserve receipts).
  function explainPick(r, inputs, profile) {
    const { why } = score(r, inputs, profile);
    return { why: why.slice(0, 4), similarity: similarityToLoved(r, profile) };
  }

  // Advisory dietary caution for the reveal (halal/kosher we can't verify).
  function dietCaution(r, inputs) {
    const flags = advisoryFlags(r, inputs.diets);
    if (!flags.length) return null;
    const names = flags.map((d) => DIET_LABELS[d].toLowerCase());
    return "Heads up: confirm " + names.join(" and ") + " options when you book — we couldn't verify them here.";
  }

  // ---------- labels ----------

  function cap(s) { return s.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "); }
  function dollars(p) { return "$".repeat(p); }

  function tokenLabel(t) {
    const [ns, val] = t.split(":");
    switch (ns) {
      case "cuisine": return cap(val) + " food";
      case "vibe": return val === "sceney" ? "a see-and-be-seen scene" : "a " + val.replace(/-/g, " ") + " room";
      case "price": return dollars(+val) + " spots";
      case "noise": return val + " rooms";
      case "area": return "the " + neighborhoodName(val) + " area";
      case "category": return cap(val) + " spots";
      case "bridge": return bridgeLabel(val);
      default: return cap(val);
    }
  }

  function bridgeLabel(b) {
    const labels = {
      "handmade-pasta": "serious handmade pasta",
      "red-sauce-glamour": "glamorous red-sauce energy",
      "townhouse-romance": "that candlelit-townhouse romance",
      "old-new-york": "old New York soul",
      "scene-and-be-seen": "a celebrity-magnet scene",
      "regional-spice": "bold regional spice",
      "raw-bar-cool": "effortless raw-bar cool",
      "tasting-counter-art": "tasting-counter artistry",
      "wood-fire-and-smoke": "live fire and smoke",
      "counter-legend": "legendary counter-service status",
      "natural-wine-energy": "natural-wine energy",
    };
    return labels[b] || cap(b);
  }

  return {
    loadProfile, saveProfile, resetProfile, recordFeedback, recommend, byId,
    deckFor, explainPick, dietCaution,
    tokensFor, tokenLabel, cap, dollars,
    DIMENSION_LABELS,
  };
})();
