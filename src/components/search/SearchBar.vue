<template>
  <div class="search-bar">
    <input
      v-model="localQuery"
      type="text"
      placeholder="Rechercher dans tous les PDFs..."
      @input="onInput"
      @keydown.enter="onSearch"
      class="search-input"
    />
    <button class="search-btn" @click="onSearch" :disabled="searchStore.searching">
      {{ searchStore.searching ? '...' : 'Rechercher' }}
    </button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useSearchStore } from '@/stores/search'
import { useRouter } from 'vue-router'

const searchStore = useSearchStore()
const router = useRouter()
const localQuery = ref(searchStore.query)
let debounceTimer = null

function onInput() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    if (localQuery.value.trim()) onSearch()
  }, 300)
}

function onSearch() {
  if (!localQuery.value.trim()) return
  searchStore.search(localQuery.value)
  router.push('/search')
}
</script>

<style scoped>
.search-bar {
  display: flex;
  gap: 8px;
  max-width: 600px;
}
.search-input {
  flex: 1;
  padding: 10px 14px;
  border: 2px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s;
}
.search-input:focus {
  border-color: #0f3460;
}
.search-btn {
  padding: 10px 20px;
  background: #0f3460;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
}
.search-btn:hover {
  background: #1a5276;
}
.search-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
</style>
