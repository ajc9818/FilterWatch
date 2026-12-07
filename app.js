// FilterWatch Processing Layer: Full Global Live Search (Movies + TV) + Studio Streaming Mapper

const state = {
  query: "",
  tier: "all",
  mediaType: "all",
  activeSubs: new Set(["Netflix", "Hulu", "Prime Video"]),
  watchlist: JSON.parse(localStorage.getItem("filterwatch_list") || "[]")
};

let debounceTimer = null;
let latestSearchId = 0;

// Brand Icon Dictionary (Monogram / Logo Badges for Streaming Services)
const PLATFORM_ICONS = {
  "Netflix": { abbr: "N", bg: "#e50914", fg: "#ffffff", style: "font-weight:900;font-size:1.05rem;" },
  "Hulu": { abbr: "hulu", bg: "#1ce783", fg: "#04130b", style: "font-weight:900;font-size:0.72rem;letter-spacing:-0.03em;" },
  "Max": { abbr: "max", bg: "#002be7", fg: "#ffffff", style: "font-weight:800;font-size:0.74rem;" },
  "Disney+": { abbr: "D+", bg: "#113ccf", fg: "#ffffff", style: "font-weight:800;font-size:0.85rem;" },
  "Prime Video": { abbr: "prime", bg: "#00a8e1", fg: "#ffffff", style: "font-weight:800;font-size:0.68rem;" },
  "Peacock": { abbr: "P", bg: "#000000", fg: "#facc15", style: "font-weight:900;font-size:1rem;border:1px solid #facc15;" },
  "Apple TV+": { abbr: "tv+", bg: "#1c1c1e", fg: "#ffffff", style: "font-weight:700;font-size:0.76rem;border:1px solid #52525b;" },
  "Crunchyroll": { abbr: "CR", bg: "#f47521", fg: "#ffffff", style: "font-weight:900;font-size:0.8rem;" },
  "Paramount+": { abbr: "P+", bg: "#0064ff", fg: "#ffffff", style: "font-weight:800;font-size:0.85rem;" },
  "Tubi": { abbr: "tubi", bg: "#fa382f", fg: "#ffffff", style: "font-weight:900;font-size:0.72rem;" },
  "Pluto TV": { abbr: "pluto", bg: "#fff200", fg: "#111111", style: "font-weight:900;font-size:0.66rem;" }
};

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

