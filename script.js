// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    initializePosts();
    setupEventListeners();
});

// Инициализация постов: загрузить из posts.json, если доступен, иначе из localStorage
async function initializePosts() {
    try {
        console.log('📥 Попытка загрузить посты из posts.json...');
        const response = await fetch('posts.json');
        if (response.ok) {
            const posts = await response.json();
            console.log('✅ Посты загружены из posts.json:', posts.length, 'постов');
            
            // Сохраняем в localStorage для быстрого доступа
            localStorage.setItem('sochny_posts', JSON.stringify(posts));
            loadPosts();
        } else {
            console.warn('⚠️ posts.json не найден, используем localStorage');
            loadPosts();
        }
    } catch (error) {
        console.warn('⚠️ Ошибка при загрузке posts.json:', error);
        console.log('💾 Используем данные из localStorage');
        loadPosts();
    }
}

// Получение постов из localStorage
function getPosts() {
    const posts = localStorage.getItem('sochny_posts');
    return posts ? JSON.parse(posts) : [];
}

// Загрузка и отображение постов
function loadPosts() {
    const posts = getPosts();
    const gallery = document.getElementById('gallery');

    if (posts.length === 0) {
        gallery.innerHTML = '<div class="empty-state"><p>📦 Постов ещё нет. Добавьте первый в админ-панели!</p></div>';
        return;
    }

    displayPosts(posts);
}

// Отображение постов
function displayPosts(posts) {
    const gallery = document.getElementById('gallery');
    gallery.innerHTML = '';

    posts.forEach(post => {
        const card = createPostCard(post);
        gallery.appendChild(card);
    });
}

// Создание карточки поста
function createPostCard(post) {
    const card = document.createElement('div');
    card.className = 'post-card';
    card.dataset.category = post.category.toLowerCase();
    card.dataset.id = post.id;

    const priceHtml = post.price ? `<div class="post-card-price">${post.price}</div>` : '';

    card.innerHTML = `
        <img src="${post.photo}" alt="${post.title}" class="post-card-image">
        <div class="post-card-content">
            <span class="post-card-category">${post.category}</span>
            <h3 class="post-card-title">${post.title}</h3>
            <p class="post-card-description">${post.description}</p>
            ${priceHtml}
            <div class="post-card-footer">
                <button class="view-btn" onclick="openPostModal(${post.id})">Подробнее</button>
                <button class="share-btn" onclick="sharePost(${post.id}, event)">📤 Поделиться</button>
            </div>
        </div>
    `;

    return card;
}

// Открытие модального окна с полной информацией о посте
function openPostModal(postId) {
    const posts = getPosts();
    const post = posts.find(p => p.id === postId);

    if (!post) return;

    // Увеличиваем счётчик просмотров
    post.views = (post.views || 0) + 1;
    let allPosts = getPosts();
    allPosts = allPosts.map(p => p.id === postId ? post : p);
    localStorage.setItem('sochny_posts', JSON.stringify(allPosts));

    const modal = document.getElementById('postModal');
    const postDetail = document.getElementById('postDetail');

    const priceHtml = post.price ? `<div class="post-detail-price">${post.price}</div>` : '';
    const dateStr = new Date(post.date).toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    postDetail.innerHTML = `
        <img src="${post.photo}" alt="${post.title}" class="post-detail-image">
        <h2 class="post-detail-title">${post.title}</h2>
        <div class="post-detail-meta">
            <span class="post-detail-category">${post.category}</span>
            <span class="post-detail-date">${dateStr}</span>
            ${priceHtml}
        </div>
        <div class="post-detail-description">${post.description}</div>
        <div class="post-detail-actions">
            <button class="share-link-btn" onclick="copyShareLink(${post.id})">📤 Скопировать ссылку для Facebook</button>
        </div>
    `;

    modal.style.display = 'block';
}

// Копирование ссылки для шеринга
function copyShareLink(postId) {
    const currentUrl = window.location.href;
    const baseUrl = currentUrl.replace('index.html', '').replace(/\/$/, '');
    const shareUrl = `${baseUrl}/share.html?id=${postId}`;

    navigator.clipboard.writeText(shareUrl).then(() => {
        alert('✅ Ссылка скопирована в буфер обмена!\n\nМожете вставить её в Facebook:\n' + shareUrl);
    }).catch(() => {
        prompt('Скопируйте эту ссылку:', shareUrl);
    });
}

// Шеринг поста
function sharePost(postId, event) {
    event.stopPropagation();
    copyShareLink(postId);
}

// Закрытие модального окна
function setupEventListeners() {
    const modal = document.getElementById('postModal');
    const closeBtn = document.querySelector('.close');
    const searchInput = document.getElementById('searchInput');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // Закрытие модала
    closeBtn.onclick = function() {
        modal.style.display = 'none';
    };

    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    };

    // Поиск
    if (searchInput) {
        searchInput.addEventListener('input', filterPostsBySearch);
    }

    // Фильтры
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            filterPostsByCategory(this.dataset.filter);
        });
    });
}

// Фильтрация по поиску
function filterPostsBySearch(event) {
    const searchTerm = event.target.value.toLowerCase();
    const posts = getPosts();
    const filtered = posts.filter(post =>
        post.title.toLowerCase().includes(searchTerm) ||
        post.description.toLowerCase().includes(searchTerm)
    );
    displayPosts(filtered);
}

// Фильтрация по категории
function filterPostsByCategory(category) {
    const posts = getPosts();
    let filtered = posts;

    if (category !== 'all') {
        filtered = posts.filter(post => post.category.toLowerCase() === category.toLowerCase());
    }

    displayPosts(filtered);
}
