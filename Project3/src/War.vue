<script setup>

import { ref, inject } from 'vue'
import { newShuffledDeck } from './cards.js'
import PlayingCard from './PlayingCard.vue'

const chips = inject('chips')
const bet = ref(10)
const error = ref('')

const playerCard = ref(null)
const dealerCard = ref(null)
const result = ref('') // '', 'win', 'lose', or 'push'
const wentToWar = ref(false)

//record for the session
const wins = ref(0)
const losses = ref(0)
const pushes = ref(0)

function playRound() {
  const wager = Number(bet.value)
  if (!Number.isInteger(wager) || wager <= 0) {
    error.value = 'Please enter a valid bet!'
    return
  }
  if (wager > chips.value) {
    error.value = 'You do not have enough chips!'
    return
  }
  error.value = ''

  const deck = newShuffledDeck() // fresh deck every round
  let player = deck.pop()
  let dealer = deck.pop()
  wentToWar.value = false

  // Tie -> "war": burn 3 cards, then each side draws one more card
  if (player.rank === dealer.rank) {
    wentToWar.value = true
    deck.pop()
    deck.pop()
    deck.pop()
    player = deck.pop()
    dealer = deck.pop()
  }

  playerCard.value = player
  dealerCard.value = dealer

  if (player.rank > dealer.rank) {
    result.value = 'win'
    chips.value += wager
    wins.value++
  } else if (player.rank < dealer.rank) {
    result.value = 'lose'
    chips.value -= wager
    losses.value++
  } else {
    result.value = 'push' // tied again after war
    pushes.value++
  }
}

function resultText() {
  if (result.value === 'win') return 'You win!'
  if (result.value === 'lose') return 'Dealer wins.'
  return 'Tie. No one wins this round.'
}
</script>

<template>
  <div class="table">
    <h2>War</h2>
    <p class="rules">
      You and the dealer each draw one card. Higher card wins (Ace is high). If the cards match,
      it's war: three cards are burned and each side draws again. If they tie a second time, the
      round is a push.
    </p>

    <div class="seat">
      <h3>Dealer</h3>
      <div class="hand">
        <PlayingCard :card="dealerCard" :faceDown="!dealerCard" />
      </div>
    </div>

    <div class="seat">
      <h3>You</h3>
      <div class="hand">
        <PlayingCard :card="playerCard" :faceDown="!playerCard" />
      </div>
    </div>

    <!-- v-if works like {condition && <div>} in React -->
    <div v-if="result" class="result" :class="result">
      <div v-if="wentToWar">The cards tied, so it went to war!</div>
      {{ resultText() }}
    </div>

    <div v-if="chips > 0" class="bet-area">
      <label for="war-bet">Bet</label>
      <input id="war-bet" type="number" v-model.number="bet" min="1" :max="chips" />
    </div>
    <button v-else class="btn secondary" @click="chips = 1000">Out of chips: reset to 1000</button>
    <div v-if="error" class="error">{{ error }}</div>

    <div class="buttons">
      <button class="btn" @click="playRound" :disabled="chips <= 0">
        {{ result ? 'Play again' : 'Draw cards' }}
      </button>
    </div>

    <p class="rules">Wins: {{ wins }} &nbsp; Losses: {{ losses }} &nbsp; Ties: {{ pushes }}</p>
  </div>
</template>

<style scoped>
.table {
  max-width: 560px;
  margin: 0 auto;
  padding: 24px;
  border-radius: 12px;
  background: #1d4d3a;
  color: #f7f3e8;
  font-family: Georgia, serif;
  text-align: center;
}
.table h2 {
  margin: 0 0 8px;
  font-size: 1.8rem;
}
.rules {
  margin: 0 auto 20px;
  max-width: 46ch;
  font-size: 0.95rem;
  line-height: 1.5;
  opacity: 0.9;
}
.seat {
  margin: 16px 0;
}
.seat h3 {
  margin: 0 0 8px;
  font-size: 1rem;
  font-weight: normal;
}
.hand {
  display: flex;
  justify-content: center;
  gap: 10px;
  min-height: 96px;
}
.result {
  margin: 20px 0 12px;
  font-size: 1.3rem;
  font-weight: bold;
}
.result.win {
  color: #8fe3a8;
}
.result.lose {
  color: #ffa199;
}
.result.push {
  color: #e8d48a;
}
.buttons {
  display: flex;
  justify-content: center;
  gap: 12px;
}
.btn {
  padding: 10px 22px;
  border: none;
  border-radius: 6px;
  background: #c9a24a;
  color: #1c1c1c;
  font-family: inherit;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
}
.btn:hover {
  background: #d8b45c;
}
.btn.secondary {
  background: transparent;
  color: #f7f3e8;
  border: 2px solid #f7f3e8;
}
.bet-area {
  margin: 16px 0;
}
.bet-area input {
  width: 90px;
  margin-left: 8px;
  padding: 8px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  text-align: center;
  font-size: 1rem;
}
.error {
  color: #ffa199;
  margin: 8px 0;
}
</style>