function getFallbackPosterDataUri(title, color) {
  const safeTitle = title.replace(/&/g, "and").slice(0, 22);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='240' viewBox='0 0 160 240'>
    <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='${color}'/><stop offset='100%' stop-color='#0f172a'/></linearGradient></defs>
    <rect width='160' height='240' fill='url(#g)'/>
    <circle cx='80' cy='85' r='32' fill='none' stroke='rgba(255,255,255,0.28)' stroke-width='3'/>
    <polygon points='73,72 73,98 96,85' fill='rgba(255,255,255,0.75)'/>
    <text x='80' y='155' fill='#ffffff' font-family='sans-serif' font-size='13' font-weight='bold' text-anchor='middle'>${safeTitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Infer subscription streaming home from studio/distributor/copyright metadata
function inferStreamingPlatforms(movieMeta, rentPrice) {
  const blob = `${movieMeta.artistName || ""} ${movieMeta.collectionName || ""} ${movieMeta.longDescription || ""} ${movieMeta.trackName || ""}`.toLowerCase();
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
    blob.includes("incredibles") ||
    blob.includes("cars") ||
    blob.includes("monsters, inc") ||
    blob.includes("ratatouille") ||
    blob.includes("wall-e") ||
    blob.includes("coco") ||
    blob.includes("inside out")
  ) {
    options.push({ platform: "Disney+", tier: "sub", label: "Included with Subscription", price: "$0.00" });
  } else if (
    blob.includes("warner bros") ||
    blob.includes("dc comics") ||
    blob.includes("new line") ||
    blob.includes("hbo") ||
    blob.includes("harry potter")
  ) {
    options.push({ platform: "Max", tier: "sub", label: "Included with Subscription", price: "$0.00" });
  } else if (
    blob.includes("universal") ||
    blob.includes("dreamworks") ||
    blob.includes("illumination") ||
    blob.includes("focus features")
  ) {
    options.push({ platform: "Peacock", tier: "sub", label: "Included with Subscription", price: "$0.00" });
  } else if (
    blob.includes("paramount") ||
    blob.includes("miramax") ||
    blob.includes("nickelodeon")
  ) {
    options.push({ platform: "Paramount+", tier: "sub", label: "Included with Subscription", price: "$0.00" });
  } else if (blob.includes("sony") || blob.includes("columbia")) {
    options.push({ platform: "Netflix", tier: "sub", label: "Included with Subscription", price: "$0.00" });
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

// DOM References
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const clearBtn = document.getElementById("clear-btn");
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
      return 4;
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

  const rentOpt = sortedOptions[0];
  return { text: rentOpt ? `${rentOpt.price} Rent` : "Rent / Buy", badgeClass: "badge-rent" };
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
      const posterSrc = item.poster || fallbackUri;

      const iconsHtml = filteredOptions
        .map((opt) => {
          const isOwned = opt.tier === "sub" && state.activeSubs.has(opt.platform);
          const priceLabel =
            opt.tier === "free" ? "FREE" : opt.tier === "sub" ? "SUB" : opt.price;

          return `
            <div class="platform-chip ${isOwned ? "owned-chip" : ""}" title="${opt.platform} — ${opt.label} (${opt.price})">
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
              alt="${item.title} poster"
              class="card-poster"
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

// Fetch from both iTunes Movies API (US Store, 25 results) and TVmaze API (15 results)
async function fetchGlobalCatalog(rawQuery, localMatches, searchId) {
  resultsCount.textContent = "Searching streaming catalogs...";

  const moviePromise =
    state.mediaType === "TV Show"
      ? Promise.resolve([])
      : fetch(
          `https://itunes.apple.com/search?term=${encodeURIComponent(rawQuery)}&country=US&media=movie&entity=movie&limit=25`
        )
          .then((r) => r.json())
          .then((data) =>
            (data.results || []).map((m, idx) => {
              const rentPrice = m.trackRentalPrice
                ? `$${m.trackRentalPrice.toFixed(2)}`
                : m.trackPrice
                ? `$${m.trackPrice.toFixed(2)}`
                : "$3.99";
              const hiResPoster = m.artworkUrl100
                ? m.artworkUrl100.replace("100x100bb", "300x450bb")
                : "";
              const palette = ["#1e3a8a", "#7f1d1d", "#0f766e", "#6b21a8", "#9a3412", "#0369a1"];

              return {
                id: 8000 + idx,
                title: m.trackName,
                year: m.releaseDate ? m.releaseDate.slice(0, 4) : "Movie",
                type: "Movie",
                genre: m.primaryGenreName || "Feature Film",
                themeColor: palette[idx % palette.length],
                poster: hiResPoster,
                availability: inferStreamingPlatforms(m, rentPrice)
              };
            })
          )
          .catch(() => []);

  const tvPromise =
    state.mediaType === "Movie"
      ? Promise.resolve([])
      : fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(rawQuery)}`)
          .then((r) => r.json())
          .then((data) =>
            (Array.isArray(data) ? data.slice(0, 15) : []).map((entry, idx) => {
              const show = entry.show;
              const networkName =
                (show.webChannel && show.webChannel.name) ||
                (show.network && show.network.name) ||
                "Prime Video";
              const isFreeNetwork = ["Tubi", "Pluto TV", "The CW", "PBS"].includes(networkName);

              return {
                id: 9000 + idx,
                title: show.name,
                year: show.premiered ? show.premiered.slice(0, 4) : "Series",
                type: "TV Show",
                genre: show.genres && show.genres.length ? show.genres.join(" / ") : "TV Series",
                themeColor: "#312e81",
                poster: show.image ? show.image.medium : "",
                availability: [
                  {
                    platform: networkName,
                    tier: isFreeNetwork ? "free" : "sub",
                    label: isFreeNetwork ? "Free with Ads" : "Subscription",
                    price: isFreeNetwork ? "Free" : "$0.00"
                  },
                  {
                    platform: "Prime Video",
                    tier: "rent",
                    label: "Buy",
                    price: "$2.99/ep"
                  }
                ]
              };
            })
          )
          .catch(() => []);

  const [movies, shows] = await Promise.all([moviePromise, tvPromise]);
  if (searchId !== latestSearchId) return;

  // Merge local matches + live movies + live shows, avoiding duplicate titles
  const seenKeys = new Set(localMatches.map((item) => `${normalizeText(item.title)}_${item.type}`));
  const merged = [...localMatches];

  for (const candidate of [...movies, ...shows]) {
    const key = `${normalizeText(candidate.title)}_${candidate.type}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      merged.push(candidate);
    }
  }

  const finalFiltered = merged.filter((item) => {
    const matchesType = state.mediaType === "all" || item.type === state.mediaType;
    const matchesTier =
      state.tier === "all" || item.availability.some((opt) => opt.tier === state.tier);
    return matchesType && matchesTier;
  });

  renderResults(finalFiltered);
}

function updateView() {
  const rawQuery = state.query.trim();
  const normQuery = normalizeText(rawQuery);
  latestSearchId++;
  const currentSearchId = latestSearchId;

  const localMatches = STREAMING_CATALOG.filter((item) => {
    const matchesQuery =
      !normQuery ||
      normalizeText(item.title).includes(normQuery) ||
      normalizeText(item.genre).includes(normQuery) ||
      item.availability.some((a) => normalizeText(a.platform).includes(normQuery));

    const matchesType = state.mediaType === "all" || item.type === state.mediaType;
    const matchesTier =
      state.tier === "all" || item.availability.some((opt) => opt.tier === state.tier);

    return matchesQuery && matchesType && matchesTier;
  });

  if (normQuery.length < 2) {
    renderResults(localMatches);
    return;
  }

  // Render instant local hits immediately, then expand with full live catalog
  if (localMatches.length > 0) {
    renderResults(localMatches);
  }

  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    fetchGlobalCatalog(rawQuery, localMatches, currentSearchId);
  }, 200);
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
  updateView();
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
  updateView();
});

searchBtn.addEventListener("click", () => {
  state.query = searchInput.value;
  updateView();
});

clearBtn.addEventListener("click", () => {
  state.query = "";
  state.tier = "all";
  state.mediaType = "all";
  searchInput.value = "";
  accessPills.forEach((p) => p.classList.toggle("active", p.dataset.tier === "all"));
  typePills.forEach((p) => p.classList.toggle("active", p.dataset.type === "all"));
  updateView();
});

accessPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    accessPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    state.tier = pill.dataset.tier;
    updateView();
  });
});

typePills.forEach((pill) => {
  pill.addEventListener("click", () => {
    typePills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    state.mediaType = pill.dataset.type;
    updateView();
  });
});

subCheckboxes.forEach((cb) => {
  cb.addEventListener("change", () => {
    if (cb.checked) {
      state.activeSubs.add(cb.value);
    } else {
      state.activeSubs.delete(cb.value);
    }
    updateView();
  });
});

renderWatchlist();
updateView();
