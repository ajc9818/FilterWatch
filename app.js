// FilterWatch Processing Layer: Official Poster Cover Hydration, Forgiving Search & Brand Icons

const state = {
  query: "",
  tier: "all",
  mediaType: "all",
  activeSubs: new Set(["Netflix", "Hulu", "Prime Video"]),
  watchlist: JSON.parse(localStorage.getItem("filterwatch_list") || "[]"),
  posterCache: JSON.parse(localStorage.getItem("filterwatch_posters_v1") || "{}"),
  lastMergedResults: []
};

let debounceTimer = null;
let latestSearchId = 0;

const PLATFORM_ICONS = {
  "Netflix": { abbr: "N", bg: "#e50914", fg: "#ffffff", style: "font-weight:900;font-size:1.05rem;" },
  "Hulu": { abbr: "hulu", bg: "#1ce783", fg: "#04130b", style: "font-weight:900;font-size:0.72rem;letter-spacing:-0.03em;" },
  "HBO Max": { abbr: "HBO", bg: "#18181b", fg: "#ffffff", style: "font-weight:900;font-size:0.74rem;border:1px solid #a855f7;" },
  "Disney+": { abbr: "D+", bg: "#113ccf", fg: "#ffffff", style: "font-weight:800;font-size:0.85rem;" },
  "Prime Video": { abbr: "prime", bg: "#00a8e1", fg: "#ffffff", style: "font-weight:800;font-size:0.68rem;" },
  "Peacock": { abbr: "P", bg: "#000000", fg: "#facc15", style: "font-weight:900;font-size:1rem;border:1px solid #facc15;" },
  "Apple TV+": { abbr: "tv+", bg: "#1c1c1e", fg: "#ffffff", style: "font-weight:700;font-size:0.76rem;border:1px solid #52525b;" },
  "Crunchyroll": { abbr: "CR", bg: "#f47521", fg: "#ffffff", style: "font-weight:900;font-size:0.8rem;" },
  "Paramount+": { abbr: "P+", bg: "#0064ff", fg: "#ffffff", style: "font-weight:800;font-size:0.85rem;" },
  "Tubi": { abbr: "tubi", bg: "#fa382f", fg: "#ffffff", style: "font-weight:900;font-size:0.72rem;" },
  "Pluto TV": { abbr: "pluto", bg: "#fff200", fg: "#111111", style: "font-weight:900;font-size:0.66rem;" },
  "CBS": { abbr: "CBS", bg: "#03396c", fg: "#ffffff", style: "font-weight:900;font-size:0.72rem;" }
};

const AI_INTENT_EXPANSIONS = {
  "pixar": ["Toy Story", "Finding Nemo", "The Incredibles", "Inside Out", "Coco", "Cars", "Monsters Inc", "Ratatouille", "WALL-E", "Up"],
  "disney": ["Lion King", "Frozen", "Moana", "Aladdin", "Toy Story", "Encanto", "Lilo & Stitch", "Beauty and the Beast"],
  "marvel": ["Spider-Man", "Avengers", "Iron Man", "Black Panther", "Guardians of the Galaxy", "Loki"],
  "star wars": ["The Mandalorian", "Star Wars", "Andor", "Ahsoka", "Obi-Wan Kenobi"]
};

const STOP_WORDS = new Set(["the", "a", "an", "movie", "movies", "show", "shows", "series", "watch", "stream", "streaming", "on", "where", "to"]);

function getBrandBadge(platformName) {
  const brand = PLATFORM_ICONS[platformName];
  if (brand) {
    return `<span class="brand-icon" style="background:${brand.bg};color:${brand.fg};${brand.style}" title="${platformName}">${brand.abbr}</span>`;
  }
  const initials = platformName.slice(0, 3).toUpperCase();
  return `<span class="brand-icon" style="background:#334155;color:#f8fafc;font-size:0.72rem;font-weight:800;" title="${platformName}">${initials}</span>`;
}

function normalizeText(str) {
  return (str || "").toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
}

