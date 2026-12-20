import 'bootstrap/dist/css/bootstrap.min.css'
import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import OktaVue from '@okta/okta-vue'
import { oktaAuth } from './okta'

const app = createApp(App)

// Okta muss vor dem Router registriert sein, weil der Router den Login prüft
app.use(OktaVue, { oktaAuth })
app.use(router)

app.mount('#app')
