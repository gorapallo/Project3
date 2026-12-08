<script setup>
import { isRed } from './cards.js'

defineProps({
  card: Object,
  faceDown: {
    type: Boolean,
    default: false
  }
})

function getRank(rank) {
  const names = {
    11: 'J',
    12: 'Q',
    13: 'K',
    14: 'A'
  }

  return names[rank] || String(rank)
}

function getSuit(suit) {
  const symbols = {
    Hearts: '♥',
    Diamonds: '♦',
    Clubs: '♣',
    Spades: '♠'
  }

  return symbols[suit]
}
</script>

<template>
  <div v-if="faceDown || !card" class="card back">
    <div class="back-design">★</div>
  </div>

  <div v-else class="card" :class="{ red: isRed(card) }">

    <div class="top-corner">
      <span>{{ getRank(card.rank) }}</span>
      <span>{{ getSuit(card.suit) }}</span>
    </div>

    <div class="center-suit">
      {{ getSuit(card.suit) }}
    </div>

    <div class="bottom-corner">
      <span>{{ getRank(card.rank) }}</span>
      <span>{{ getSuit(card.suit) }}</span>
    </div>

  </div>
</template>

<style scoped>
.card {
  position: relative;
  width: 120px;
  height: 170px;
  border-radius: 10px;
  background: white;
  color: black;
  border: 2px solid #ddd;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
  font-family: Georgia, serif;
}

.red {
  color: #d00000;
}

.top-corner {
  position: absolute;
  top: 8px;
  left: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 22px;
  font-weight: bold;
  line-height: 1;
}

.center-suit {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 65px;
}

.bottom-corner {
  position: absolute;
  bottom: 8px;
  right: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 22px;
  font-weight: bold;
  line-height: 1;
  transform: rotate(180deg);
}

.back {
  display: flex;
  align-items: center;
  justify-content: center;
  background: repeating-linear-gradient(
    45deg,
    maroon,
    maroon 6px,
    darkred 6px,
    darkred 12px
  );
  border: 5px solid white;
}

.back-design {
  width: 85px;
  height: 125px;
  border: 2px solid white;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 45px;
}
</style>