// ⚠️ ЗАМЕНИТЕ ЭТОТ КОНФИГ НА СВОЙ ПОСЛЕ СОЗДАНИЯ FIREBASE ПРОЕКТА!

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
  databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com"
};

// Инициализация Firebase
firebase.initializeApp(firebaseConfig);

// Получение ссылки на базу данных
const database = firebase.database();
const postsRef = database.ref('posts');

// Функция для обновления статуса подключения
function updateConnectionStatus(isConnected) {
    const statusEl = document.getElementById('firebaseStatus');
    if (statusEl) {
        if (isConnected) {
            statusEl.classList.remove('disconnected');
            statusEl.classList.add('connected');
            statusEl.innerHTML = '<span class="status-indicator"></span><span>✅ Подключено к серверу</span>';
        } else {
            statusEl.classList.remove('connected');
            statusEl.classList.add('disconnected');
            statusEl.innerHTML = '<span class="status-indicator"></span><span>❌ Отключено от сервера</span>';
        }
    }
}

// Слушаем подключение к Firebase
firebase.database().ref('.info/connected').on('value', function(snapshot) {
    updateConnectionStatus(snapshot.val() === true);
});
