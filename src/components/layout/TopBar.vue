<template>
  <header class="topbar">
    <div class="topbar-brand">
      <h1>PDF Inspector</h1>
    </div>
    <div class="topbar-actions">
      <button class="btn" @click="selectAndIndexFiles">+ Ajouter PDFs</button>
      <button class="btn" @click="selectAndIndexDirectory">+ Ajouter dossier</button>
    </div>
  </header>
</template>

<script setup>
import { useDocumentsStore } from '@/stores/documents'

const docsStore = useDocumentsStore()

async function selectAndIndexFiles() {
  if (!window.electronAPI) return
  const paths = await window.electronAPI.selectPdfFiles()
  if (paths.length > 0) await docsStore.indexPaths(paths)
}

async function selectAndIndexDirectory() {
  if (!window.electronAPI) return
  const dir = await window.electronAPI.selectDirectory()
  if (dir) await docsStore.indexDirectory(dir)
}
</script>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 20px;
  background: #1a1a2e;
  color: white;
  border-bottom: 2px solid #16213e;
}
.topbar-brand h1 {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 600;
}
.topbar-actions {
  display: flex;
  gap: 8px;
}
.btn {
  padding: 6px 14px;
  background: #0f3460;
  color: white;
  border: 1px solid #1a5276;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
}
.btn:hover {
  background: #1a5276;
}
</style>
