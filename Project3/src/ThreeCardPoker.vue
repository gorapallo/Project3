<script setup>
import { ref, computed, inject } from 'vue'
import { newShuffledDeck } from './cards.js'
import { evaluateHand, compareHands, dealerQualifies } from './pokerHands.js'
import PlayingCard from './PlayingCard.vue'

// shared chip total
const chips = inject('chips')
const ante = ref(10) // what the input box is set to
const roundAnte = ref(0) // the ante locked in for the current round
const error = ref('')

const playerHand = ref([])
const dealerHand = ref([])


const phase = ref('ready')

// result is one of: 'win', 'lose', 'push', 'fold', 'no-qualify'
const result = ref('')


const netUnits = ref(0)


const playerEval = computed(() =>
  playerHand.value.length ? evaluateHand(playerHand.value) : null
)
const dealerEval = computed(() =>
  dealerHand.value.length ? evaluateHand(dealerHand.value) : null
)

function deal() {
  const wager = Number(ante.value)
  if (!Number.isInteger(wager) || wager <= 0) {
    error.value = 'Please enter a valid ante!'
    return
  }
  // Need enough chips to cover the ante AND the Play bet
  if (wager * 2 > chips.value) {
    error.value = 'You need chips for both the ante and the Play bet!'
    return
  }
  error.value = ''
  roundAnte.value = wager

  const deck = newShuffledDeck()
  playerHand.value = [deck.pop(), deck.pop(), deck.pop()]
  dealerHand.value = [deck.pop(), deck.pop(), deck.pop()]
  result.value = ''
  netUnits.value = 0
  phase.value = 'decide'
}

// Player folds: loses the ante
function fold() {
  result.value = 'fold'
  netUnits.value = -1
  chips.value += netUnits.value * roundAnte.value
  phase.value = 'over'
}


function play() {
  if (!dealerQualifies(dealerHand.value)) {
    // Ante pays 1:1, Play bet is returned
    result.value = 'no-qualify'
    netUnits.value = 1
  } else {
    const outcome = compareHands(playerEval.value, dealerEval.value)
    if (outcome === 1) {
      result.value = 'win'
      netUnits.value = 2 // ante and play both pay 1:1
    } else if (outcome === -1) {
      result.value = 'lose'
      netUnits.value = -2 // lose ante and play
    } else {
      result.value = 'push'
      netUnits.value = 0
    }
  }
  chips.value += netUnits.value * roundAnte.value // pay out (or take) chips
  phase.value = 'over'
}

const resultMessages = {
  win: 'You win! Your hand beats the dealer.',
  lose: 'Dealer wins.',
  push: 'Tie. Your bets are returned.',
  fold: 'You folded and lose your ante.',
  'no-qualify': "Dealer doesn't qualify (needs Queen-high or better). Ante pays, Play is returned.",
}


function resultClass() {
  if (result.value === 'win' || result.value === 'no-qualify') return 'win'
  if (result.value === 'push') return 'push'
  return 'lose'
}
</script>

<template>
  <div class="table">
    <h2>Three Card Poker</h2>
    <p class="rules">
      You and the dealer each get three cards. Look at your hand, then <b>Play</b> (match your ante)
      or <b>Fold</b> (lose your ante). The dealer needs Queen-high or better to qualify. If the dealer
      doesn't qualify, your ante pays 1:1 and your Play bet is returned. Otherwise the better hand
      wins both bets. From best to worst: straight flush, three of a kind, straight, flush, pair,
      high card.
    </p>

    <div class="seat">
      <h3>Dealer</h3>
      <div class="hand">
        <template v-if="!dealerHand.length">
          <PlayingCard v-for="n in 3" :key="n" :faceDown="true" />
        </template>
        <template v-if="dealerHand.length">
          <PlayingCard
            v-for="(card, i) in dealerHand"
            :key="i"
            :card="card"
            :faceDown="phase === 'decide'"
          />
        </template>
      </div>
      <div class="handname" v-if="phase === 'over' && result !== 'fold'">
        {{ dealerEval.name }}
      </div>
    </div>

    <div class="seat">
      <h3>You</h3>
      <div class="hand">
        <template v-if="!playerHand.length">
          <PlayingCard v-for="n in 3" :key="n" :faceDown="true" />
        </template>
        <PlayingCard v-for="(card, i) in playerHand" :key="i" :card="card" />
      </div>
      <div class="handname" v-if="playerEval">{{ playerEval.name }}</div>
    </div>

    <div v-if="phase === 'over'" class="result" :class="resultClass()">
      {{ resultMessages[result] }}
      <div v-if="netUnits !== 0">
        {{ netUnits > 0 ? '+' : '-' }}{{ Math.abs(netUnits) * roundAnte }} chips
      </div>
    </div>

    <div v-if="phase !== 'decide' && chips >= 2" class="bet-area">
      <label for="ante">Ante</label>
      <input id="ante" type="number" v-model.number="ante" min="1" :max="Math.floor(chips / 2)" />
    </div>
    <button v-if="phase !== 'decide' && chips < 2" class="btn secondary" @click="chips = 1000">
      Out of chips: reset to 1000
    </button>
    <div v-if="error" class="error">{{ error }}</div>

    <div class="buttons">
      <button v-if="phase !== 'decide'" class="btn" @click="deal" :disabled="chips < 2">
        {{ phase === 'ready' ? 'Deal' : 'Deal again' }}
      </button>
      <template v-if="phase === 'decide'">
        <button class="btn" @click="play">Play</button>
        <button class="btn secondary" @click="fold">Fold</button>
      </template>
    </div>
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
.handname {
  margin-top: 8px;
  font-style: italic;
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