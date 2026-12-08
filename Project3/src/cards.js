//universal card deck for each game

const suits = ['Hearts', 'Diamonds', 'Clubs', 'Spades']

export function createDeck() {
  const deck = []
  for (const suit of suits){
    for (let rank=2; rank<=14; rank++){
      deck.push({rank, suit})
    }
  }
  return deck
}

//shuffle deck

export function shuffle(deck){
    const copy = [...deck]
    for (let i=copy.length-1; i>0; i--){
        const j = Math.floor(Math.random() * (i+1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy
}

export function newShuffledDeck(){
    return shuffle(createDeck())
}

//11 is Jack, 12 is Queen, 13 is King, 14 is Ace
export function rankName(rank){
    const names = {
        11: 'Jack',
        12: 'Queen',
        13: 'King',
        14: 'Ace'
    }
    return names[rank] || String(rank)
}

//returns true if card is red, false if black
export function isRed(card){
    return card.suit === 'Hearts' || card.suit === 'Diamonds'
}