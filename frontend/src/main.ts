import { createApp } from 'vue';
import './style.css';
import router from './router';
import Root from './Root.vue';

const app = createApp(Root);
app.use(router);
app.mount('#app');
