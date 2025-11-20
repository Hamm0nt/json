// ====== Variables ======
const listEl = document.getElementById('list');
const loadLocalBtn = document.getElementById('loadLocal');
const loadRemoteBtn = document.getElementById('loadRemote');
const searchInput = document.getElementById('search');
const sortSelect = document.getElementById('sort');
const clearFavBtn = document.getElementById('clearFav');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const pageInfo = document.getElementById('pageInfo');

let items = [];       // Datos cargados
let filtered = [];    // Datos filtrados/ordenados
let favorites = new Set(); // IDs favoritos
let currentPage = 1;
const PAGE_SIZE = 4;

// ====== Favoritos ======
function loadFavorites() {
    try {
        const raw = localStorage.getItem('fav_demo');
        if(raw) {
            JSON.parse(raw).forEach(id => favorites.add(id));
        }
    } catch(e) {
        console.warn('No se pudo leer favoritos: ', e);
    }
}

function saveFavorites() {
    localStorage.setItem('fav_demo', JSON.stringify(Array.from(favorites)));
}

function toggleFavorite(id) {
    if(favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    saveFavorites();
    renderList();
}

// ====== Renderizado ======
function renderList() {
    let start = (currentPage -1) * PAGE_SIZE;
    let end = start + PAGE_SIZE;
    let pageItems = filtered.slice(start, end);

    listEl.innerHTML = pageItems.map(item => `
        <div>
            <strong>${item.name}</strong>
            <span class="fav" onclick="toggleFavorite(${item.id})">
                ${favorites.has(item.id) ? '❤️' : '🤍'}
            </span>
        </div>
    `).join('');

    pageInfo.textContent = `Página ${currentPage} de ${Math.ceil(filtered.length / PAGE_SIZE)}`;
}

function updateFiltered() {
    const search = searchInput.value.toLowerCase();
    filtered = items.filter(item => item.name.toLowerCase().includes(search));

    const sort = sortSelect.value;
    if(sort === 'asc') filtered.sort((a,b) => a.name.localeCompare(b.name));
    else if(sort === 'desc') filtered.sort((a,b) => b.name.localeCompare(a.name));

    currentPage = 1;
    renderList();
}

// ====== Carga de datos ======
loadLocalBtn.addEventListener('click', () => {
    fetch('data.json')
        .then(res => res.json())
        .then(data => {
            items = data;
            updateFiltered();
        });
});

loadRemoteBtn.addEventListener('click', () => {
    fetch('https://jsonplaceholder.typicode.com/users')
        .then(res => res.json())
        .then(data => {
            items = data.map(u => ({ id: u.id, name: u.name }));
            updateFiltered();
        });
});

searchInput.addEventListener('input', updateFiltered);
sortSelect.addEventListener('change', updateFiltered);
clearFavBtn.addEventListener('click', () => {
    favorites.clear();
    saveFavorites();
    renderList();
});

prevBtn.addEventListener('click', () => {
    if(currentPage > 1) { currentPage--; renderList(); }
});
nextBtn.addEventListener('click', () => {
    if(currentPage < Math.ceil(filtered.length / PAGE_SIZE)) { currentPage++; renderList(); }
});

// Inicialización
loadFavorites();
