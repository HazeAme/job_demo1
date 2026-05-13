import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import TravelCheckIn from '../views/TravelCheckIn.vue'
import Weather from '../views/Weather.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/travel',
    name: 'TravelCheckIn',
    component: TravelCheckIn
  },
  {
    path: '/weather',
    name: 'Weather',
    component: Weather
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
