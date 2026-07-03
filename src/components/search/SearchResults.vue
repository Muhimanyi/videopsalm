<template>
  <div class="search-results">
    <p v-if="searchStore.searching" class="status">Recherche en cours...</p>
    <p v-else-if="!searchStore.query" class="status">Tapez votre recherche</p>
    <p v-else-if="searchStore.results.length === 0" class="status">Aucun résultat</p>

    <div v-else class="results-list">
      <div v-for="result in searchStore.results" :key="result.id" class="result-card">
        <router-link :to="`/document/${result.id}`" class="result-title">
          {{ result.title }}
        </router-link>
        <div class="result-meta">
          {{ result.page_count }} pages &middot; {{ formatSize(result.file_size) }}
        </div>
        <div class="result-snippet" v-html="result.snippet"></div>
        <div class="result-actions">
          <button class="action-btn" @click="projectItem(result)">
            Projeter
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useSearchStore } from '@/stores/search'
import { useProjectionStore } from '@/stores/projection'

const searchStore = useSearchStore()
const projectionStore = useProjectionStore()

function formatSize(bytes) {
  if (!bytes) return '0 o'
  const sizes = ['o', 'Ko', 'Mo', 'Go']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`
}

async function projectItem(result) {
  await projectionStore.project({
    title: result.title,
    snippet: result.snippet,
    filePath: result.file_path
  })
}
</script>

<style scoped>
.search-results {
  margin-top: 20px;
}
.status {
  color: #888;
  text-align: center;
  padding: 40px;
}
.results-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.result-card {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 16px;
  transition: box-shadow 0.2s;
}
.result-card:hover {
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.result-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #0f3460;
  text-decoration: none;
}
.result-title:hover {
  text-decoration: underline;
}
.result-meta {
  font-size: 0.8rem;
  color: #888;
  margin-top: 4px;
}
.result-snippet {
  margin-top: 8px;
  font-size: 0.9rem;
  line-height: 1.5;
  color: #444;
}
.result-snippet :deep(mark) {
  background: #ffd54f;
  padding: 1px 3px;
  border-radius: 2px;
}
.result-actions {
  margin-top: 10px;
}
.action-btn {
  padding: 4px 12px;
  background: transparent;
  border: 1px solid #0f3460;
  color: #0f3460;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
}
.action-btn:hover {
  background: #0f3460;
  color: white;
}
</style>
