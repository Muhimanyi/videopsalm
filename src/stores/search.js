import { defineStore } from 'pinia'
import { ref } from 'vue'

const API = 'http://localhost:3001/api'

function useElectron() {
  return window.electronAPI
}

export const useSearchStore = defineStore('search', () => {
  const query = ref('')
  const results = ref([])
  const searching = ref(false)

  async function search(q) {
    query.value = q
    if (!q || q.trim().length === 0) {
      results.value = []
      return
    }
    searching.value = true
    try {
      const electron = useElectron()
      if (electron) {
        const data = await electron.search(q)
        results.value = data.results || data || []
      } else {
        const res = await fetch(`${API}/search?q=${encodeURIComponent(q)}`)
        const data = await res.json()
        results.value = data.results
      }
    } finally {
      searching.value = false
    }
  }

  async function getContext(query, documentId) {
    const electron = useElectron()
    if (electron) {
      return electron.getContext ? electron.getContext(query, documentId) : null
    }
    const res = await fetch(`${API}/search/context?q=${encodeURIComponent(query)}&documentId=${documentId}`)
    return res.json()
  }

  return { query, results, searching, search, getContext }
})
