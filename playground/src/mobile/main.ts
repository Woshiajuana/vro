import '@vant/touch-emulator'

import { createApp } from 'vue'

import { errorHandler } from '@/utils'

import App from './App.vue'
import DemoBlock from './components/DemoBlock.vue'
import { router } from './router'

const app = createApp(App)

;(window as any).app = app

app.config.errorHandler = errorHandler

app.use(router)
app.component('DemoBlock', DemoBlock)

app.mount('#app')
