/* ══════════════════════════════════════
   FOLIO — A Bookshop  |  script.js
══════════════════════════════════════ */

'use strict';

/* ── DATA ── */
const BOOKS = [
  { id:1,  title:'1984',                    author:'George Orwell',         genre:'Fiction',    price:'$12.99', rating:'4.8', c1:'#1a2a1a', c2:'#2d4a2d', accent:'#5a8a5a' },
  { id:2,  title:'The Stranger',            author:'Albert Camus',          genre:'Fiction',    price:'$10.99', rating:'4.7', c1:'#1c1c1c', c2:'#3a3a3a', accent:'#e0a020' },
  { id:3,  title:'Meditations',             author:'Marcus Aurelius',       genre:'Philosophy', price:'$9.99',  rating:'4.9', c1:'#1a1a2e', c2:'#16213e', accent:'#c9a84c' },
  { id:4,  title:'Cosmos',                  author:'Carl Sagan',            genre:'Science',    price:'$15.99', rating:'4.9', c1:'#0a0a1e', c2:'#1a1a4e', accent:'#4a8fbf' },
  { id:5,  title:'Sapiens',                 author:'Yuval Noah Harari',     genre:'History',    price:'$14.99', rating:'4.6', c1:'#2a1a00', c2:'#5a3a00', accent:'#c9a84c' },
  { id:6,  title:'The Republic',            author:'Plato',                 genre:'Philosophy', price:'$8.99',  rating:'4.5', c1:'#1e2d4a', c2:'#2a3d5a', accent:'#7b9fc7' },
  { id:7,  title:'Brave New World',         author:'Aldous Huxley',        genre:'Fiction',    price:'$11.99', rating:'4.6', c1:'#2d1a1a', c2:'#4a2a2a', accent:'#c97b7b' },
  { id:8,  title:'A Brief History of Time', author:'Stephen Hawking',       genre:'Science',    price:'$13.99', rating:'4.8', c1:'#0f1a2e', c2:'#1a2d4a', accent:'#5b9fd4' },
  { id:9,  title:'The Iliad',              author:'Homer',                  genre:'Poetry',     price:'$10.99', rating:'4.7', c1:'#2e1a00', c2:'#4e3010', accent:'#d4a04a' },
  { id:10, title:'Crime & Punishment',      author:'Fyodor Dostoevsky',     genre:'Fiction',    price:'$12.99', rating:'4.7', c1:'#1a0a0a', c2:'#3a1010', accent:'#c04040' },
  { id:11, title:'The Origin of Species',   author:'Charles Darwin',        genre:'Science',    price:'$11.99', rating:'4.6', c1:'#0a1a0a', c2:'#1a3a1a', accent:'#4a9a4a' },
  { id:12, title:'Anna Karenina',           author:'Leo Tolstoy',           genre:'Fiction',    price:'$13.99', rating:'4.8', c1:'#1a0a1a', c2:'#3a1a3a', accent:'#b070b0' },
  { id:13, title:'On the Origin of Time',   author:'Thomas Hertog',         genre:'Science',    price:'$16.99', rating:'4.5', c1:'#0a0a2a', c2:'#0a1a3a', accent:'#4060c0' },
  { id:14, title:'The Odyssey',             author:'Homer',                 genre:'Poetry',     price:'$9.99',  rating:'4.8', c1:'#1a1000', c2:'#3a2a00', accent:'#c0903a' },
  { id:15, title:'Thinking, Fast & Slow',   author:'Daniel Kahneman',       genre:'Philosophy', price:'$14.99', rating:'4.7', c1:'#001a1a', c2:'#003a3a', accent:'#30a0a0' },
  { id:16, title:'The Guns of August',      author:'Barbara Tuchman',       genre:'History',    price:'$13.99', rating:'4.6', c1:'#1a1000', c2:'#2a1800', accent:'#908050' },
];

let cart = [];
let visibleCount = 8;
let currentFilter = 'all';
let currentSearch = '';

/* ── CUSTOM CURSOR ── */
const cursor = document.getElementById('cursor');
const cursorDot = document.getElementById('cursorDot');
let mouseX = 0, mouseY = 0;
let curX = 0, curY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top  = mouseY + 'px';
});

(function animCursor() {
  curX += (mouseX - curX) * 0.12;
  curY += (mouseY - curY) * 0.12;
  cursor.style.left = curX + 'px';
  cursor.style.top  = curY + 'px';
  requestAnimationFrame(animCursor);
})();

document.querySelectorAll('a, button, .book-card, .genre-card, .stack-book').forEach(el => {
  el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
  el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
});

/* ── NAVBAR SCROLL ── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
});

/* ── HAMBURGER ── */
const hamburger = document.getElementById('hamburger');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
});

/* ── SEARCH OVERLAY ── */
const searchToggle  = document.getElementById('searchToggle');
const searchOverlay = document.getElementById('searchOverlay');
const searchClose   = document.getElementById('searchClose');
const searchInput   = document.getElementById('searchInput');