function getSearchTokens(str) {
  const expanded = normalizeText(str)
    .replace(/\bspiderman\b/g, "spider man")
    .replace(/\bbatman\b/g, "bat man")
    .replace(/\bsuperman\b/g, "super man")
    .replace(/\bironman\b/g, "iron man");
  const tokens = expanded.split(" ").filter((t) => t.length > 0 && !STOP_WORDS.has(t));
  return tokens.length > 0 ? tokens : expanded.split(" ").filter(Boolean);
}

function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 99;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

function forgivingMatchScore(item, rawQuery) {
  const normQuery = normalizeText(rawQuery);
  if (!normQuery) return 50;

  const qTokens = getSearchTokens(rawQuery);
  const titleNorm = normalizeText(item.title).replace(/\bspiderman\b/g, "spider man");
  const titleWords = titleNorm.split(" ");
  const fullBlob = `${titleNorm} ${normalizeText(item.genre)} ${item.availability
    .map((a) => normalizeText(a.platform))
    .join(" ")}`;

  if (titleNorm === normQuery) return 150;
  if (titleNorm.includes(normQuery)) return 115;

  let matchedTokens = 0;
  for (const qt of qTokens) {
    if (fullBlob.includes(qt)) {
      matchedTokens += 1;
      continue;
    }
    const maxTypos = qt.length >= 6 ? 2 : qt.length >= 4 ? 1 : 0;
    if (maxTypos > 0 && titleWords.some((tw) => editDistance(qt, tw) <= maxTypos)) {
      matchedTokens += 0.85;
    }
  }

  const ratio = matchedTokens / Math.max(qTokens.length, 1);
  if (ratio < 0.45) return 0;

  let score = Math.round(ratio * 95);
  if (titleNorm.startsWith(qTokens[0] || "")) score += 15;
  if (item.poster || state.posterCache[`${item.title}_${item.type}`]) score += 8;
  return score;
}

function fetchJsonp(url) {
  return new Promise((resolve) => {
    const callbackName = "fw_jsonp_" + Math.random().toString(36).slice(2, 10);
    const script = document.createElement("script");
    const timer = setTimeout(() => {
      cleanup();
      resolve({ results: [] });
    }, 5000);

    function cleanup() {
      clearTimeout(timer);
      delete window[callbackName];
      if (script.parentNode) script.parentNode.removeChild(script);
    }

    window[callbackName] = (data) => {
      cleanup();
      resolve(data || { results: [] });
    };

    const sep = url.includes("?") ? "&" : "?";
    script.src = `${url}${sep}callback=${callbackName}`;
    script.onerror = () => {
      cleanup();
      resolve({ results: [] });
    };
    document.head.appendChild(script);
  });
}

