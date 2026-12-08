
<script setup>
import { ref, inject, computed } from 'vue'
import { newShuffledDeck } from './cards.js'
import PlayingCard from './PlayingCard.vue'

const chips = inject('chips')

const deck = ref([])
const hands = ref([])
const activeHand = ref(0)
const dealerHand = ref([])
const bet = ref(50)

const gameStarted = ref(false)
const gameOver = ref(false)

const insuranceAvailable = ref(false)
const insuranceBet = ref(0)
const insuranceChoiceMade = ref(false)

const message = ref('Place your bet and click Deal!')

const currentHand = computed(() => hands.value[activeHand.value])

function cardValue(card) {
  if (card.rank === 14) return 11
  if (card.rank >= 11) return 10
  return card.rank
}

function calculateScore(hand) {
  let score = 0
  let aces = 0

  hand.forEach(card => {
    score += cardValue(card)

    if (card.rank === 14) {
      aces++
    }
  })

  while (score > 21 && aces > 0) {
    score -= 10
    aces--
  }

  return score
}

function isBlackjack(hand) {
  return hand.length === 2 && calculateScore(hand) === 21
}

function sameValue(hand) {
  return hand.length === 2 &&
    cardValue(hand[0]) === cardValue(hand[1])
}

function dealerScore() {
  return calculateScore(dealerHand.value)
}

function canDouble(hand) {
  return hand.cards.length === 2 &&
    !hand.finished &&
    chips.value >= hand.bet
}

function canSplit() {
  return gameStarted.value &&
    hands.value.length === 1 &&
    sameValue(hands.value[0].cards) &&
    chips.value >= hands.value[0].bet
}

function deal() {
  const wager = Number(bet.value)

  if (
    !Number.isInteger(wager) ||
    wager <= 0 ||
    wager > chips.value
  ) {
    message.value = 'Please enter a valid bet!'
    return
  }

  deck.value = newShuffledDeck()
  dealerHand.value = []
  hands.value = []
  activeHand.value = 0

  insuranceBet.value = 0
  insuranceAvailable.value = false
  insuranceChoiceMade.value = false

  chips.value -= wager

  hands.value.push({
    cards: [deck.value.pop(), deck.value.pop()],
    bet: wager,
    finished: false,
    result: ''
  })

  dealerHand.value.push(deck.value.pop())
  dealerHand.value.push(deck.value.pop())

  gameStarted.value = true
  gameOver.value = false

  // Insurance is offered if dealer shows an Ace.
  if (dealerHand.value[0].rank === 14) {
    insuranceAvailable.value = true
    message.value = 'Dealer shows an Ace. Would you like Insurance?'
    return
  }

  startPlayerTurn()
}

function startPlayerTurn() {
  insuranceAvailable.value = false
  insuranceChoiceMade.value = true

  // Handle natural Blackjack.
  if (isBlackjack(hands.value[0].cards)) {
    finishInitialBlackjack()
    return
  }

  message.value = 'Your turn! Hit, Stand, Double Down or Split.'
}

function takeInsurance() {
  if (!insuranceAvailable.value) return

  const maxInsurance = Math.floor(hands.value[0].bet / 2)
  const amount = Math.min(maxInsurance, chips.value)

  if (amount <= 0) {
    message.value = 'Not enough chips for insurance.'
    skipInsurance()
    return
  }

  insuranceBet.value = amount
  chips.value -= amount

  insuranceChoiceMade.value = true
  insuranceAvailable.value = false

  message.value = `Insurance placed: ${amount} chips.`

  checkDealerBlackjack()
}

function skipInsurance() {
  insuranceAvailable.value = false
  insuranceChoiceMade.value = true

  checkDealerBlackjack()
}

function checkDealerBlackjack() {
  if (isBlackjack(dealerHand.value)) {
    resolveDealerBlackjack()
    return
  }

  if (isBlackjack(hands.value[0].cards)) {
    finishInitialBlackjack()
    return
  }

  message.value = 'Dealer does not have Blackjack. Your turn!'
}

function resolveDealerBlackjack() {
  if (insuranceBet.value > 0) {
    chips.value += insuranceBet.value * 3
  }

  hands.value.forEach(hand => {
    if (isBlackjack(hand.cards)) {
      chips.value += hand.bet
      hand.result = 'Push! Both have Blackjack.'
    } else {
      hand.result = 'Dealer Blackjack. You lose.'
    }

    hand.finished = true
  })

  if (insuranceBet.value > 0) {
    message.value = 'Dealer has Blackjack! Your insurance paid 2:1.'
  } else {
    message.value = 'Dealer has Blackjack!'
  }

  endGame()
}

