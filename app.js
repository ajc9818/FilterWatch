// FilterWatch Processing Layer: Search, Access-Tier Filtering, Subscription Matching & Watchlist

const state = {
  query: "",
  tier: "all",
  mediaType: "all",
  activeSubs: new Set(["Netflix", "Hulu", "Prime Video"]),
  watchlist: JSON.parse(localStorage.getItem("filterwatch_list") || "[]")
};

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

// Rank availability options: Free first, then Your Subscriptions, then Other Subs, then Rent/Buy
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

// Determine best summary badge for a title
function getBestAccessSummary(sortedOptions) {
  const freeOpt = sortedOptions.find((o) => o.tier === "free");
  if (freeOpt) return { text: `FREE on ${freeOpt.platform}`, badgeClass: "badge-free" };

  const mySubOpt = sortedOptions.find((o) => o.tier === "sub" && state.activeSubs.has(o.platform));
  if (mySubOpt) return { text: `Included on Your ${mySubOpt.platform}`, badgeClass: "badge-yours" };

  const anySubOpt = sortedOptions.find((o) => o.tier === "sub");
  if (anySubOpt) return { text: `Subscription (${anySubOpt.platform})`, badgeClass: "badge-sub" };

  const rentOpt = sortedOptions[0];
  return { text: rentOpt ? `${rentOpt.price}` : "Rent / Buy", badgeClass: "badge-rent" };
}

// Render cards to the DOM
function renderResults(items, isLiveFallback = false) {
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

      const rowsHtml = filteredOptions
        .map((opt) => {
          const isOwned = opt.tier === "sub" && state.activeSubs.has(opt.platform);
          return `
            <li class="platform-row ${isOwned ? "owned-plan" : ""}">
              <div class="platform-name">
                <strong>${opt.platform}</strong>
                ${isOwned ? '<span class="owned-tag">✓ Your Plan</span>' : ""}
              </div>
              <div class="platform-price">
                <span class="tier-pill tier-${opt.tier}">${opt.label}</span>
                <span class="price-text">${opt.price}</span>
              </div>
            </li>
          `;
        })
        .join("");

      return `
        <article class="media-card">
          <div class="card-top">
            <div>
              <span class="media-meta">${item.type} • ${item.year} • ${item.genre}</span>
              <h3>${item.title} ${isLiveFallback ? '<span class="live-tag">Live API</span>' : ""}</h3>
            </div>
            <span class="summary-badge ${summary.badgeClass}">${summary.text}</span>
          </div>

          <ul class="platform-list">
            ${rowsHtml}
          </ul>

          <div class="card-actions">
            <button
              type="button"
              class="watchlist-btn ${isSaved ? "saved" : ""}"
              onclick="toggleWatchlist('${item.title.replace(/'/g, "\\'")}', '${summary.text.replace(/'/g, "\\'")}')"
            >
              ${isSaved ? "✓ In Watchlist" : "+ Watchlist"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

// Live fallback search using keyless TVmaze API when query is not in local catalog
async function fetchLiveFallback(query) {
  try {
    const res = await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`);
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      renderResults([]);
      return;
    }

    const mapped = data.slice(0, 6).map((entry, idx) => {
      const show = entry.show;
      const networkName =
        (show.webChannel && show.webChannel.name) ||
        (show.network && show.network.name) ||
        "Prime Video / Digital";
      const isFreeNetwork = ["Tubi", "Pluto TV", "The CW", "PBS"].includes(networkName);

      return {
        id: 9000 + idx,
        title: show.name,
        year: show.premiered ? show.premiered.slice(0, 4) : "N/A",
        type: "TV Show",
        genre: show.genres && show.genres.length ? show.genres.join(" / ") : "Series",
        rating: "TV",
        availability: [
          {
            platform: networkName,
            tier: isFreeNetwork ? "free" : "sub",
            label: isFreeNetwork ? "Free with Ads" : "Network / Subscription",
            price: isFreeNetwork ? "FREE" : "$0.00 (w/ Plan)"
          },
          {
            platform: "Prime Video",
            tier: "rent",
            label: "Rent / Buy",
            price: "$2.99 / Ep"
          }
        ]
      };
    });

    const filteredLive = mapped.filter((item) => {
      const matchesType = state.mediaType === "all" || item.type === state.mediaType;
      const matchesTier =
        state.tier === "all" || item.availability.some((opt) => opt.tier === state.tier);
      return matchesType && matchesTier;
    });

    renderResults(filteredLive, true);
  } catch (err) {
    renderResults([]);
  }
}

// Main Filter & Search Pipeline
function updateView() {
  const q = state.query.trim().toLowerCase();

  const matches = STREAMING_CATALOG.filter((item) => {
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.genre.toLowerCase().includes(q) ||
      item.availability.some((a) => a.platform.toLowerCase().includes(q));

    const matchesType = state.mediaType === "all" || item.type === state.mediaType;
    const matchesTier =
      state.tier === "all" || item.availability.some((opt) => opt.tier === state.tier);

    return matchesQuery && matchesType && matchesTier;
  });

  if (matches.length === 0 && q.length >= 2 && state.mediaType !== "Movie") {
    fetchLiveFallback(q);
  } else {
    renderResults(matches, false);
  }
}

// Watchlist Management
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

// Event Listeners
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

// Initialize on load
renderWatchlist();
updateView();
