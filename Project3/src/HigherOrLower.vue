
<script setup>
import { ref } from 'vue'
import { newShuffledDeck } from './cards.js'
import PlayingCard from './PlayingCard.vue'

// Chip balance for this game for now
const chips = ref(1000)

// Game state
const deck = ref([])
const currentCard = ref(null)
const bet = ref(50)
const message = ref('Click Start Game to begin!')
const gameStarted = ref(false)

// Start or restart the game
function startGame() {
  deck.value = newShuffledDeck()
  currentCard.value = deck.value.pop()
  message.value = 'Place your bet and guess Higher or Lower!'
  gameStarted.value = true
}

// Make a guess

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

    <h2>🪙 Chips: {{ chips }}</h2>

    <p>Guess whether the next card will be higher or lower!</p>

    <div v-if="gameStarted" class="card-area">
      <h3>Current Card</h3>
      <PlayingCard :card="currentCard" />
    </div>

    <div v-else>
      <p>Press Start Game to draw a card.</p>
    </div>

    <div class="bet-area">
      <label for="bet">Bet Amount:</label>

      <input
        id="bet"
        type="number"
        v-model.number="bet"
        min="1"
        :max="chips"
      />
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
</style>
