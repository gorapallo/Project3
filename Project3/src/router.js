import { createRouter, createWebHistory } from 'vue-router'
import HigherOrLower from './HigherOrLower.vue'
import Blackjack from './Blackjack.vue'
import War from './War.vue'
import threeCardPoker from './ThreeCardPoker.vue'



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
    },
    {
      path: '/war',
      component: War
    },
    {
      path: '/three-card-poker',
      component: threeCardPoker
    }
  ]
})

export default router