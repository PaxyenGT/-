// Ключи для хранения
const STORAGE_USERS = 'app_users';
const STORAGE_CURRENT_USER = 'app_current_user';
const STORAGE_REMEMBER = 'app_remember';

// Вспомогательные функции работы с хранилищем пользователей
function getUsers() {
    const usersJson = localStorage.getItem(STORAGE_USERS);
    return usersJson ? JSON.parse(usersJson) : [];
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
}

// Найти пользователя по логину
function findUser(login) {
    const users = getUsers();
    return users.find(user => user.login.toLowerCase() === login.toLowerCase());
}

// Добавить нового пользователя
function addUser(login, password) {
    const users = getUsers();
    users.push({ login: login.trim(), password: password });
    saveUsers(users);
}

function isValidLogin(login) {
    const regex = /^[a-zA-Z0-9_-]+$/;
    return regex.test(login);
}

function setCurrentUser(login, remember) {
    if (remember) {
        localStorage.setItem(STORAGE_CURRENT_USER, login);
        localStorage.setItem(STORAGE_REMEMBER, 'true');
        sessionStorage.removeItem(STORAGE_CURRENT_USER);
    } else {
        sessionStorage.setItem(STORAGE_CURRENT_USER, login);
        localStorage.removeItem(STORAGE_CURRENT_USER);
        localStorage.removeItem(STORAGE_REMEMBER);
    }
}

// Получить текущего авторизованного пользователя
function getCurrentUser() {
    let user = localStorage.getItem(STORAGE_CURRENT_USER);
    if (user) return user;
    user = sessionStorage.getItem(STORAGE_CURRENT_USER);
    return user;
}

// Выход из системы
function logout() {
    localStorage.removeItem(STORAGE_CURRENT_USER);
    localStorage.removeItem(STORAGE_REMEMBER);
    sessionStorage.removeItem(STORAGE_CURRENT_USER);
    showLoginForm();
}

// Проверка авторизации и отображение страницы сообщений, либо формы входа
function checkAuthAndRedirect() {
    const currentUser = getCurrentUser();
    if (currentUser) {
        showMessagesPage(currentUser);
        return true;
    } else {
        showLoginForm();
        return false;
    }
}

// Отображение страницы сообщений
function showMessagesPage(username) {
    document.getElementById('registerForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'none';
    const messagesPage = document.getElementById('messagesPage');
    messagesPage.style.display = 'block';
    document.getElementById('welcomeMessage').innerHTML = `Здравствуйте, <strong>${escapeHtml(username)}</strong>! Вы успешно авторизованы.`;
}

// Показать форму регистрации
function showRegisterForm() {
    document.getElementById('registerForm').style.display = 'block';
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('messagesPage').style.display = 'none';
    // Очищаем ошибки и поля формы регистрации
    clearFormErrors('registerFormElement');
    document.getElementById('regLogin').value = '';
    document.getElementById('regPassword').value = '';
    document.getElementById('saveDataCheckbox').checked = false;
}

// Показать форму входа
function showLoginForm() {
    document.getElementById('registerForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('messagesPage').style.display = 'none';
    clearFormErrors('loginFormElement');
    document.getElementById('loginLogin').value = '';
    document.getElementById('loginPassword').value = '';
    document.getElementById('autoAuthCheckbox').checked = false;
}

// Очистка сообщений об ошибках в конкретной форме
function clearFormErrors(formId) {
    const form = document.getElementById(formId);
    const errorDivs = form.querySelectorAll('.error-message');
    errorDivs.forEach(div => div.style.display = 'none');
}

// Показать ошибку для конкретного поля
function showFieldError(fieldId, message) {
    const errorDiv = document.getElementById(fieldId);
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    }).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, function(c) {
        return c;
    });
}

// Регистрация пользователя
function handleRegister(event) {
    event.preventDefault();
    
    const login = document.getElementById('regLogin').value.trim();
    const password = document.getElementById('regPassword').value;
    const saveData = document.getElementById('saveDataCheckbox').checked;
    
    // Очищаем ошибки
    clearFormErrors('registerFormElement');
    let hasError = false;
    
    // Проверка на пустые поля
    if (!login) {
        showFieldError('regLoginError', 'Логин обязателен для заполнения');
        hasError = true;
    } else if (!isValidLogin(login)) {
        showFieldError('regLoginError', 'Логин может содержать только латинские буквы, цифры, символы "_" и "-"');
        hasError = true;
    }
    
    if (!password) {
        showFieldError('regPasswordError', 'Пароль обязателен для заполнения');
        hasError = true;
    } else if (password.length < 6) {
        showFieldError('regPasswordError', 'Пароль должен быть не менее 6 символов');
        hasError = true;
    }
    
    if (hasError) return;
    
    // Проверка на существование пользователя
    const existingUser = findUser(login);
    if (existingUser) {
        // Если пользователь уже зарегистрирован, открываем форму входа
        document.getElementById('loginLogin').value = login;
        document.getElementById('loginPassword').value = '';
        showLoginForm();
        const loginError = document.getElementById('loginLoginError');
        loginError.textContent = 'Пользователь с таким логином уже существует. Войдите в аккаунт.';
        loginError.style.display = 'block';
        return;
    }
    
    // Регистрируем нового пользователя
    addUser(login, password);
    
    // После успешной регистрации авторизуем пользователя
    setCurrentUser(login, saveData);
  
    showMessagesPage(login);
}

// Вход пользователя
function handleLogin(event) {
    event.preventDefault();
    
    const login = document.getElementById('loginLogin').value.trim();
    const password = document.getElementById('loginPassword').value;
    const autoAuth = document.getElementById('autoAuthCheckbox').checked;
    
    clearFormErrors('loginFormElement');
    let hasError = false;
    
    if (!login) {
        showFieldError('loginLoginError', 'Логин обязателен');
        hasError = true;
    }
    if (!password) {
        showFieldError('loginPasswordError', 'Пароль обязателен');
        hasError = true;
    }
    
    if (hasError) return;
    
    // Ищем пользователя
    const user = findUser(login);
    if (!user || user.password !== password) {
        showFieldError('loginLoginError', 'Неверный логин или пароль');
        return;
    }
    
    setCurrentUser(login, autoAuth);
    

    showMessagesPage(login);
}

// Выход
function handleLogout() {
    logout();
}


function switchToRegister() {
    showRegisterForm();
}

function switchToLogin() {
    showLoginForm();
}

function init() {

    document.getElementById('registerFormElement').addEventListener('submit', handleRegister);
    document.getElementById('loginFormElement').addEventListener('submit', handleLogin);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    document.getElementById('switchToLoginLink').addEventListener('click', switchToLogin);
    document.getElementById('switchToRegisterLink').addEventListener('click', switchToRegister);
    

    const currentUser = getCurrentUser();
    if (currentUser) {
        showMessagesPage(currentUser);
    } else {
        showLoginForm();
    }
}

// Запуск приложения
init();