// TMDB API 설정
const API_KEY = '996672e7ec16d7d3f246e9cdfe84ae4a';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

// DOM 요소
const moviesGrid = document.getElementById('moviesGrid');
const hero = document.getElementById('hero');
const heroTitle = document.getElementById('heroTitle');
const heroOverview = document.getElementById('heroOverview');

// 영화 데이터 저장
let movies = [];

/**
 * 현재 상영 중인 영화 목록 가져오기
 */
async function fetchNowPlayingMovies() {
    try {
        // 로딩 스켈레톤 표시
        showLoadingSkeletons();
        
        const response = await fetch(
            `${BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=ko-KR&page=1&region=KR`
        );
        
        if (!response.ok) {
            throw new Error('영화 데이터를 불러오는데 실패했습니다.');
        }
        
        const data = await response.json();
        movies = data.results;
        
        // 영화 목록 렌더링
        renderMovies(movies);
        
        // 랜덤 영화로 히어로 섹션 설정
        if (movies.length > 0) {
            const randomMovie = movies[Math.floor(Math.random() * Math.min(5, movies.length))];
            setHeroMovie(randomMovie);
        }
        
    } catch (error) {
        console.error('Error:', error);
        moviesGrid.innerHTML = `
            <div class="error-message" style="grid-column: 1/-1; text-align: center; padding: 3rem; color: #ff6b6b;">
                <p style="font-size: 1.2rem; margin-bottom: 1rem;">😢 영화를 불러올 수 없습니다</p>
                <p style="color: #a0a0b0;">${error.message}</p>
            </div>
        `;
    }
}

/**
 * 로딩 스켈레톤 표시
 */
function showLoadingSkeletons() {
    const skeletons = Array(12).fill('').map(() => `
        <div class="loading-skeleton"></div>
    `).join('');
    
    moviesGrid.innerHTML = skeletons;
}

/**
 * 영화 목록 렌더링
 */
function renderMovies(movies) {
    const moviesHTML = movies.map(movie => {
        const posterPath = movie.poster_path 
            ? `${IMAGE_BASE_URL}/w500${movie.poster_path}`
            : null;
        
        const releaseYear = movie.release_date 
            ? new Date(movie.release_date).getFullYear() 
            : '미정';
        
        const rating = movie.vote_average 
            ? movie.vote_average.toFixed(1) 
            : 'N/A';
        
        return `
            <article class="movie-card" data-movie-id="${movie.id}">
                ${posterPath 
                    ? `<img class="movie-poster" src="${posterPath}" alt="${movie.title}" loading="lazy">`
                    : `<div class="no-poster">🎬</div>`
                }
                <div class="movie-title-always">
                    <h3>${movie.title}</h3>
                </div>
                <div class="movie-info">
                    <h3 class="movie-title">${movie.title}</h3>
                    <div class="movie-meta">
                        <span class="movie-rating">${rating}</span>
                        <span class="movie-year">${releaseYear}</span>
                    </div>
                </div>
            </article>
        `;
    }).join('');
    
    moviesGrid.innerHTML = moviesHTML;
    
    // 카드 클릭 이벤트 추가
    addCardClickEvents();
    
    // 카드 등장 애니메이션
    animateCards();
}

/**
 * 히어로 섹션에 영화 설정
 */
function setHeroMovie(movie) {
    const backdropPath = movie.backdrop_path 
        ? `${IMAGE_BASE_URL}/original${movie.backdrop_path}`
        : null;
    
    if (backdropPath) {
        hero.style.backgroundImage = `url(${backdropPath})`;
    }
    
    heroTitle.textContent = movie.title;
    heroOverview.textContent = movie.overview || '줄거리 정보가 없습니다.';
    
    // 페이드 인 애니메이션
    heroTitle.style.animation = 'none';
    heroOverview.style.animation = 'none';
    
    setTimeout(() => {
        heroTitle.style.animation = 'fadeInUp 0.8s ease';
        heroOverview.style.animation = 'fadeInUp 0.8s ease 0.2s both';
    }, 10);
}

/**
 * 카드 클릭 이벤트 추가
 */
function addCardClickEvents() {
    const cards = document.querySelectorAll('.movie-card');
    
    cards.forEach(card => {
        card.addEventListener('click', () => {
            const movieId = card.dataset.movieId;
            const movie = movies.find(m => m.id === parseInt(movieId));
            
            if (movie) {
                setHeroMovie(movie);
                
                // 부드러운 스크롤
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/**
 * 카드 등장 애니메이션
 */
function animateCards() {
    const cards = document.querySelectorAll('.movie-card');
    
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 50);
    });
}

/**
 * 네비게이션 스크롤 효과
 */
function handleNavScroll() {
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

/**
 * 이미지 지연 로딩 에러 처리
 */
function handleImageErrors() {
    document.addEventListener('error', (e) => {
        if (e.target.classList.contains('movie-poster')) {
            e.target.parentElement.innerHTML = '<div class="no-poster">🎬</div>';
        }
    }, true);
}

// 초기화
document.addEventListener('DOMContentLoaded', () => {
    fetchNowPlayingMovies();
    handleNavScroll();
    handleImageErrors();
});
