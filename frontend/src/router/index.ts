import { createRouter, createWebHistory } from 'vue-router';
import App from '../App.vue';
import Dashboard from '../Dashboard.vue';
import Tickets from '../Tickets.vue';

const routes = [
  {
    path: '/',
    name: 'Chatbot',
    component: App,
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
  },
  {
    path: '/tickets',
    name: 'Tickets',
    component: Tickets,
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;