function getFallbackPosterDataUri(title, color) {
  const cleanTitle = title.replace(/[^\x20-\x7E]/g, "").slice(0, 22);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${color}"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs>
    <rect width="200" height="300" fill="url(#g)"/>
    <rect x="14" y="14" width="172" height="272" rx="10" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
    <circle cx="100" cy="115" r="34" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="3"/>
    <polygon points="92,100 92,130 118,115" fill="rgba(255,255,255,0.85)"/>
    <text x="100" y="190" fill="#ffffff" font-family="Arial, sans-serif" font-size="14" font-weight="bold" text-anchor="middle">${cleanTitle}</text>
  </svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

async function fetchOfficialPosterForItem(item) {
  const cacheKey = `${item.title}_${item.type}_v2`;
  if (state.posterCache[cacheKey]) {
    item.poster = state.posterCache[cacheKey];
    return;
  }

  try {
    if (item.type === "Movie") {
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(item.title)}&country=US&media=movie&entity=movie&limit=8`;
      let data = await fetch(url).then((r) => r.json()).catch(() => null);
      if (!data || !data.results || data.results.length === 0) {
        data = await fetchJsonp(url);
      }
      const results = (data && data.results) || [];
      const normTarget = normalizeText(item.title);
      const bestMovie =
        results.find(
          (m) =>
            normalizeText(m.trackName) === normTarget &&
            (!item.year || String(m.releaseDate || "").startsWith(String(item.year)))
        ) ||
        results.find((m) => normalizeText(m.trackName).includes(normTarget)) ||
        results[0];

      if (bestMovie && bestMovie.artworkUrl100) {
        const posterUrl = bestMovie.artworkUrl100.replace("100x100bb", "300x300bb");
        item.poster = posterUrl;
        state.posterCache[cacheKey] = posterUrl;
      }
    } else {
      const res = await fetch(
        `https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(item.title)}`
      );
      if (res.ok) {
        const show = await res.json();
        if (show && show.image && show.image.medium) {
          item.poster = show.image.medium;
          state.posterCache[cacheKey] = show.image.medium;
        }
      }
    }
  } catch (e) {}
}

async function hydrateCatalogPosters() {
  const missing = STREAMING_CATALOG.filter((item) => {
    const cacheKey = `${item.title}_${item.type}_v2`;
    if (state.posterCache[cacheKey]) {
      item.poster = state.posterCache[cacheKey];
      return false;
    }
    return !item.poster;
  });

  if (missing.length === 0) return;

  for (const item of missing) {
    await fetchOfficialPosterForItem(item);
  }
  localStorage.setItem("filterwatch_posters_v1", JSON.stringify(state.posterCache));
  updateView(false);
}

function inferStreamingPlatforms(metaBlob, rentPrice = "$3.99") {
  const blob = metaBlob.toLowerCase();
  const options = [];

  if (
    blob.includes("disney") ||
    blob.includes("pixar") ||
    blob.includes("marvel") ||
    blob.includes("lucasfilm") ||
    blob.includes("star wars") ||
    blob.includes("20th century") ||
    blob.includes("toy story") ||
    blob.includes("finding nemo") ||
    blob.includes("finding dory") ||
    blob.includes("incredibles") ||
    blob.includes("cars") ||
    blob.includes("monsters, inc") ||
    blob.includes("ratatouille") ||
    blob.includes("wall-e") ||
    blob.includes("coco") ||
    blob.includes("inside out") ||
    blob.includes("frozen") ||
    blob.includes("moana") ||
    blob.includes("lion king") ||
    blob.includes("encanto")
  ) {
    options.push({ platform: "Disney+", tier: "sub", label: "Included with Subscription", price: "$0.00" });
  } else if (
    blob.includes("warner bros") ||
    blob.includes("dc comics") ||
    blob.includes("new line") ||
    blob.includes("hbo") ||
    blob.includes("harry potter") ||
    blob.includes("batman") ||
    blob.includes("young sheldon") ||
    blob.includes("big bang theory")
  ) {
    options.push({ platform: "HBO Max", tier: "sub", label: "Included with Subscription", price: "$0.00" });
  } else if (
    blob.includes("universal") ||
    blob.includes("dreamworks") ||
    blob.includes("illumination") ||
    blob.includes("shrek") ||
    blob.includes("despicable me")
  ) {
    options.push({ platform: "Peacock", tier: "sub", label: "Included with Subscription", price: "$0.00" });
  } else if (
    blob.includes("paramount") ||
    blob.includes("cbs") ||
    blob.includes("nickelodeon") ||
    blob.includes("spongebob")
  ) {
    options.push({ platform: "Paramount+", tier: "sub", label: "Included with Subscription", price: "$0.00" });
  } else if (blob.includes("netflix")) {
    options.push({ platform: "Netflix", tier: "sub", label: "Included with Subscription", price: "$0.00" });
  } else if (blob.includes("hulu")) {
    options.push({ platform: "Hulu", tier: "sub", label: "Included with Subscription", price: "$0.00" });
  } else if (blob.includes("sony") || blob.includes("columbia") || blob.includes("spider-man") || blob.includes("spiderman")) {
    options.push({ platform: "Disney+", tier: "sub", label: "Included with Subscription", price: "$0.00" });
  } else if (blob.includes("lionsgate") || blob.includes("mgm")) {
    options.push({ platform: "Tubi", tier: "free", label: "Free with Ads", price: "Free" });
    options.push({ platform: "Prime Video", tier: "sub", label: "Included with Subscription", price: "$0.00" });
  }

  options.push({ platform: "Apple TV+", tier: "rent", label: "Rent / Buy", price: rentPrice });
  if (!options.some((o) => o.platform === "Prime Video")) {
    options.push({ platform: "Prime Video", tier: "rent", label: "Rent / Buy", price: rentPrice });
  }

  return options;
}

const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const clearBtn = document.getElementById("clear-btn");
const aiDropdown = document.getElementById("ai-suggestions-dropdown");
const aiSuggestionsList = document.getElementById("ai-suggestions-list");
const aiIntentHint = document.getElementById("ai-intent-hint");
const accessPills = document.querySelectorAll("#access-filters .filter-pill");
const typePills = document.querySelectorAll("#type-filters .type-pill");
const subCheckboxes = document.querySelectorAll("#my-subscriptions input[type='checkbox']");
const resultsContainer = document.getElementById("results-container");
const resultsCount = document.getElementById("results-count");
const watchlistContainer = document.getElementById("watchlist-container");
const watchlistCount = document.getElementById("watchlist-count");

function rankAvailability(item) {
  return [...item.availability].sort((a, b) => {
    const score = (opt) => {
      if (opt.tier === "free") return 1;
      if (opt.tier === "sub" && state.activeSubs.has(opt.platform)) return 2;
      if (opt.tier === "sub") return 3;
      if (opt.tier === "addon") return 4;
      return 5;
    };
    return score(a) - score(b);
  });
}

function getBestAccessSummary(sortedOptions) {
  const freeOpt = sortedOptions.find((o) => o.tier === "free");
  if (freeOpt) return { text: `FREE on ${freeOpt.platform}`, badgeClass: "badge-free" };

  const mySubOpt = sortedOptions.find((o) => o.tier === "sub" && state.activeSubs.has(o.platform));
  if (mySubOpt) return { text: `On Your ${mySubOpt.platform}`, badgeClass: "badge-yours" };

  const anySubOpt = sortedOptions.find((o) => o.tier === "sub");
  if (anySubOpt) return { text: `${anySubOpt.platform} Sub`, badgeClass: "badge-sub" };

  const addonOpt = sortedOptions.find((o) => o.tier === "addon");
  if (addonOpt) return { text: `${addonOpt.platform} Add-On`, badgeClass: "badge-addon" };

  const rentOpt = sortedOptions[0];
  return { text: rentOpt ? `${rentOpt.price} Rent` : "Rent / Buy", badgeClass: "badge-rent" };
}

function renderAiDropdown(rankedItems, rawQuery) {
  if (!rawQuery || rawQuery.trim().length < 2 || rankedItems.length === 0) {
    aiDropdown.classList.add("hidden");
    return;
  }

  const normQ = normalizeText(rawQuery);
  const matchedExpansion = Object.keys(AI_INTENT_EXPANSIONS).find((k) => normQ.includes(k));
  aiIntentHint.textContent = matchedExpansion
    ? `Showing top ${matchedExpansion.toUpperCase()} universe matches`
    : `Top ranked matches for "${rawQuery}"`;

  const topPicks = rankedItems.slice(0, 6);
  aiSuggestionsList.innerHTML = topPicks
    .map((item, idx) => {
      const sorted = rankAvailability(item);
      const summary = getBestAccessSummary(sorted);
      const fallbackUri = getFallbackPosterDataUri(item.title, item.themeColor || "#1e293b");
      const posterSrc = item.poster || state.posterCache[`${item.title}_${item.type}`] || fallbackUri;

      return `
        <li class="ai-suggestion-item" data-title="${item.title.replace(/"/g, "&quot;")}">
          <img src="${posterSrc}" alt="" class="ai-mini-poster" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${fallbackUri}';">
          <div class="ai-suggestion-info">
            <div class="ai-suggestion-title">
              <strong>${item.title}</strong>
              ${idx === 0 ? '<span class="ai-top-badge">✨ Best Match</span>' : ""}
            </div>
            <span class="ai-suggestion-meta">${item.type} • ${item.year} • ${item.genre}</span>
          </div>
          <span class="summary-badge ${summary.badgeClass}">${summary.text}</span>
        </li>
      `;
    })
    .join("");

  aiDropdown.classList.remove("hidden");

  aiSuggestionsList.querySelectorAll(".ai-suggestion-item").forEach((el) => {
    el.addEventListener("mousedown", (e) => {
      e.preventDefault();
      const pickedTitle = el.dataset.title;
      searchInput.value = pickedTitle;
      state.query = pickedTitle;
      aiDropdown.classList.add("hidden");
      updateView(false);
    });
  });
}

function renderResults(items) {
  resultsCount.textContent = `${items.length} title${items.length === 1 ? "" : "s"} found`;

  if (items.length === 0) {
    resultsContainer.innerHTML = `
      <div class="empty-state">
        <p>No titles matched your current search and filter combination.</p>
        <p>Try switching Access Type back to <strong>All Options</strong> or clearing your search.</p>
      </div>
    `;
    return;
  }

  resultsContainer.innerHTML = items
    .map((item) => {
      const sorted = rankAvailability(item);
      const filteredOptions =
        state.tier === "all" ? sorted : sorted.filter((opt) => opt.tier === state.tier);
      const summary = getBestAccessSummary(sorted);
      const isSaved = state.watchlist.some((w) => w.title === item.title);
      const cardTint = item.themeColor || "#1e293b";
      const fallbackUri = getFallbackPosterDataUri(item.title, cardTint);
      const posterSrc = item.poster || state.posterCache[`${item.title}_${item.type}`] || fallbackUri;

      const iconsHtml = filteredOptions
        .map((opt) => {
          const isOwned = opt.tier === "sub" && state.activeSubs.has(opt.platform);
          const priceLabel =
            opt.tier === "free"
              ? "FREE"
              : opt.tier === "sub"
              ? "SUB"
              : opt.tier === "addon"
              ? "ADD-ON"
              : opt.price;

          return `
            <div class="platform-chip ${isOwned ? "owned-chip" : ""}" data-tooltip="${opt.platform} • ${opt.label} (${opt.price})" aria-label="${opt.platform} — ${opt.label} (${opt.price})">
              ${getBrandBadge(opt.platform)}
              <span class="chip-tag tier-${opt.tier}">${priceLabel}</span>
              ${isOwned ? '<span class="chip-check">✓</span>' : ""}
            </div>
          `;
        })
        .join("");

      return `
        <article class="media-card" style="--card-tint: ${cardTint};">
          <div class="card-poster-wrap">
            <img
              src="${posterSrc}"
              alt="${item.title}"
              class="card-poster" referrerpolicy="no-referrer"
              loading="lazy"
              onerror="this.onerror=null;this.src='${fallbackUri}';"
            >
          </div>

          <div class="card-body">
            <div class="card-header-block">
              <div class="card-title-row">
                <h3>${item.title}</h3>
                <span class="summary-badge ${summary.badgeClass}">${summary.text}</span>
              </div>
              <span class="media-meta">${item.type} • ${item.year} • ${item.genre}</span>
            </div>

            <div class="platform-icons-row">
              ${iconsHtml}
            </div>

            <div class="card-actions">
              <button
                type="button"
                class="watchlist-btn ${isSaved ? "saved" : ""}"
                onclick="toggleWatchlist('${item.title.replace(/'/g, "\\'")}', '${summary.text.replace(/'/g, "\\'")}')"
              >
                ${isSaved ? "✓ In Watchlist" : "+ Watchlist"}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

