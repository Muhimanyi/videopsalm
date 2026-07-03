<template>
  <aside class="sidebar">
    <nav class="sidebar-nav">
      <router-link to="/" class="nav-link" exact-active-class="active">
        Accueil
      </router-link>
      <router-link to="/search" class="nav-link" active-class="active">
        Recherche
      </router-link>
    </nav>
    <div class="sidebar-section">
      <h3>Documents indexés</h3>
      <div v-if="docsStore.loading" class="loading">Chargement...</div>
      <ul v-else class="doc-list">
        <li v-for="doc in docsStore.documents" :key="doc.id" class="doc-item">
          <router-link :to="`/document/${doc.id}`" class="doc-link">
            <span class="doc-title">{{ doc.title }}</span>
            <span class="doc-meta">{{ doc.page_count }} pages</span>
          </router-link>
          <button class="doc-delete" @click="deleteDoc(doc.id)" title="Supprimer">&times;</button>
        </li>
      </ul>
      <p v-if="docsStore.documents.length === 0 && !docsStore.loading" class="empty-text">
        Aucun document indexé
      </p>
    </div>
  </aside>
</template>

<script setup>
import { onMounted } from 'vue'
import { useDocumentsStore } from '@/stores/documents'

const docsStore = useDocumentsStore()

onMounted(() => docsStore.fetchDocuments())

async function deleteDoc(id) {
  await docsStore.deleteDocument(id)
}
</script>

<style scoped>
.sidebar {
  width: 260px;
  background: #16213e;
  color: #ccc;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #0f3460;
}
.sidebar-nav {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  border-bottom: 1px solid #0f3460;
}
.nav-link {
  padding: 8px 12px;
  color: #aaa;
  text-decoration: none;
  border-radius: 4px;
  font-size: 0.9rem;
}
.nav-link:hover, .nav-link.active {
  background: #0f3460;
  color: white;
}
.sidebar-section {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}
.sidebar-section h3 {
  font-size: 0.8rem;
  text-transform: uppercase;
  color: #666;
  margin: 0 0 8px 0;
  letter-spacing: 1px;
}
.doc-list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.doc-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 0;
}
.doc-link {
  flex: 1;
  text-decoration: none;
  color: #ccc;
  padding: 4px 8px;
  border-radius: 3px;
  font-size: 0.85rem;
  display: flex;
  flex-direction: column;
}
.doc-link:hover {
  background: #0f3460;
}
.doc-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.doc-meta {
  font-size: 0.7rem;
  color: #666;
}
.doc-delete {
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  font-size: 1.1rem;
  padding: 2px 6px;
}
.doc-delete:hover {
  color: #e74c3c;
}
.loading, .empty-text {
  padding: 8px;
  color: #666;
  font-size: 0.85rem;
}
</style>
