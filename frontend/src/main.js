import axios from 'axios'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router' // ត្រូវមានបន្ទាត់នេះ

const prodApi = (import.meta.env.VITE_API_URL || 'https://library-spd4.onrender.com')
  .replace(/[\u200B-\u200D\uFEFF\s]/g, '')
  .replace(/\/+$/, '')
  .replace(/\/api$/, '')

// ផ្តល់ fallback global API សម្រាប់កូដដែលហៅ API ដោយផ្ទាល់ (ក្រៅពី axios)
if (typeof window !== 'undefined') {
  window.API = prodApi
  globalThis.API = prodApi
}

axios.interceptors.request.use((config) => {
  const isLocal =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')

  if (!isLocal && typeof config.url === 'string') {
    config.url = config.url
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/^https?:\/\/(localhost|127\.0\.0\.1):5000/i, prodApi)
  }

  return config
})

const app = createApp(App)

app.use(router) // ត្រូវមានបន្ទាត់នេះ

app.mount('#app')