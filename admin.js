// Проверка доступа в админ-панель
function checkAdminAccess() {
    const isAuthenticated = sessionStorage.getItem('admin_authenticated');
    
    if (!isAuthenticated) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Выход из админ-панели
function logoutAdmin() {
    if (confirm('Вы уверены? Вы будете перенаправлены на главную страницу.')) {
        sessionStorage.removeItem('admin_authenticated');
        window.location.href = 'index.html';
    }
}

// Вставка Markdown синтаксиса
function insertMarkdown(before, after) {
    const textarea = document.getElementById('description');
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end) || 'текст';
    
    const newText = text.substring(0, start) + before + selectedText + after + text.substring(end);
    textarea.value = newText;
    
    textarea.focus();
    textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length);
    
    updateCharCount();
}

// Обновление счетчика символов
function updateCharCount() {
    const count = document.getElementById('description').value.length;
    document.getElementById('charCount').textContent = count;
    
    if (count > 2000) {
        document.getElementById('description').value = document.getElementById('description').value.substring(0, 2000);
        document.getElementById('charCount').textContent = '2000';
    }
}

// Инициализация админ-панели
document.addEventListener('DOMContentLoaded', function() {
    // Проверяем доступ перед загрузкой
    if (!checkAdminAccess()) {
        return;
    }
    
    loadAdminPosts();
    setupFormHandler();
    setupPhotoPreview();
    setupDescriptionListener();
});

// Слушатель для обновления счётчика символов
function setupDescriptionListener() {
    const desc = document.getElementById('description');
    if (desc) {
        desc.addEventListener('input', updateCharCount);
    }
}

// Функция для обновления статистики (будет вызываться из Firebase)

// Получение постов из localStorage
function getPosts() {
    const posts = localStorage.getItem('sochny_posts');
    return posts ? JSON.parse(posts) : [];
}

// Сохранение постов в localStorage
function savePosts(posts) {
    localStorage.setItem('sochny_posts', JSON.stringify(posts));
}

// Генерация уникального ID
function generateId() {
    return Date.now();
}

// Обработка формы добавления поста
function setupFormHandler() {
    const form = document.getElementById('postForm');
    
    if (!form) {
        console.error('Ошибка: форма с id="postForm" не найдена');
        return;
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        console.log('📝 Форма отправлена');

        const title = document.getElementById('title').value.trim();
        const category = document.getElementById('category').value;
        const description = document.getElementById('description').value.trim();
        const price = document.getElementById('price').value.trim();
        const photoInput = document.getElementById('photo');

        console.log('Заголовок:', title);
        console.log('Категория:', category);
        console.log('Описание:', description);
        console.log('Цена:', price);
        console.log('Фото выбрано:', !!photoInput.files[0]);

        // Проверка заполнения обязательных полей
        if (!title || !category || !description) {
            alert('❌ Пожалуйста, заполните все обязательные поля (отмечены *)');
            console.error('Не заполнены обязательные поля');
            return;
        }

        if (!photoInput.files[0]) {
            alert('❌ Пожалуйста, выберите фото');
            console.error('Фото не выбрано');
            return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        if (!submitBtn) {
            console.error('Кнопка отправки не найдена');
            return;
        }
        
        const originalText = submitBtn.textContent;
        submitBtn.textContent = '⏳ Загрузка...';
        submitBtn.disabled = true;
        console.log('Кнопка деактивирована, начинается загрузка фото...');

        // Преобразование фото в Data URL
        const reader = new FileReader();
        reader.onload = function(e) {
            console.log('✅ Фото успешно преобразовано в Data URL');
            
            const newPost = {
                id: generateId(),
                title: title,
                category: category,
                description: description,
                price: price,
                photo: e.target.result, // Data URL
                date: new Date().toISOString(),
                views: 0
            };

            const posts = getPosts();
            posts.unshift(newPost);
            savePosts(posts);
            console.log('✅ Пост сохранён. Всего постов:', posts.length);

            // Очистка формы
            form.reset();
            document.getElementById('photoPreview').innerHTML = '';
            document.getElementById('charCount').textContent = '0';

            showSuccessMessage('✅ Пост успешно опубликован!');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            loadAdminPosts();
        };

        reader.onerror = function(error) {
            console.error('❌ Ошибка при чтении файла:', error);
            alert('❌ Ошибка при чтении файла. Проверьте файл и попробуйте снова.');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        };

        reader.onabort = function() {
            console.warn('⚠️ Чтение файла отменено');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        };

        console.log('Начинаю чтение файла...');
        reader.readAsDataURL(photoInput.files[0]);
    });
}

// Предпросмотр фото
function setupPhotoPreview() {
    const photoInput = document.getElementById('photo');
    const preview = document.getElementById('photoPreview');

    if (!photoInput || !preview) {
        console.error('Ошибка: элементы фото не найдены');
        return;
    }

    photoInput.addEventListener('change', function(e) {
        if (this.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                preview.innerHTML = `<img src="${e.target.result}" alt="Предпросмотр">`;
            };
            reader.readAsDataURL(this.files[0]);
        }
    });
}

