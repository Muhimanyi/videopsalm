<template>
  <div class="pdf-viewer">
    <div class="pdf-toolbar" v-if="numPages > 0">
      <span class="page-info">{{ currentPage }} / {{ numPages }}</span>
      <button class="toolbar-btn" @click="prevPage" :disabled="currentPage <= 1">◀</button>
      <button class="toolbar-btn" @click="nextPage" :disabled="currentPage >= numPages">▶</button>
      <input type="range" class="page-slider" :min="1" :max="numPages" v-model.number="currentPage" />
      <span v-if="selectedText" class="selected-info">{{ selectedText.length }} car. sélectionnés</span>
      <button class="toolbar-btn project-btn" @click="projectSelection" :disabled="!selectedText">
        Projeter
      </button>
    </div>
    <div class="pdf-pages" ref="pagesContainer">
      <div v-if="error" class="error-state">{{ error }}</div>
      <div v-if="!pdfDoc && !error" class="loading-state">Chargement du PDF...</div>
      <PdfPage
        v-for="page in visiblePages"
        :key="page.number"
        :pdf-doc="pdfDoc"
        :page-number="page.number"
        :scale="scale"
        @text-selected="onTextSelected"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef, computed, onMounted, watch } from 'vue'
import PdfPage from './PdfPage.vue'
import * as pdfjsLib from 'pdfjs-dist'

// Worker chargé via Blob pour éviter les soucis de path avec Vite/Electron
import workerCode from 'pdfjs-dist/build/pdf.worker.min.mjs?raw'
const blob = new Blob([workerCode], { type: 'application/javascript' })
pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(blob)

const props = defineProps({ documentId: [String, Number] })
const emit = defineEmits(['project'])

const pdfDoc = shallowRef(null)
const loading = ref(true)
const error = ref('')
const numPages = ref(0)
const currentPage = ref(1)
const scale = ref(1.5)
const selectedText = ref('')
const selectedPage = ref(0)

const visiblePages = computed(() => {
  if (!numPages.value) return []
  const pages = []
  for (let i = 1; i <= numPages.value; i++) pages.push({ number: i })
  return pages
})

function onTextSelected(text, pageNumber) {
  selectedText.value = text
  selectedPage.value = pageNumber || currentPage.value
}

function prevPage() { if (currentPage.value > 1) currentPage.value-- }
function nextPage() { if (currentPage.value < numPages.value) currentPage.value++ }

function projectSelection() {
  if (!selectedText.value) return
  emit('project', {
    text: selectedText.value,
    page: selectedPage.value,
    documentId: props.documentId
  })
}

async function loadPdf() {
  loading.value = true
  error.value = ''
  pdfDoc.value = null
  numPages.value = 0

  try {
    const apiUrl = `http://localhost:3001/api/documents/${props.documentId}/file`
    const pdf = await pdfjsLib.getDocument(apiUrl).promise
    pdfDoc.value = pdf
    numPages.value = pdf.numPages
    currentPage.value = 1
  } catch (err) {
    error.value = `Erreur: ${err.message}`
  } finally {
    loading.value = false
  }
}

watch(() => props.documentId, loadPdf)
onMounted(loadPdf)
</script>

<style scoped>
.pdf-viewer {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #525659;
}
.pdf-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #1a1a2e;
  color: white;
  flex-shrink: 0;
}
.page-info { font-size: 0.85rem; min-width: 80px; }
.toolbar-btn {
  padding: 4px 12px; background: #333; color: white;
  border: 1px solid #555; border-radius: 4px; cursor: pointer; font-size: 0.85rem;
}
.toolbar-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.toolbar-btn:hover:not(:disabled) { background: #555; }
.selected-info { font-size: 0.75rem; color: #ffd54f; }
.project-btn { margin-left: auto; background: #0f3460; border-color: #1a5276; }
.project-btn:hover:not(:disabled) { background: #1a5276; }
.page-slider { width: 150px; accent-color: #0f3460; }
.pdf-pages {
  flex: 1; overflow-y: auto; display: flex; flex-direction: column;
  align-items: center; gap: 8px; padding: 16px;
}
.loading-state, .error-state { padding: 40px; text-align: center; color: #aaa; }
.error-state { color: #e74c3c; }
</style>
