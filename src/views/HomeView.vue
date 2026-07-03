<template>
  <div class="home">
    <div class="hero">
      <h2>PDF Inspector</h2>
      <p class="subtitle">Moteur de recherche & projection pour vos documents PDF</p>
      <SearchBar />
    </div>
    <div class="stats">
      <div class="stat-card">
        <span class="stat-number">{{ docsStore.documents.length }}</span>
        <span class="stat-label">Documents indexés</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import SearchBar from '@/components/search/SearchBar.vue'
import { useDocumentsStore } from '@/stores/documents'
import { onMounted } from 'vue'

const docsStore = useDocumentsStore()
onMounted(() => docsStore.fetchDocuments())
</script>

<style scoped>
.home {
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  padding-top: 60px;
}
.hero {
  text-align: center;
}
.hero h2 {
  font-size: 2rem;
  color: #1a1a2e;
  margin: 0;
}
.subtitle {
  color: #666;
  margin: 8px 0 24px;
  font-size: 1.1rem;
}
.stats {
  display: flex;
  gap: 20px;
}
.stat-card {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 24px 32px;
  text-align: center;
  min-width: 160px;
}
.stat-number {
  display: block;
  font-size: 2rem;
  font-weight: 700;
  color: #0f3460;
}
.stat-label {
  font-size: 0.85rem;
  color: #888;
}
</style>