async function fetchGlobalCatalog(rawQuery, localMatches, searchId, showDropdown) {
  resultsCount.textContent = "✨ AI searching streaming catalogs...";
  const normQ = normalizeText(rawQuery);
  const tokens = getSearchTokens(rawQuery);

  const expansionKey = Object.keys(AI_INTENT_EXPANSIONS).find((k) => normQ.includes(k));
  const searchTerms = expansionKey
    ? AI_INTENT_EXPANSIONS[expansionKey].slice(0, 4)
    : tokens.length > 1
    ? [tokens.join(" "), tokens[0]]
    : [tokens.join(" ") || rawQuery];

  const moviePromises =
    state.mediaType === "TV Show"
      ? [Promise.resolve([])]
      : searchTerms.map((term) =>
          fetchJsonp(
            `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=US&media=movie&entity=movie&limit=25`
          ).then((data) =>
            (data.results || []).map((m, idx) => {
              const rentPrice = m.trackRentalPrice
                ? `$${m.trackRentalPrice.toFixed(2)}`
                : m.trackPrice
                ? `$${m.trackPrice.toFixed(2)}`
                : "$3.99";
              const hiResPoster = m.artworkUrl100
                ? m.artworkUrl100.replace("100x100bb", "300x300bb")
                : "";
              const palette = ["#1e3a8a", "#7f1d1d", "#0f766e", "#6b21a8", "#9a3412", "#0369a1"];
              const metaBlob = `${m.artistName || ""} ${m.collectionName || ""} ${m.longDescription || ""} ${m.trackName || ""} ${rawQuery}`;

              if (hiResPoster) {
                state.posterCache[`${m.trackName}_Movie`] = hiResPoster;
              }

              return {
                id: 8000 + idx,
                title: m.trackName,
                year: m.releaseDate ? m.releaseDate.slice(0, 4) : "Movie",
                type: "Movie",
                genre: m.primaryGenreName || "Feature Film",
                themeColor: palette[idx % palette.length],
                poster: hiResPoster,
                availability: inferStreamingPlatforms(metaBlob, rentPrice)
              };
            })
          )
        );

  const tvTerms = tokens.length > 1 ? [tokens.join(" "), tokens[0]] : [tokens.join(" ") || rawQuery];
  const tvPromises =
    state.mediaType === "Movie"
      ? [Promise.resolve([])]
      : tvTerms.map((term) =>
          fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(term)}`)
            .then((r) => r.json())
            .then((data) =>
              (Array.isArray(data) ? data.slice(0, 15) : []).map((entry, idx) => {
                const show = entry.show;
                const rawNetwork =
                  (show.webChannel && show.webChannel.name) ||
                  (show.network && show.network.name) ||
                  "Prime Video";
                const netLower = rawNetwork.toLowerCase();
                const showOptions = [];

                if (["fx", "fxx", "freeform", "abc", "fox"].includes(netLower)) {
                  showOptions.push(
                    { platform: "Hulu", tier: "sub", label: "Base Sub", price: "$0.00" },
                    { platform: "Disney+", tier: "sub", label: "Bundle Sub", price: "$0.00" }
                  );
                } else if (["hbo", "adult swim", "cartoon network", "tbs", "tnt"].includes(netLower)) {
                  showOptions.push(
                    { platform: "HBO Max", tier: "sub", label: "Base Sub", price: "$0.00" },
                    { platform: "Hulu", tier: "addon", label: "HBO Max Add-On", price: "+$10.99/mo" }
                  );
                } else if (["nbc", "bravo", "usa network", "syfy"].includes(netLower)) {
                  showOptions.push(
                    { platform: "Peacock", tier: "sub", label: "Base Sub", price: "$0.00" }
                  );
                } else if (["cbs", "comedy central", "nickelodeon", "mtv", "showtime"].includes(netLower)) {
                  showOptions.push(
                    { platform: "Paramount+", tier: "sub", label: "Base Sub", price: "$0.00" }
                  );
                } else if (["disney channel", "disney+", "national geographic"].includes(netLower)) {
                  showOptions.push(
                    { platform: "Disney+", tier: "sub", label: "Base Sub", price: "$0.00" }
                  );
                } else {
                  const isFreeNetwork = ["tubi", "pluto tv", "the cw", "pbs"].includes(netLower);
                  showOptions.push({
                    platform: rawNetwork,
                    tier: isFreeNetwork ? "free" : "sub",
                    label: isFreeNetwork ? "Free with Ads" : "Base Sub",
                    price: isFreeNetwork ? "Free" : "$0.00"
                  });
                }

                if (normalizeText(show.name).includes("young sheldon")) {
                  showOptions.unshift({ platform: "HBO Max", tier: "sub", label: "Base Sub", price: "$0.00" });
                  showOptions.push({ platform: "Netflix", tier: "sub", label: "Base Sub", price: "$0.00" });
                }
                if (normalizeText(show.name).includes("big bang theory")) {
                  showOptions.splice(0, showOptions.length,
                    { platform: "HBO Max", tier: "sub", label: "Base Sub", price: "$0.00" },
                    { platform: "Hulu", tier: "addon", label: "Requires HBO Max Add-On", price: "+$10.99/mo" }
                  );
                }

                showOptions.push({
                  platform: "Prime Video",
                  tier: "rent",
                  label: "Buy",
                  price: "$2.99/ep"
                });

                const showPoster = show.image ? show.image.medium : "";
                if (showPoster) {
                  state.posterCache[`${show.name}_TV Show`] = showPoster;
                }

                return {
                  id: 9000 + idx,
                  title: show.name,
                  year: show.premiered ? show.premiered.slice(0, 4) : "Series",
                  type: "TV Show",
                  genre: show.genres && show.genres.length ? show.genres.join(" / ") : "TV Series",
                  themeColor: "#312e81",
                  poster: showPoster,
                  availability: showOptions
                };
              })
            )
            .catch(() => [])
        );

  const [movieArrays, tvArrays] = await Promise.all([
    Promise.all(moviePromises),
    Promise.all(tvPromises)
  ]);
  if (searchId !== latestSearchId) return;

  localStorage.setItem("filterwatch_posters_v1", JSON.stringify(state.posterCache));

  const movies = movieArrays.flat();
  const shows = tvArrays.flat();
  const seenKeys = new Set(localMatches.map((item) => `${normalizeText(item.title)}_${item.type}`));
  const merged = [...localMatches];

  for (const candidate of [...movies, ...shows]) {
    const key = `${normalizeText(candidate.title)}_${candidate.type}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      merged.push(candidate);
    }
  }

  const scoredMerged = merged
    .map((item) => ({ item, score: forgivingMatchScore(item, rawQuery) }))
    .filter((entry) => entry.score > 0 || expansionKey)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);

  state.lastMergedResults = scoredMerged;

  const finalFiltered = scoredMerged.filter((item) => {
    const matchesType = state.mediaType === "all" || item.type === state.mediaType;
    const matchesTier =
      state.tier === "all" || item.availability.some((opt) => opt.tier === state.tier);
    return matchesType && matchesTier;
  });

  if (showDropdown) {
    renderAiDropdown(finalFiltered, rawQuery);
  }
  renderResults(finalFiltered);
}

