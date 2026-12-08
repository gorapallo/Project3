
<script setup>
import { ref, inject  } from 'vue'
import { newShuffledDeck } from './cards.js'
import PlayingCard from './PlayingCard.vue'

const chips = inject('chips')

const deck = ref([])
const currentCard = ref(null)
const bet = ref(50)
const message = ref('Click Start Game to begin!')
const gameStarted = ref(false)



function startGame() {
  deck.value = newShuffledDeck()
  currentCard.value = deck.value.pop()
  message.value = 'Place your bet and guess HIGHER or LOWER!'
  gameStarted.value = true
}

function makeGuess(guess) {
  const wager = Number(bet.value)

  if (!gameStarted.value) return

  if (!Number.isInteger(wager) || wager <= 0) {
    message.value = 'Please enter a valid bet!'
    return
  }

  if (wager > chips.value) {
    message.value = 'You do not have enough chips!'
    return
  }

  if (deck.value.length === 0) {
    message.value = 'No more cards! Start a new game.'
    gameStarted.value = false
    return
  }

  const nextCard = deck.value.pop()

  const oldRank = currentCard.value.rank
  const newRank = nextCard.rank

  if (newRank === oldRank) {
    message.value = 'Tie! Your bet was returned.'
  } else if (
    (guess === 'higher' && newRank > oldRank) ||
    (guess === 'lower' && newRank < oldRank)
  ) {
    chips.value += wager
    message.value = `Correct! You won ${wager} chips!`
  } else {
    chips.value -= wager
    message.value = `Wrong! You lost ${wager} chips.`
  }

  currentCard.value = nextCard

  if (chips.value <= 0) {
    chips.value = 0
    message.value += ' You are out of chips!'
    gameStarted.value = false
  }
}

</script>

<template>
  <div class="game">
    <h1>Higher or Lower</h1>

    <div class="chip-display">
  <span class="chip-icon">🪙</span>
  <div class="chip-info">
    <span class="chip-label">YOUR BALANCE</span>
    <span class="chip-amount">{{ chips.toLocaleString() }}</span>
  </div>
</div>

    <p>Guess whether the next card will be higher or lower!</p>

    <div v-if="gameStarted" class="card-area">
      <h3>Current Card</h3>
      <PlayingCard :card="currentCard" />
    </div>

    <div v-else>
      <p>Press Start Game to draw a card.</p>
    </div>

    <div class="bet-area">
  <label for="bet">Bet Amount</label>

  <input
    id="bet"
    type="number"
    v-model.number="bet"
    min="1"
    :max="chips"
  />

  <div class="bet-presets">
    <button
      v-for="amount in [25, 50, 100]"
      :key="amount"
      @click="bet = Math.min(amount, chips)"
      :disabled="chips < 1"
      :class="{ selected: bet === Math.min(amount, chips) }"
    >
      {{ amount }}
    </button>

    <button
      @click="bet = chips"
      :disabled="chips < 1"
      :class="{ selected: bet === chips }"
    >
      MAX
    </button>
  </div>
</div>

    <div class="buttons">
      <button
        @click="makeGuess('higher')"
        :disabled="!gameStarted"
      >
        Higher
      </button>

      <button
        @click="makeGuess('lower')"
        :disabled="!gameStarted"
      >
        Lower
      </button>
    </div>

    <button @click="startGame">
      {{ gameStarted ? 'Restart Game' : 'Start Game' }}
    </button>

    <h3>{{ message }}</h3>
  </div>
</template>

<style scoped>
.game {
  text-align: center;
  padding: 25px;
}

.card-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 25px;
}

.bet-area {
  margin: 20px;
}

input {
  width: 90px;
  padding: 8px;
  margin-left: 10px;
}

.buttons {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-bottom: 20px;
}

button {
  padding: 10px 20px;
  cursor: pointer;
}
.chip-display {
    display: inline-flex;
    align-items: center;
    gap: 15px;
    background: rgba(0, 0, 0, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 14px;
    padding: 14px 24px;
    margin: 15px 0;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.chip-icon {
    font-size: 32px;
}

.chip-info {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
}

.chip-label {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1.5px;
    color: rgba(255, 255, 255, 0.7);
}

.chip-amount {
    font-size: 25px;
    font-weight: 800;
    color: white;
}
.bet-area {
    margin: 25px 0;
}

.bet-area label {
    display: block;
    font-weight: 600;
    margin-bottom: 10px;
}

.bet-area input {
    width: 110px;
    padding: 10px;
    border: 1px solid rgba(255, 255, 255, 0.3);
    border-radius: 8px;
    font-family: 'DM Sans', sans-serif;
    font-size: 16px;
    text-align: center;
}

.bet-presets {
    display: flex;
    justify-content: center;
    gap: 10px;
    margin-top: 12px;
}

.bet-presets button {
    min-width: 65px;
    padding: 9px 15px;
    background-color: rgba(0, 0, 0, 0.2);
    color: white;
    border: 1px solid rgba(255, 255, 255, 0.3);
    border-radius: 8px;
    font-size: 14px;
}

.bet-presets button:hover:not(:disabled) {
    background-color: rgba(255, 255, 255, 0.2);
}

.bet-presets button.selected {
    background-color: #f5f5f5;
    color: #285b38;
    border-color: white;
}

.bet-presets button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
}
</style>