function finishInitialBlackjack() {
  // Dealer has Blackjack too: push.
  if (isBlackjack(dealerHand.value)) {
    chips.value += hands.value[0].bet
    hands.value[0].result = 'Push! Both have Blackjack.'
    message.value = 'Both have Blackjack. It is a push.'
  } else {
    // 2:1 profit plus original bet returned.
    chips.value += hands.value[0].bet * 3
    hands.value[0].result = 'Blackjack! You win 2:1!'
    message.value = 'Blackjack! You win 2:1!'
  }

  hands.value[0].finished = true
  endGame()
}

function hit() {
  if (!gameStarted.value || gameOver.value) return

  const hand = currentHand.value

  if (!hand || hand.finished) return

  hand.cards.push(deck.value.pop())

  if (calculateScore(hand.cards) > 21) {
    hand.finished = true
    hand.result = 'Bust! You lose this hand.'
    moveToNextHand()
  }
}

function stand() {
  if (!gameStarted.value || gameOver.value) return

  currentHand.value.finished = true
  currentHand.value.result = 'Standing.'
  moveToNextHand()
}

function doubleDown() {
  if (!gameStarted.value || gameOver.value) return

  const hand = currentHand.value

  if (!canDouble(hand)) return

  chips.value -= hand.bet
  hand.bet *= 2

  hand.cards.push(deck.value.pop())

  if (calculateScore(hand.cards) > 21) {
    hand.result = 'Bust! You lose this hand.'
  } else {
    hand.result = 'Doubled down.'
  }

  hand.finished = true
  moveToNextHand()
}

function split() {
  if (!canSplit()) return

  const original = hands.value[0]

  chips.value -= original.bet

  const firstCard = original.cards[0]
  const secondCard = original.cards[1]

  hands.value = [
    {
      cards: [firstCard, deck.value.pop()],
      bet: original.bet,
      finished: false,
      result: ''
    },
    {
      cards: [secondCard, deck.value.pop()],
      bet: original.bet,
      finished: false,
      result: ''
    }
  ]

  activeHand.value = 0
  message.value = 'Pair split! Play your first hand.'
}

function moveToNextHand() {
  const nextIndex = hands.value.findIndex(
    (hand, index) => index > activeHand.value && !hand.finished
  )

  if (nextIndex !== -1) {
    activeHand.value = nextIndex
    message.value = `Now playing hand ${nextIndex + 1}.`
    return
  }

  playDealer()
}

function playDealer() {
  // Reveal dealer cards and draw until 17.
  while (dealerScore() < 17) {
    dealerHand.value.push(deck.value.pop())
  }

  const dealer = dealerScore()

  hands.value.forEach(hand => {
    const player = calculateScore(hand.cards)

    if (hand.finished && hand.result.startsWith('Bust')) {
      return
    }

    if (dealer > 21 || player > dealer) {
      chips.value += hand.bet * 2
      hand.result = 'You win!'
    } else if (player === dealer) {
      chips.value += hand.bet
      hand.result = 'Push! Bet returned.'
    } else {
      hand.result = 'Dealer wins.'
    }

    hand.finished = true
  })

  message.value = 'Round complete!'
  endGame()
}

function endGame() {
  gameStarted.value = false
  gameOver.value = true
  insuranceAvailable.value = false
}

</script>

<template>
  <div class="game">
    <h1>Blackjack</h1>

    <div class="chip-display">
      🪙 Your Chips: {{ chips.toLocaleString() }}
    </div>

    <div class="table">
      <div class="hand-area">
        <h2>Dealer</h2>

        <h3>
          Total: {{ gameOver ? dealerScore() : '?' }}
        </h3>

        <div class="cards">
          <PlayingCard
            v-for="(card, index) in dealerHand"
            :key="'dealer-' + index"
            :card="card"
            :faceDown="!gameOver && index === 1"
          />
        </div>
      </div>

      <div class="divider"></div>

      <div
        v-for="(hand, index) in hands"
        :key="index"
        class="hand-area"
        :class="{ active: activeHand === index && gameStarted }"
      >
        <h2>
          Your Hand {{ hands.length > 1 ? index + 1 : '' }}
        </h2>

        <h3>Total: {{ calculateScore(hand.cards) }}</h3>

        <p>Bet: {{ hand.bet }} chips</p>

        <div class="cards">
          <PlayingCard
            v-for="(card, cardIndex) in hand.cards"
            :key="index + '-' + cardIndex"
            :card="card"
          />
        </div>

        <p v-if="hand.result" class="result">
          {{ hand.result }}
        </p>
      </div>
    </div>

    <div class="bet-area">
      <label for="bet">Bet Amount:</label>

      <input
        id="bet"
        type="number"
        v-model.number="bet"
        min="1"
        :max="chips"
        :disabled="gameStarted"
      />

      <div class="bet-presets">
        <button
          v-for="amount in [25, 50, 100]"
          :key="amount"
          @click="bet = Math.min(amount, chips)"
          :disabled="gameStarted || chips < 1"
        >
          {{ amount }}
        </button>

        <button
          @click="bet = chips"
          :disabled="gameStarted || chips < 1"
        >
          MAX
        </button>
      </div>
    </div>

    