function updateView(showDropdown = true) {
  const rawQuery = state.query.trim();
  const normQuery = normalizeText(rawQuery);
  latestSearchId++;
  const currentSearchId = latestSearchId;

  const expansionKey = Object.keys(AI_INTENT_EXPANSIONS).find((k) => normQuery.includes(k));
  const expansionTerms = expansionKey ? AI_INTENT_EXPANSIONS[expansionKey].map(normalizeText) : [];

  const localMatches = STREAMING_CATALOG.filter((item) => {
    const normTitle = normalizeText(item.title);
    const matchesQuery =
      !normQuery ||
      forgivingMatchScore(item, rawQuery) > 0 ||
      expansionTerms.some((et) => normTitle.includes(et));

    const matchesType = state.mediaType === "all" || item.type === state.mediaType;
    const matchesTier =
      state.tier === "all" || item.availability.some((opt) => opt.tier === state.tier);

    return matchesQuery && matchesType && matchesTier;
  });

  localMatches.sort((a, b) => forgivingMatchScore(b, rawQuery) - forgivingMatchScore(a, rawQuery));

  if (normQuery.length < 2) {
    aiDropdown.classList.add("hidden");
    renderResults(localMatches);
    return;
  }

  if (localMatches.length > 0) {
    if (showDropdown) renderAiDropdown(localMatches, rawQuery);
    renderResults(localMatches);
  }

  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    fetchGlobalCatalog(rawQuery, localMatches, currentSearchId, showDropdown);
  }, 150);
}

