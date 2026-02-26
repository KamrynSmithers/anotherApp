document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    document.getElementById("loadingScreen").classList.add("hidden");
  }, 3000);
});

const API_KEY = "d1fdb22551613717a622bc5adbf2893a"
const BASE_URL = "https://api.themoviedb.org/3"


async function getTrendingMovies() {
    try {
        const res = await fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}`)
        const data = await res.json()
        displayMovies(data.results)
    } catch (error) {
        console.log("Error loading movies", error);
    }
}

async function getTopRated() {
    try {
        const res = await fetch(`${BASE_URL}/movie/top_rated?api_key=${API_KEY}`)
        const data = await res.json()
        displayMovies(data.results)
        document.getElementById("movieDiv").scrollIntoView({ behavior: "smooth" })
    } catch (error) {
        console.log("Error loading top rated movies", error)
    }
}

async function getNowPlaying() {
    try {
        const res = await fetch(`${BASE_URL}/movie/now_playing?api_key=${API_KEY}`)
        const data = await res.json()
        displayMovies(data.results)
        document.getElementById("movieDiv").scrollIntoView({ behavior: "smooth" })
    } catch (error) {
        console.log("Error loading now playing movies", error)
    }
}

function displayMovies(movies) {
    const movieDiv = document.getElementById("movieDiv")
    movieDiv.innerHTML = ""

    movies.forEach(movie => {
        const div = document.createElement("div")
        div.classList.add("movie")
        div.innerHTML = `
        <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title}">
        <h3>${movie.title}<h3>
        `
        div.addEventListener("click", () => openMovieDetails(movie.id))
        movieDiv.appendChild(div)
    })
}

function goHome() {
    getTrendingMovies()
    document.querySelector("h2").textContent = "Trending Movies"
    document.getElementById("genreDd").value = ""
    document.getElementById("searchInput").value = ""
    document.getElementById("movieDiv").scrollIntoView({ behavior: "smooth" })
}


document.getElementById("searchInput").addEventListener("keyup", (e) => {
    if (e.target.value.length === 0) {
    getTrendingMovies()
    return
  }
  if (e.target.value.length > 2) {
    searchMovies(e.target.value);
  }
});

async function searchMovies(query) {
    try {
        const res = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${query}`);
        const data = await res.json();
        displayMovies(data.results);  
    } catch (error) {
        console.log("Error loading movies", error);
    }
}


