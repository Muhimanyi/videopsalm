<template>
  <div class="document-view">
    <div class="doc-sidebar">
      <h2>{{ doc?.title || 'Document' }}</h2>
      <div class="doc-meta" v-if="doc">
        <span>{{ doc.page_count }} pages</span>
        <span>{{ formatSize(doc.file_size) }}</span>
      </div>
      <div class="search-in-doc">
        <input
          v-model="searchQuery"
          placeholder="Chercher dans ce document..."
          @keydown.enter="searchInDoc"
        />
      </div>
      <div v-if="contextData?.matches" class="matches-list">
        <div
          v-for="(match, i) in contextData.matches"
          :key="i"
          class="match-item"
        >
          <span class="match-page">~ page {{ match.approxPage }}</span>
          <p class="match-context">{{ match.context }}</p>
        </div>
      </div>

      <div v-if="projectionId" class="preview-section">
        <h3 class="preview-title">
          <span>Prévisualisation</span>
          <button class="preview-close" @click="closeProjection">&times;</button>
        </h3>
        <div class="preview-meta">
          {{ projectionPage ? `~ page ${projectionPage}` : '' }}
        </div>
        <textarea
          class="preview-editor"
          v-model="projectionText"
          @input="onPreviewEdit"
          rows="8"
        ></textarea>
      </div>
    </div>
    <div class="doc-viewer">
      <PdfViewer
        :document-id="id"
        @project="handleProject"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import PdfViewer from '@/components/pdf/PdfViewer.vue'
import { useDocumentsStore } from '@/stores/documents'
import { useSearchStore } from '@/stores/search'
import { useProjectionStore } from '@/stores/projection'

const props = defineProps({ id: String })
const route = useRoute()
const docsStore = useDocumentsStore()
const searchStore = useSearchStore()
const projectionStore = useProjectionStore()

const doc = ref(null)
const searchQuery = ref('')
const contextData = ref(null)
const projectionId = ref(null)
const projectionText = ref('')
const projectionPage = ref(0)

const documentId = computed(() => props.id || route.params.id)

async function loadDoc() {
  doc.value = await docsStore.getDocument(documentId.value)
}

function formatSize(bytes) {
  if (!bytes) return '0 o'
  const sizes = ['o', 'Ko', 'Mo', 'Go']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`
}

async function searchInDoc() {
  if (!searchQuery.value.trim()) return
  contextData.value = await searchStore.getContext(searchQuery.value, documentId.value)
}

async function handleProject(selection) {
  const electron = window.electronAPI
  if (electron) {
    const result = await electron.projectText({
      title: doc.value?.title || 'Projection',
      text: selection.text,
      page: selection.page,
      filePath: doc.value?.file_path
    })
    projectionId.value = result.id
    projectionText.value = selection.text
    projectionPage.value = selection.page || 0
  } else {
    console.log('Projection:', selection)
  }
}

function onPreviewEdit() {
  if (!projectionId.value) return
  const electron = window.electronAPI
  if (electron) {
    electron.updateProjection(projectionId.value, {
      title: doc.value?.title || 'Projection',
      text: projectionText.value,
      page: projectionPage.value,
      filePath: doc.value?.file_path
    })
  }
}

async function closeProjection() {
  const electron = window.electronAPI
  if (electron && projectionId.value) {
    await electron.updateProjection?.(projectionId.value, null)
    projectionId.value = null
    projectionText.value = ''
    projectionPage.value = 0
  }
}

onMounted(loadDoc)
</script>

<style scoped>
.document-view {
  display: flex;
  height: 100%;
  gap: 0;
}
.doc-sidebar {
  width: 300px;
  flex-shrink: 0;
  padding: 16px;
  background: white;
  border-right: 1px solid #e0e0e0;
  overflow-y: auto;
}
.doc-sidebar h2 {
  margin: 0 0 8px;
  font-size: 1.1rem;
  color: #1a1a2e;
  word-break: break-word;
}
.doc-meta {
  display: flex;
  gap: 12px;
  font-size: 0.8rem;
  color: #888;
  margin-bottom: 16px;
}
.search-in-doc input {
  width: 100%;
  padding: 8px;
  border: 2px solid #ddd;
  border-radius: 4px;
  font-size: 0.85rem;
  box-sizing: border-box;
}
.matches-list {
  margin-top: 12px;
}
.match-item {
  padding: 8px;
  border-left: 3px solid #ffd54f;
  background: #fffde7;
  margin-bottom: 8px;
  border-radius: 0 4px 4px 0;
}
.match-page {
  font-size: 0.7rem;
  color: #888;
}
.match-context {
  margin: 4px 0 0;
  font-size: 0.8rem;
  line-height: 1.4;
  color: #444;
}
.doc-viewer {
  flex: 1;
  overflow: hidden;
}
.preview-section {
  margin-top: 16px;
  border-top: 2px solid #e0e0e0;
  padding-top: 12px;
}
.preview-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.8rem;
  text-transform: uppercase;
  color: #666;
  letter-spacing: 1px;
  margin: 0 0 4px;
}
.preview-close {
  background: none;
  border: none;
  color: #999;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0 4px;
  line-height: 1;
}
.preview-close:hover {
  color: #e74c3c;
}
.preview-meta {
  font-size: 0.7rem;
  color: #aaa;
  margin-bottom: 8px;
}
.preview-editor {
  width: 100%;
  padding: 10px;
  border: 2px solid #ddd;
  border-radius: 4px;
  font-size: 0.85rem;
  font-family: inherit;
  resize: vertical;
  box-sizing: border-box;
  line-height: 1.5;
  background: #fafafa;
}
.preview-editor:focus {
  border-color: #0f3460;
  outline: none;
  background: #fff;
}
</style>