function toggleWatchlist(title, bestOffer) {
  const index = state.watchlist.findIndex((item) => item.title === title);
  if (index >= 0) {
    state.watchlist.splice(index, 1);
  } else {
    state.watchlist.push({ title, bestOffer });
  }
  localStorage.setItem("filterwatch_list", JSON.stringify(state.watchlist));
  renderWatchlist();
  updateView(false);
}

function renderWatchlist() {
  watchlistCount.textContent = `${state.watchlist.length} saved`;
  if (state.watchlist.length === 0) {
    watchlistContainer.innerHTML =
      '<li class="empty-note">No titles saved yet. Click "+ Watchlist" on any result.</li>';
    return;
  }

  watchlistContainer.innerHTML = state.watchlist
    .map(
      (item) => `
      <li class="watchlist-item">
        <div>
          <strong>${item.title}</strong>
          <small>${item.bestOffer}</small>
        </div>
        <button type="button" class="remove-btn" onclick="toggleWatchlist('${item.title.replace(/'/g, "\\'")}', '')">✕</button>
      </li>
    `
    )
    .join("");
}

searchInput.addEventListener("input", (e) => {
  state.query = e.target.value;
  updateView(true);
});

searchInput.addEventListener("focus", () => {
  if (state.query.trim().length >= 2 && state.lastMergedResults.length > 0) {
    renderAiDropdown(state.lastMergedResults, state.query);
  }
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-input-wrap")) {
    aiDropdown.classList.add("hidden");
  }
});

