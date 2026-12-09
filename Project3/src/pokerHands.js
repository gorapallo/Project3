// Three Card Poker hand logic. Pure JavaScript, no Vue in here.
// Hand ranks, lowest to highest (3-card poker order):
//   0 High card, 1 Pair, 2 Flush, 3 Straight, 4 Three of a kind, 5 Straight flush

const HAND_NAMES = [
  'High card',
  'Pair',
  'Flush',
  'Straight',
  'Three of a kind',
  'Straight flush',
]

// Takes an array of 3 cards.
// Returns { rank, name, tiebreak } where tiebreak is a list of numbers
// to compare (in order) when two hands have the same rank.
export function evaluateHand(cards) {
  const values = cards.map((c) => c.rank).sort((a, b) => b - a) // high to low
  const flush = cards.every((c) => c.suit === cards[0].suit)

  // Straight: three in a row. A-2-3 also counts (the lowest straight).
  let straight = false
  let straightValues = values
  if (values[0] - 1 === values[1] && values[1] - 1 === values[2]) {
    straight = true
  } else if (values[0] === 14 && values[1] === 3 && values[2] === 2) {
    straight = true
    straightValues = [3, 2, 1] // ace counts low
  }

  const trips = values[0] === values[2]
  const pair = !trips && (values[0] === values[1] || values[1] === values[2])

  let rank
  let tiebreak
  if (straight && flush) {
    rank = 5
    tiebreak = straightValues
  } else if (trips) {
    rank = 4
    tiebreak = [values[0]]
  } else if (straight) {
    rank = 3
    tiebreak = straightValues
  } else if (flush) {
    rank = 2
    tiebreak = values
  } else if (pair) {
    const pairValue = values[1] // the middle card is always part of the pair
    const kicker = values.find((v) => v !== pairValue)
    rank = 1
    tiebreak = [pairValue, kicker]
  } else {
    rank = 0
    tiebreak = values
  }

  return { rank, name: HAND_NAMES[rank], tiebreak }
}

// Returns 1 if hand a wins, -1 if hand b wins, 0 if tied.
// a and b are results from evaluateHand.
export function compareHands(a, b) {
  if (a.rank !== b.rank) return a.rank > b.rank ? 1 : -1
  for (let i = 0; i < a.tiebreak.length; i++) {
    if (a.tiebreak[i] !== b.tiebreak[i]) {
      return a.tiebreak[i] > b.tiebreak[i] ? 1 : -1
    }
  }
  return 0
}

// The dealer needs Queen-high or better to "qualify".
export function dealerQualifies(cards) {
  const highest = Math.max(...cards.map((c) => c.rank))
  return evaluateHand(cards).rank >= 1 || highest >= 12
}
