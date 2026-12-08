import { createRouter, createWebHistory } from 'vue-router'
import HigherOrLower from './HigherOrLower.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/higher-or-lower',
      component: HigherOrLower
    }
  ]
})

export default router