searchToggle.addEventListener('click', () => {
  searchOverlay.classList.add('open');
  setTimeout(() => searchInput.focus(), 300);
});

searchClose.addEventListener('click', closeSearch);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSearch();
});

function closeSearch() {
  searchOverlay.classList.remove('open');
}

searchInput.addEventListener('input', e => {
  currentSearch = e.target.value.toLowerCase();
  renderBooks();
});

/* Search tags */
document.querySelectorAll('.s-tag').forEach(tag => {
  tag.addEventListener('click', () => {
    document.querySelectorAll('.s-tag').forEach(t => t.classList.remove('active'));
    tag.classList.add('active');
    currentFilter = tag.dataset.filter;
    renderBooks();
    if (currentFilter !== 'all') {
      setTimeout(() => {
        closeSearch();
        document.getElementById('collection').scrollIntoView({ behavior: 'smooth' });
      }, 400);
    }
  });
});

/* ── GENRE CARDS ── */
function filterByGenre(genre) {
  currentFilter = genre;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === genre);
  });
  renderBooks();
  document.getElementById('collection').scrollIntoView({ behavior: 'smooth' });
}

/* ── FILTER BUTTONS ── */
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    visibleCount = 8;
    renderBooks();
  });
});

/* ── RENDER BOOKS ── */
function filteredBooks() {
  return BOOKS.filter(b => {
    const matchGenre  = currentFilter === 'all' || b.genre === currentFilter;
    const matchSearch = !currentSearch ||
      b.title.toLowerCase().includes(currentSearch) ||
      b.author.toLowerCase().includes(currentSearch) ||
      b.genre.toLowerCase().includes(currentSearch);
    return matchGenre && matchSearch;
  });
}

function renderBooks() {
  const grid   = document.getElementById('booksGrid');
  const loadBtn = document.getElementById('loadMoreBtn');
  const books  = filteredBooks();
  const slice  = books.slice(0, visibleCount);

  grid.innerHTML = '';

  if (books.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:4rem;color:var(--ink-soft);font-family:var(--ff-display);font-size:1.5rem;font-style:italic;">No books found…</div>`;
    loadBtn.style.display = 'none';
    return;
  }

  slice.forEach((book, i) => {
    const card = document.createElement('div');
    card.className = 'book-card';
    card.style.animationDelay = (i % 8 * 0.07) + 's';
    card.innerHTML = `
      <div class="book-cover" style="--c1:${book.c1};--c2:${book.c2};">
        <div class="book-cover-inner" style="background:linear-gradient(160deg,${book.c1},${book.c2});">
          <div class="cover-title">${book.title}</div>
          <div class="cover-author">${book.author}</div>
          <div class="cover-deco"></div>
        </div>
        <div class="book-rating">⭐ ${book.rating}</div>
        <div class="book-overlay">
          <button class="overlay-btn primary" onclick="addToCart('${book.title}','${book.price}')">Add to Cart</button>
          <button class="overlay-btn ghost">♡ Wishlist</button>
        </div>
      </div>
      <div class="book-info">
        <div class="book-genre">${book.genre}</div>
        <div class="book-title">${book.title}</div>
        <div class="book-author">${book.author}</div>
        <div class="book-price">${book.price}</div>
      </div>
    `;
    grid.appendChild(card);

    /* Re-attach cursor hover */
    card.addEventListener('mouseenter', () => cursor && cursor.classList.add('hovering'));
    card.addEventListener('mouseleave', () => cursor && cursor.classList.remove('hovering'));
  });

  loadBtn.style.display = visibleCount >= books.length ? 'none' : 'inline-block';
}

/* ── LOAD MORE ── */
document.getElementById('loadMoreBtn').addEventListener('click', () => {
  visibleCount += 8;
  renderBooks();
});

/* ── ADD TO CART ── */
function addToCart(title, price) {
  cart.push({ title, price });
  const count = document.getElementById('cartCount');
  count.textContent = cart.length;
  count.classList.add('visible');
  showToast(`"${title}" added to cart`);
}

function showToast(msg) {
  const toast = document.getElementById('cartToast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ── NEWSLETTER ── */
function handleNewsletter(e) {
  e.preventDefault();
  const input = e.target.querySelector('input');
  showToast(`Subscribed! Welcome to Folio 📚`);
  input.value = '';
}

/* ── SCROLL REVEAL ── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });

function observeElements(selector, delay = 0) {
  document.querySelectorAll(selector).forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = `opacity 0.6s ease ${delay + i * 0.08}s, transform 0.6s ease ${delay + i * 0.08}s`;
    revealObserver.observe(el);
  });
}

observeElements('.genre-card');
observeElements('.featured-book, .featured-info', 0.1);
observeElements('.nl-text, .nl-form', 0.1);

/* ── BOOK STACK INTERACTION ── */
document.querySelectorAll('.stack-book').forEach(book => {
  book.addEventListener('mouseenter', function () {
    this.style.zIndex = '10';
  });
  book.addEventListener('mouseleave', function () {
    this.style.zIndex = '';
  });
});

/* ── INIT ── */
renderBooks();