// Загрузка постов в админ-панели
function loadAdminPosts() {
    const postsList = document.getElementById('postsList');
    
    if (!postsList) {
        console.error('Ошибка: элемент postsList не найден');
        return;
    }
    
    const posts = getPosts();
    
    // Обновляем статистику
    let totalSize = 0;
    let totalViews = 0;
    posts.forEach(post => {
        totalSize += new Blob([JSON.stringify(post)]).size;
        totalViews += post.views || 0;
    });
    
    document.getElementById('totalPosts').textContent = posts.length;
    document.getElementById('totalViews').textContent = totalViews;
    document.getElementById('totalSize').textContent = (totalSize / 1024).toFixed(1) + ' KB';

    if (posts.length === 0) {
        postsList.innerHTML = '<p class="empty-message">Постов ещё нет. Создайте первый!</p>';
        return;
    }

    postsList.innerHTML = '';

    posts.forEach(post => {
        const postItem = createPostItem(post);
        postsList.appendChild(postItem);
    });
}

// Создание элемента поста в списке
function createPostItem(post) {
    const item = document.createElement('div');
    item.className = 'post-item-expanded';

    const dateStr = new Date(post.date).toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    const descriptionPreview = post.description.substring(0, 100) + '...';

    item.innerHTML = `
        <div class="post-item-image-container">
            <img src="${post.photo}" alt="${post.title}" class="post-item-image-expanded">
        </div>
        <div class="post-item-info">
            <div class="post-item-field">
                <div class="post-item-field-label">Название</div>
                <div class="post-item-field-value"><strong>${post.title}</strong></div>
            </div>
            <div class="post-item-field">
                <div class="post-item-field-label">Категория</div>
                <div class="post-item-field-value">${post.category}</div>
            </div>
            <div class="post-item-field">
                <div class="post-item-field-label">Описание</div>
                <div class="post-item-field-value">${descriptionPreview}</div>
            </div>
            <div class="post-item-field">
                <div class="post-item-field-label">Дата & Просмотры</div>
                <div class="post-item-field-value">${dateStr} • 👁️ ${post.views || 0}</div>
            </div>
        </div>
        <div class="post-item-actions-expanded">
            <button class="delete-btn" onclick="deletePost(${post.id})">🗑️ Удалить</button>
        </div>
    `;

    return item;
}

// Удаление поста
function deletePost(postId) {
    if (!confirm('❌ Вы уверены? Это действие нельзя отменить!')) {
        return;
    }

    let posts = getPosts();
    posts = posts.filter(p => p.id !== postId);
    savePosts(posts);

    showSuccessMessage('✅ Пост удалён!');
    loadAdminPosts();
}

// Экспорт постов в JSON для GitHub
// Копирование JSON в буфер обмена
function copyPostsToClipboard() {
    const posts = getPosts();
    if (posts.length === 0) {
        alert('❌ Нет постов для копирования!');
        return;
    }

    const dataStr = JSON.stringify(posts, null, 2);
    
    navigator.clipboard.writeText(dataStr).then(() => {
        showSuccessMessage('✅ JSON скопирован в буфер обмена!');
    }).catch(err => {
        alert('❌ Ошибка копирования: ' + err);
    });
}

// Скачивание файла posts.json
function downloadPostsFile() {
    const posts = getPosts();
    if (posts.length === 0) {
        alert('❌ Нет постов для скачивания!');
        return;
    }

    const dataStr = JSON.stringify(posts, null, 2);
    
    // Создаем Blob с правильным типом
    const dataBlob = new Blob([dataStr], {type: 'application/json; charset=utf-8'});
    
    // Проверяем размер файла
    const fileSizeInMB = dataBlob.size / (1024 * 1024);
    
    if (fileSizeInMB > 100) {
        alert(`⚠️ ВНИМАНИЕ! Размер файла: ${fileSizeInMB.toFixed(2)} MB\n\nЭто больше лимита GitHub (100 MB)!\n\nРекомендации:\n1. Сжимайте фотографии перед загрузкой\n2. Используйте Git LFS для больших файлов\n3. Удалите старые посты`);
        return;
    } else if (fileSizeInMB > 50) {
        console.warn(`⚠️ Файл большой: ${fileSizeInMB.toFixed(2)} MB. Рекомендуется сжать фотографии.`);
    }
    
    console.log(`📦 Размер posts.json: ${fileSizeInMB.toFixed(2)} MB (${dataBlob.size} байт)`);
    
    // Создаем URL для скачивания
    const url = URL.createObjectURL(dataBlob);
    
    // Создаем временную ссылку
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'posts.json');
    link.style.visibility = 'hidden';
    
    // Добавляем ссылку в DOM
    document.body.appendChild(link);
    
    // Кликаем по ссылке для скачивания
    link.click();
    
    // Удаляем ссылку
    document.body.removeChild(link);
    
    // Освобождаем URL
    URL.revokeObjectURL(url);
    
    showSuccessMessage(`✅ posts.json скачан! (${fileSizeInMB.toFixed(2)} MB)`);
}

// Импорт постов из JSON
function importPosts(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const posts = JSON.parse(e.target.result);
            if (!Array.isArray(posts)) {
                alert('❌ Неверный формат файла!');
                return;
            }
            savePosts(posts);
            showSuccessMessage('✅ Посты импортированы! Обновите страницу (F5)');
            loadAdminPosts();
        } catch (error) {
            alert('❌ Ошибка при чтении файла: ' + error.message);
        }
    };
    reader.readAsText(file);
}

// Показ сообщения об успехе
function showSuccessMessage(message) {
    const div = document.createElement('div');
    div.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: #00b894;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 9999;
        font-weight: 500;
        animation: slideInRight 0.3s ease;
    `;
    div.textContent = message;
    document.body.appendChild(div);

    setTimeout(() => {
        div.style.animation = 'slideOutRight 0.3s ease forwards';
        setTimeout(() => div.remove(), 300);
    }, 3000);
}

// CSS для анимаций
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