async function openMovieDetails(id) {
    let movie, videoData, providers, trailer;

    
    try {
        const res = await fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}`);
        movie = await res.json();
    } catch (error) {
        console.log("Error loading movie details:", error);
        return; 
    }

    
    try {
        const videoRes = await fetch(`${BASE_URL}/movie/${id}/videos?api_key=${API_KEY}`);
        videoData = await videoRes.json();
    } catch (error) {
        console.log("Error loading movie videos:", error);
        videoData = { results: [] }; 
    }

    
    try {
        const providersRes = await fetch(`${BASE_URL}/movie/${id}/watch/providers?api_key=${API_KEY}`);
        const providersData = await providersRes.json();
        providers = providersData.results?.US;
    } catch (error) {
        console.log("Error loading providers:", error);
        providers = null;
    }

    
    trailer = videoData?.results?.find(
        vid => vid.type === "Trailer" && vid.site === "YouTube"
    );

    
    const modal = document.getElementById("modal");
    const details = document.getElementById("modalDetails");

    
let providerHTML = "<p>No streaming providers found.</p>";

if (providers?.flatrate) {
    providerHTML = `
        <h3>Stream On</h3>
        <div class="provider-list">
            ${providers.flatrate.map(p => `
                <div class="provider">
                    <img src="https://image.tmdb.org/t/p/w45${p.logo_path}" alt="${p.provider_name}">
                    <span>${p.provider_name}</span>
                </div>
            `).join("")}
        </div>
    `;
} else if (providers?.rent) {
    providerHTML = `
        <h3>Available to Rent</h3>
        <div class="provider-list">
            ${providers.rent.map(p => `
                <div class="provider">
                    <img src="https://image.tmdb.org/t/p/w45${p.logo_path}" alt="${p.provider_name}">
                    <span>${p.provider_name}</span>
                </div>
            `).join("")}
        </div>
    `;
} else if (providers?.buy) {
    providerHTML = `
        <h3>Available to Buy</h3>
        <div class="provider-list">
            ${providers.buy.map(p => `
                <div class="provider">
                    <img src="https://image.tmdb.org/t/p/w45${p.logo_path}" alt="${p.provider_name}">
                    <span>${p.provider_name}</span>
                </div>
            `).join("")}
        </div>
    `;
}
    
    details.innerHTML = `
        <h2 style="font-family: 'Roboto', sans-serif !important;">${movie.title}</h2>
        <img style="width:100%" src="https://image.tmdb.org/t/p/w500${movie.poster_path}">
        <button id="favBtn" class="fav-btn"> Add to Favorites</button>

        <p style="font-family: 'Roboto', sans-serif;"><strong>Release Date:</strong> ${movie.release_date}</p>
        <p><strong>Rating:</strong> ${movie.vote_average}</p>
        <p>${movie.overview}</p>

        ${providerHTML}

        ${trailer ? `
            <h3>Trailer</h3>
            <iframe width="100%" height="450"
                src="https://www.youtube.com/embed/${trailer.key}"
                frameborder="0" allowfullscreen>
            </iframe>
        ` : "<p>No trailer available.</p>"}
    `;

    document.getElementById("favBtn")
        .addEventListener("click", () => addToFavorites(movie));

    modal.classList.remove("hidden");
}

document.getElementById("closeModal").onclick = () => {
    document.getElementById("modal").classList.add("hidden")
}

function loadFavorites () {
    return JSON.parse(localStorage.getItem("favorites")) || []
}

function saveFavorites (list) {
    localStorage.setItem("favorites", JSON.stringify(list))
}

function addToFavorites(movie) {
    let favorites = loadFavorites()

    if (favorites.some(fav => fav.id === movie.id)) {
        alert("Already in Favorites!")
        return
    }

    favorites.push(movie)
    saveFavorites(favorites)
    alert("Added to Favorites!")
    displayFavorites()
}

function displayFavorites() {
    const container = document.getElementById("favoritesDiv")
    const favorites = loadFavorites()
    container.innerHTML = ""

    favorites.forEach(movie => {
        const div = document.createElement("div")
        div.classList.add("movie")

        div.innerHTML = `
        <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}">
        <h3>${movie.title}<h3>
        `
        div.addEventListener("click", () => openMovieDetails(movie.id))
        container.appendChild(div)
    })
}

modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.classList.add("hidden");
  }
})
async function getHorrorMovies() {
    try {
        const res = await fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=27&sort_by=popularity.desc`)
        const data = await res.json()
        displayHorrorMovies(data.results)
    } catch (error) {
        console.log("Error loading horror movies", error)
    }
}

function displayHorrorMovies(movies) {
    const horrorDiv = document.getElementById("horrorDiv")
    horrorDiv.innerHTML = ""

    movies.forEach(movie => {
        const div = document.createElement("div")
        div.classList.add("movie")
        div.innerHTML = `
        <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title}">
        <h3>${movie.title}</h3>
        `
        div.addEventListener("click", () => openMovieDetails(movie.id))
        horrorDiv.appendChild(div)
    })
}

document.getElementById("genreDd").addEventListener("change", (e) => {
    const genreMap = {
        action: 28,
        comedy: 35,
        drama: 18,
        horror: 27,
        scifi: 878,
        thriller: 53
    }

    const selected = e.target.value
    if (!selected) {
    getTrendingMovies()



    document.getElementById("movieDiv").scrollIntoView({ behavior: "smooth" })
    return
}
    const genreId = genreMap[selected]
    fetchMoviesByGenre(genreId)
})

async function fetchMoviesByGenre(genreId) {
    try {
        const res = await fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}&sort_by=popularity.desc`)
        const data = await res.json()
        displayMovies(data.results)
        const genreLabel = document.getElementById("genreDd")
        const genreName = genreLabel.options[genreLabel.selectedIndex].text
        document.querySelector("h2").textContent = `Trending ${genreName} Movies`
        document.getElementById("movieDiv").scrollIntoView({ behavior: "smooth" })
    } catch (error) {
        console.log("Error loading genre movies", error)
    }
}

getHorrorMovies()

getTrendingMovies()
displayFavorites()

