const apiKey = "e89fe4b3";

const movieInput = document.getElementById("movieInput");
const searchBtn = document.getElementById("searchBtn");
const movieGrid = document.getElementById("movieGrid");
const trendingRow = document.getElementById("trendingRow");
const trendingSection = document.getElementById("trendingSection");

const pageNumber = document.getElementById("pageNumber");
const genreFilter = document.getElementById("genreFilter");

const nextPageBtn = document.getElementById("nextPage");
const prevPageBtn = document.getElementById("prevPage");
const themeToggle = document.getElementById("themeToggle");

let currentPage = 1;
let currentQuery = "";
let lastSearchResults = [];

/* =========================
   Theme Toggle
   ========================= */
themeToggle.onclick = () => {
  document.body.classList.toggle("light");
};

/* =========================
   Helpers
   ========================= */
function safePoster(poster) {
  if (!poster || poster === "N/A") {
    return "https://via.placeholder.com/400x600?text=No+Poster";
  }
  return poster;
}

function createMovieCard(movie) {
  const card = document.createElement("div");
  card.className = "movie-card";

  card.innerHTML = `
    <img src="${safePoster(movie.Poster)}" alt="${movie.Title}">
    <div class="movie-info">
      <h3>${movie.Title}</h3>
      <p>${movie.Year || "Unknown"} • ${movie.Type || ""}</p>
    </div>
  `;

  card.addEventListener("click", () => {
    if (movie.imdbID) {
      window.open(`https://www.imdb.com/title/${movie.imdbID}/`, "_blank");
    }
  });

  return card;
}

/* =========================
   Fetch full movie details
   ========================= */
async function getMovieDetails(imdbID) {
  const res = await fetch(
    `https://www.omdbapi.com/?i=${imdbID}&apikey=${apiKey}`
  );
  return await res.json();
}

/* =========================
   Trending
   ========================= */
async function loadTrending() {
  try {
    trendingRow.innerHTML = "";

    const res = await fetch(
      `https://www.omdbapi.com/?s=Avengers&page=1&apikey=${apiKey}`
    );

    const data = await res.json();

    if (data.Response === "False") {
      trendingRow.innerHTML = `<p style="color:var(--muted)">Trending not available</p>`;
      return;
    }

    const list = data.Search.slice(0, 10);

    list.forEach((movie) => {
      const card = createMovieCard(movie);
      trendingRow.appendChild(card);
    });
  } catch (err) {
    trendingRow.innerHTML = `<p style="color:var(--muted)">Trending failed</p>`;
  }
}

/* =========================
   Search Movies
   ========================= */
async function searchMovies(page = 1) {
  if (!currentQuery.trim()) {
    movieGrid.innerHTML = `<p style="color:var(--muted);padding:18px;">Type a movie name to search.</p>`;
    return;
  }

  movieGrid.innerHTML = `<p style="color:var(--muted);padding:18px;">Loading...</p>`;

  try {
    const res = await fetch(
      `https://www.omdbapi.com/?s=${encodeURIComponent(
        currentQuery
      )}&page=${page}&apikey=${apiKey}`
    );

    const data = await res.json();
    movieGrid.innerHTML = "";

    if (data.Response === "False") {
      movieGrid.innerHTML = `<p style="color:var(--muted);padding:18px;">No results found</p>`;
      lastSearchResults = [];
      return;
    }

    // Fetch full details for genre filtering
    const results = data.Search;

    const detailedMovies = await Promise.all(
      results.map((m) => getMovieDetails(m.imdbID))
    );

    lastSearchResults = detailedMovies;

    applyGenreFilter();
    pageNumber.textContent = page;

    // Prev button state
    prevPageBtn.disabled = page <= 1;
    prevPageBtn.style.opacity = page <= 1 ? "0.6" : "1";
  } catch (err) {
    movieGrid.innerHTML = `<p style="color:var(--muted);padding:18px;">Error loading movies</p>`;
  }
}

/* =========================
   Apply Genre Filter
   ========================= */
function applyGenreFilter() {
  movieGrid.innerHTML = "";

  const selectedGenre = genreFilter.value;

  let filtered = lastSearchResults;

  if (selectedGenre) {
    filtered = lastSearchResults.filter((m) => {
      const g = (m.Genre || "").toLowerCase();
      return g.includes(selectedGenre.toLowerCase());
    });
  }

  if (!filtered.length) {
    movieGrid.innerHTML = `<p style="color:var(--muted);padding:18px;">No movies match this genre.</p>`;
    return;
  }

  filtered.forEach((movie) => {
    movieGrid.appendChild(createMovieCard(movie));
  });
}

/* =========================
   Hide/Show Trending
   ========================= */
function updateTrendingVisibility() {
  if (currentQuery.trim()) {
    trendingSection.style.display = "none";
  } else {
    trendingSection.style.display = "block";
  }
}

/* =========================
   Events
   ========================= */
searchBtn.onclick = () => {
  currentQuery = movieInput.value.trim();
  currentPage = 1;

  updateTrendingVisibility();
  searchMovies(currentPage);
};

movieInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    currentQuery = movieInput.value.trim();
    currentPage = 1;

    updateTrendingVisibility();
    searchMovies(currentPage);
  }
});

nextPageBtn.onclick = () => {
  if (!currentQuery.trim()) return;
  currentPage++;
  searchMovies(currentPage);
};

prevPageBtn.onclick = () => {
  if (!currentQuery.trim()) return;
  if (currentPage > 1) {
    currentPage--;
    searchMovies(currentPage);
  }
};

genreFilter.addEventListener("change", () => {
  applyGenreFilter();
});

/* =========================
   Init
   ========================= */
loadTrending();
updateTrendingVisibility();