<div v-if="insuranceAvailable" class="insurance-overlay">
  <div class="insurance-card">
    <p class="insurance-label"></p>
    <h2>Dealer Shows an Ace!</h2>

    <div class="insurance-amount">
      <span>Insurance Cost</span>
      <strong>
        🪙 {{ Math.min(Math.floor(hands[0].bet / 2), chips) }}
      </strong>
    </div>

    <div class="insurance-buttons">
      <button class="insurance-yes" @click="takeInsurance">
        <span>Buy Insurance</span>
      </button>

      <button class="insurance-no" @click="skipInsurance">
        No Thanks
      </button>
    </div>
  </div>
</div>


    <div class="buttons">
      <button
        @click="hit"
        :disabled="!gameStarted || !currentHand || currentHand.finished"
      >
        Hit
      </button>

      <button
        @click="stand"
        :disabled="!gameStarted || !currentHand || currentHand.finished"
      >
        Stand
      </button>

      <button
        @click="doubleDown"
        :disabled="!gameStarted || !currentHand || !canDouble(currentHand)"
      >
        Double Down
      </button>

      <button
        @click="split"
        :disabled="!canSplit()"
      >
        Split
      </button>

      <button
        @click="deal"
        :disabled="gameStarted || chips <= 0"
      >
        Deal
      </button>
    </div>

    <h3 class="message">{{ message }}</h3>
  </div>
</template>

<style scoped>
.game {
  text-align: center;
  padding: 25px;
}

.chip-display {
  display: inline-block;
  background: rgba(0, 0, 0, 0.2);
  padding: 12px 22px;
  border-radius: 12px;
  margin: 10px;
  font-weight: 700;
}

.table {
  background: rgba(0, 0, 0, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  padding: 25px;
  max-width: 850px;
  margin: 20px auto;
}

.hand-area {
  margin: 25px 0;
  padding: 15px;
  border: 2px solid transparent;
  border-radius: 12px;
}

.hand-area.active {
  border-color: #f5d76e;
  background: rgba(255, 255, 255, 0.08);
}

.cards {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 15px;
}

.divider {
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  margin: 20px 0;
}

.bet-area {
  margin: 25px 0;
}

.bet-area input {
  width: 100px;
  padding: 10px;
  border-radius: 8px;
  text-align: center;
}

.bet-presets,
.buttons,
.insurance-area {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 15px;
}


.insurance-overlay {
  position: relative;
  display: flex;
  justify-content: center;
  padding: 20px;
  margin: 25px auto;
}

.insurance-card {
  width: 100%;
  max-width: 430px;
  padding: 30px;
  border-radius: 20px;
  background: linear-gradient(145deg, #174b32, #103522);
  border: 2px solid #d6b75e;
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.3);
  text-align: center;
  animation: insurancePop 0.25s ease-out;
}

.insurance-icon {
  font-size: 42px;
  margin-bottom: 8px;
}

.insurance-label {
  color: #e4c66e;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 3px;
  margin-bottom: 8px;
}

.insurance-card h2 {
  color: #ffe69a;
  margin: 8px 0 12px;
  font-size: 25px;
}

.insurance-description {
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.6;
  font-size: 14px;
}

.insurance-amount {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(0, 0, 0, 0.2);
  padding: 15px;
  margin: 22px 0;
  border-radius: 12px;
  color: white;
}

.insurance-amount strong {
  color: #ffe69a;
  font-size: 19px;
}

.insurance-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.insurance-buttons button {
  width: 100%;
  padding: 13px;
  border-radius: 10px;
  cursor: pointer;
}

.insurance-yes {
  background: linear-gradient(135deg, #f4d77e, #d6ae45);
  color: #263c25;
  border: none;
  font-weight: 800;
}

.insurance-yes:hover {
  background: #ffe69a;
}

.insurance-yes small {
  display: block;
  font-size: 11px;
  margin-top: 3px;
}

.insurance-no {
  background: rgba(255, 255, 255, 0.08);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.25);
}

.insurance-no:hover {
  background: rgba(255, 255, 255, 0.16);
}

.insurance-note {
  color: rgba(255, 255, 255, 0.55);
  font-size: 11px;
  margin-top: 16px;
}

@keyframes insurancePop {
  from {
    opacity: 0;
    transform: scale(0.94);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

</style>
