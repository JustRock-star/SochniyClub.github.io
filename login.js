// Пароль админ-панели
const ADMIN_PASSWORD = 'Arlivaam1980$+';

// Проверка авторизации при загрузке админ-панели
function checkAdminAccess() {
    const isAuthenticated = sessionStorage.getItem('admin_authenticated');
    
    if (!isAuthenticated && window.location.pathname.includes('admin.html')) {
        window.location.href = 'login.html';
    }
}

// Обработка формы входа
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const password = document.getElementById('password').value;
            const errorMessage = document.getElementById('errorMessage');
            
            if (password === ADMIN_PASSWORD) {
                // Сохраняем авторизацию в sessionStorage (сессия браузера)
                sessionStorage.setItem('admin_authenticated', 'true');
                
                // Перенаправляем на админ-панель
                window.location.href = 'admin.html';
            } else {
                // Показываем ошибку
                errorMessage.classList.add('show');
                document.getElementById('password').value = '';
                
                // Скрываем ошибку через 3 секунды
                setTimeout(() => {
                    errorMessage.classList.remove('show');
                }, 3000);
            }
        });
    }
});

// Выход из админ-панели
function logoutAdmin() {
    sessionStorage.removeItem('admin_authenticated');
    window.location.href = 'index.html';
}
