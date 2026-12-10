import { createApp } from 'vue'

import App from './App.vue'
import { router } from './router'

const app = createApp(App)

;(window as any).app = app

app.use(router)

app.mount('#app')
