import axios from 'axios';

// Используем CORS прокси
const CORS_PROXY = 'https://cors-anywhere.herokuapp.com/'; // или ваш прокси
const API_BASE_URL = 'https://app.101-group.ru';

export const api = axios.create({
  baseURL: CORS_PROXY + API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest'
  }
});

// В App.tsx используйте:
const response = await api.post('/api/auth/sign-in/', {
  login: API_CONFIG.LOGIN,
  password: API_CONFIG.PASSWORD
});