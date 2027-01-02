// import { createApp } from 'vue'
// import App from './App.vue'
// import router from './router' // ត្រូវមានបន្ទាត់នេះ

// const app = createApp(App)

// app.use(router) // ត្រូវមានបន្ទាត់នេះ

// app.mount('#app')


import axios from 'axios'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router' // ត្រូវមានបន្ទាត់នេះ

// ប្តូរ http://localhost:5000 ទៅ Render ដោយស្វ័យប្រវត្តិពេល deploy (មិនបាច់កែ axios.delete/get/post ក្នុង components)
axios.interceptors.request.use((config) => {
  const isLocal =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')

  if (!isLocal && typeof config.url === 'string') {
    const prodApi = (import.meta.env.VITE_API_URL || 'https://library-spd4.onrender.com')
      .replace(/[\u200B-\u200D\uFEFF\s]/g, '')
      .replace(/\/+$/, '')
      .replace(/\/api$/, '')

    config.url = config.url
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/^https?:\/\/(localhost|127\.0\.0\.1):5000/i, prodApi)
  }

  return config
})

const app = createApp(App)

app.use(router) // ត្រូវមានបន្ទាត់នេះ

app.mount('#app')
