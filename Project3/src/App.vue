
<script setup>
import { ref, provide } from 'vue'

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
