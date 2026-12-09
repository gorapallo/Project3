import { createRouter, createWebHistory } from 'vue-router'
import HigherOrLower from './HigherOrLower.vue'
import Blackjack from './Blackjack.vue'



const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/higher-or-lower',
      component: HigherOrLower
    },
    {
      path: '/blackjack',
      component: Blackjack
    }
  ]
})

export default router