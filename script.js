/* === elements (safe) === */
const searchBtn = document.getElementById("search");
const input = document.getElementById("search-bar");
const warning = document.getElementById("warning");
const resultsDiv = document.getElementById("results");

/* movie detail page elements (may be null on non-movie pages) */
const movieTitle = document.getElementById("movie-title");
const movieYear = document.getElementById("year");
const movieDesc = document.getElementById("description");
const moviePoster = document.getElementById("poster");
const stream = document.getElementById("stream");
const add = document.getElementById("add");
const dropdown = document.getElementById("dropdown"); // container
// dropdown options should have class "dropdown-option"

/* ---------- fetch + search ---------- */
async function getMovieData(query) {
  try {
    const res = await fetch(
      `https://imdb.iamidiotareyoutoo.com/search?q=${encodeURIComponent(query)}`
    );
    const data = await res.json();
    const results = Array.isArray(data)
      ? data
      : data.description || data.results || [];
    showResults(results);
  } catch (err) {
    console.error("Error fetching movies:", err);
    if (warning) warning.textContent = "Error fetching movies!";
  }
}

function showResults(results) {
  if (!resultsDiv) return;
  resultsDiv.innerHTML = ""; // clear old results

  if (!results || results.length === 0) {
    resultsDiv.innerHTML = `<p style="padding:10px;">No results found.</p>`;
    return;
  }

  results.forEach((movie) => {
    const div = document.createElement("div");
    div.classList.add("result-item");
    div.textContent =
      movie.title || movie["#TITLE"] || movie.name || "Untitled";
    div.addEventListener("click", () => {
      localStorage.setItem("movie", JSON.stringify(movie));
      window.location.href = "movie.html";
    });
    resultsDiv.appendChild(div);
  });
}

/* ---------- main logic ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const url = window.location.href;

  /* ---------- movie.html detail population ---------- */
  if (url.includes("movie.html")) {
    console.log("movie page loaded");
    const stored = localStorage.getItem("movie");
    if (!stored) {
      console.log("No movie data found in localStorage");
      if (movieTitle) movieTitle.textContent = "No movie data found 😭";
      return;
    }

    let newMovieData = null;
    try {
      newMovieData = JSON.parse(stored);
    } catch (e) {
      console.error("Failed to parse movie from localStorage", e);
    }

    if (newMovieData) {
      if (movieTitle)
        movieTitle.textContent =
          newMovieData["#TITLE"] || newMovieData.title || "Untitled";
      if (movieYear)
        movieYear.textContent =
          newMovieData["#YEAR"] || newMovieData.year || "";
      if (movieDesc) {
        if (newMovieData["#DESCRIPTION"])
          movieDesc.textContent = newMovieData["#DESCRIPTION"];
        else if (newMovieData["#ACTORS"]) {
          const a = Array.isArray(newMovieData["#ACTORS"])
            ? newMovieData["#ACTORS"].join(", ")
            : newMovieData["#ACTORS"];
          movieDesc.textContent = a;
        } else if (newMovieData["#RANK"]) {
          movieDesc.textContent = `Rank: ${newMovieData["#RANK"]}`;
        } else {
          movieDesc.textContent = "";
        }
      }
      if (moviePoster && newMovieData["#IMG_POSTER"]) {
        moviePoster.style.backgroundImage = `url("${newMovieData["#IMG_POSTER"]}")`;
      }
      console.log("movie is:", newMovieData);
    } else {
      if (movieTitle) movieTitle.textContent = "No movie data found 😭";
    }
  }

  /* ---------- dashboard.html rendering ---------- */
  if (url.includes("dashboard.html")) {
    console.log("dashboard page loaded ✅");

    const categories = JSON.parse(localStorage.getItem("categories")) || {
      "will-watch": [],
      watching: [],
      watched: [],
    };

    const willWatchDiv = document.getElementById("will-watch");
    const watchingDiv = document.getElementById("watching");
    const watchedDiv = document.getElementById("watched");

    const renderMovies = (movies, container, headerText) => {
      if (!container) return;
      container.innerHTML = `<h3>${headerText}</h3>`; // Re-add header
      if (!movies || movies.length === 0) {
        container.innerHTML += "<p>No movies here yet 😭</p>";
        return;
      }

      movies.forEach((movie) => {
        const div = document.createElement("div");
        div.classList.add("movie"); // Use "movie" to match HTML/CSS
        div.innerHTML = `
          <img src="${movie["#IMG_POSTER"] || ""}" alt="poster" />
          <div class="info">
            <h4>${movie["#TITLE"] || movie.title || "Untitled"}</h4>
            <p>${movie["#YEAR"] || movie.year || ""}</p>
          </div>
        `;
        container.appendChild(div);
      });
    };

    renderMovies(categories["will-watch"], willWatchDiv, "Will Watch");
    renderMovies(categories["watching"], watchingDiv, "Watching");
    renderMovies(categories["watched"], watchedDiv, "Watched");
  }
});

/* ---------- search + find ---------- */
function findMovie() {
  const query = input ? input.value.trim() : "";
  if (!query) {
    if (warning) warning.textContent = "Type something to search!";
    if (resultsDiv) resultsDiv.style.display = "none";
    return;
  } else {
    if (resultsDiv) resultsDiv.style.display = "block";
    if (warning) warning.textContent = "";
  }
  getMovieData(query);
}

if (searchBtn) searchBtn.addEventListener("click", findMovie);

/* ---------- stream button ---------- */
if (stream) {
  stream.addEventListener("click", () => {
    const newMovieData = JSON.parse(localStorage.getItem("movie") || "null");
    if (newMovieData && newMovieData["#IMDB_URL"]) {
      window.location.href = newMovieData["#IMDB_URL"];
    } else {
      console.log("No movie data found or no IMDB url 😭");
    }
  });
}

/* ---------- add -> open dropdown ---------- */
if (add && dropdown) {
  add.addEventListener("click", () => {
    dropdown.style.display =
      dropdown.style.display === "flex" ? "none" : "flex";
  });

  const options = dropdown.querySelectorAll(".dropdown-option");
  options.forEach((option) => {
    option.addEventListener("click", () => {
      const category = option.dataset.category;
      const movie = JSON.parse(localStorage.getItem("movie") || "null");
      if (!movie) return alert("No movie selected!");

      const categories = JSON.parse(localStorage.getItem("categories")) || {
        "will-watch": [],
        watching: [],
        watched: [],
      };

      if (
        !categories[category].some((m) => m["#IMDB_ID"] === movie["#IMDB_ID"])
      ) {
        categories[category].push(movie);
      }

      localStorage.setItem("categories", JSON.stringify(categories));
      window.location.href = "dashboard.html";
    });
  });
}
