
<script setup>
import { ref, provide } from 'vue'
import { RouterLink } from 'vue-router';

const chips = ref(1000)


provide('chips', chips)
</script>

<template>
  <div>
    <header class="navbar">
      <RouterLink to="/" class="brand">
        Card Games
      </RouterLink>

      <nav>
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/blackjack">
        Blackjack
        </RouterLink>
        <RouterLink to="/higher-or-lower">
          Higher or Lower
        </RouterLink>
        <RouterLink to="/war">
        War
        </RouterLink>
        <RouterLink to="/three-card-poker">
        Three Card Poker
        </RouterLink>

      </nav>

      <div class="header-chips">
        🪙 {{ chips.toLocaleString() }}
      </div>
    </header>

    <main>
      <RouterView />
    </main>
  </div>
</template>
