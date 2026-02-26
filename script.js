const API_KEY   = 'b9237072a9128d558adf73f53e7c2749';
const BASE_URL  = 'https://api.themoviedb.org/3';
const IMG_BASE  = 'https://image.tmdb.org/t/p/';

const grid      = document.getElementById('movie-grid');
const hero      = document.getElementById('hero');
const heroTitle = document.getElementById('hero-title');
const heroMeta  = document.getElementById('hero-meta');

/* ── Header scroll effect ── */
window.addEventListener('scroll', () => {
  document.querySelector('.header').classList.toggle('scrolled', window.scrollY > 60);
});

/* ── Format date: YYYY-MM-DD → YYYY년 MM월 DD일 ── */
function formatDate(dateStr) {
  if (!dateStr) return '날짜 미정';
  const [y, m, d] = dateStr.split('-');
  return `${y}년 ${m}월 ${d}일`;
}

/* ── Clamp rating to one decimal ── */
function formatRating(vote) {
  return vote ? vote.toFixed(1) : 'N/A';
}

/* ── Build a single movie card ── */
function createCard(movie) {
  const card = document.createElement('div');
  card.className = 'movie-card';

  const posterPath = movie.poster_path
    ? `${IMG_BASE}w342${movie.poster_path}`
    : null;

  card.innerHTML = `
    <div class="movie-card__poster-wrap">
      ${posterPath
        ? `<img class="movie-card__poster" src="${posterPath}" alt="${movie.title}" loading="lazy" />`
        : `<div class="movie-card__no-image">포스터 없음</div>`}
      <span class="movie-card__rating">⭐ ${formatRating(movie.vote_average)}</span>
    </div>
    <div class="movie-card__info">
      <p class="movie-card__title" title="${movie.title}">${movie.title}</p>
      <p class="movie-card__date">🎬 ${formatDate(movie.release_date)}</p>
    </div>
  `;

  return card;
}

/* ── Set hero banner with a random top-rated movie ── */
function setHero(movies) {
  const top = movies
    .filter(m => m.backdrop_path)
    .sort((a, b) => b.vote_average - a.vote_average)[0];

  if (!top) return;

  hero.style.backgroundImage = `url(${IMG_BASE}original${top.backdrop_path})`;
  heroTitle.textContent = top.title;
  heroMeta.textContent  = `개봉일: ${formatDate(top.release_date)}  |  평점: ⭐ ${formatRating(top.vote_average)}`;
}

/* ── Show loading spinner ── */
function showLoading() {
  grid.innerHTML = `
    <div class="state-message">
      <div class="spinner"></div>
      <p>영화 정보를 불러오는 중...</p>
    </div>`;
}

/* ── Show error message ── */
function showError(msg) {
  grid.innerHTML = `<div class="state-message">⚠️ ${msg}</div>`;
}

/* ── Fetch now-playing movies ── */
async function fetchMovies() {
  showLoading();

  try {
    const res = await fetch(
      `${BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=ko-KR&page=1`
    );

    if (!res.ok) throw new Error(`HTTP 오류: ${res.status}`);

    const data = await res.json();
    const movies = data.results;

    if (!movies || movies.length === 0) {
      showError('현재 상영 중인 영화가 없습니다.');
      return;
    }

    /* Set hero */
    setHero(movies);

    /* Render cards */
    grid.innerHTML = '';
    movies.forEach(movie => {
      grid.appendChild(createCard(movie));
    });

  } catch (err) {
    console.error(err);
    showError(`데이터를 불러오지 못했습니다. (${err.message})`);
  }
}

/* ── Init ── */
fetchMovies();
