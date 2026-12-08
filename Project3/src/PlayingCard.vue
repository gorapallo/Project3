<script setup>
import {rankName, isRed} from './cards.js';


defineProps({
    card: Object,
    faceDown: {
        type: Boolean,
        default: false
    },
})
</script>

<template>
    <div v-if="faceDown || !card" class="card back"></div>
    <div v-else class="card" :class="{red: isRed(card)}">
        <span class = "corner">{{ rankName(card.rank)}}</span>
        <span class = "suit">{{ card.suit}}</span>
    </div>
</template>

<style scoped>
.card{
    position: relative;
    width: 68px;
    height: 96px;
    border-radius: 6px;
    background: white;
    color: black;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
    font-family: Georgia, serif;
}
.card.red{
    color: red;
}

.corner{
    position: absolute;
    top: 6px;
    left: 8px;
    font-size: 1.2rem;
    font-weight: bold;
}

.suit{
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2.2rem;
}

.back{
    background: repeating-linear-gradient(45deg, maroon, maroon 6px, darkred 6px, darkred 12px);
    border: 4px solid white;
}

</style>