<template>
  <div class="search-view">
    <h2>Recherche</h2>
    <SearchBar />
    <SearchResults />
  </div>
</template>

<script setup>
import SearchBar from '@/components/search/SearchBar.vue'
import SearchResults from '@/components/search/SearchResults.vue'
</script>

<style scoped>
.search-view {
  max-width: 800px;
  margin: 0 auto;
}
.search-view h2 {
  margin: 0 0 16px;
  color: #1a1a2e;
}
</style>
