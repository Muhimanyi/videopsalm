import { defineStore } from 'pinia'
import { ref } from 'vue'

const API = 'http://localhost:3001/api'

function useElectron() {
  return window.electronAPI
}

export const useDocumentsStore = defineStore('documents', () => {
  const documents = ref([])
  const loading = ref(false)

  async function fetchDocuments() {
    loading.value = true
    try {
      const electron = useElectron()
      if (electron) {
        documents.value = await electron.getDocuments()
      } else {
        const res = await fetch(`${API}/documents`)
        documents.value = await res.json()
      }
    } finally {
      loading.value = false
    }
  }

  async function indexPaths(paths) {
    const electron = useElectron()
    if (electron) {
      const result = await electron.indexDocuments(paths)
      await fetchDocuments()
      return result
    }
    const res = await fetch(`${API}/index/files`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paths })
    })
    await fetchDocuments()
    return res.json()
  }

  async function indexDirectory(dirPath) {
    const electron = useElectron()
    if (electron) {
      const result = await electron.indexDirectory(dirPath)
      await fetchDocuments()
      return result
    }
    const res = await fetch(`${API}/index/directory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dirPath })
    })
    await fetchDocuments()
    return res.json()
  }

  async function deleteDocument(id) {
    const electron = useElectron()
    if (electron) {
      await electron.deleteDocument(id)
    } else {
      await fetch(`${API}/documents/${id}`, { method: 'DELETE' })
    }
    await fetchDocuments()
  }

  async function getDocument(id) {
    const electron = useElectron()
    if (electron) {
      return electron.getDocument(id)
    }
    const res = await fetch(`${API}/documents/${id}`)
    return res.json()
  }

  return { documents, loading, fetchDocuments, indexPaths, indexDirectory, deleteDocument, getDocument }
})