searchBtn.addEventListener("click", () => {
  state.query = searchInput.value;
  aiDropdown.classList.add("hidden");
  updateView(false);
});

clearBtn.addEventListener("click", () => {
  state.query = "";
  state.tier = "all";
  state.mediaType = "all";
  searchInput.value = "";
  aiDropdown.classList.add("hidden");
  accessPills.forEach((p) => p.classList.toggle("active", p.dataset.tier === "all"));
  typePills.forEach((p) => p.classList.toggle("active", p.dataset.type === "all"));
  updateView(false);
});

accessPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    accessPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    state.tier = pill.dataset.tier;
    updateView(false);
  });
});

typePills.forEach((pill) => {
  pill.addEventListener("click", () => {
    typePills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    state.mediaType = pill.dataset.type;
    updateView(false);
  });
});

subCheckboxes.forEach((cb) => {
  cb.addEventListener("change", () => {
    if (cb.checked) {
      state.activeSubs.add(cb.value);
    } else {
      state.activeSubs.delete(cb.value);
    }
    updateView(false);
  });
});

renderWatchlist();
updateView(false);
hydrateCatalogPosters();

// Mouse-Tracking Parallax Effect for Cinema Doodle Background
(function initBackgroundParallax() {
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  const maxShift = 48; // Pixels of smooth directional drift

  window.addEventListener("mousemove", (e) => {
    const normX = (e.clientX / window.innerWidth) - 0.5;
    const normY = (e.clientY / window.innerHeight) - 0.5;
    targetX = normX * maxShift * 2;
    targetY = normY * maxShift * 2;
  }, { passive: true });

  function animateParallax() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    document.body.style.setProperty("--bg-x", `${currentX.toFixed(1)}px`);
    document.body.style.setProperty("--bg-y", `${currentY.toFixed(1)}px`);
    requestAnimationFrame(animateParallax);
  }

  requestAnimationFrame(animateParallax);
})();

// Dismiss AI dropdown when pressing Enter or Escape
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === "Escape") {
    aiDropdown.classList.add("hidden");
  }
});
