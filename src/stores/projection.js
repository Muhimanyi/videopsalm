import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useProjectionStore = defineStore('projection', () => {
  const activeProjections = ref([])
  const currentContent = ref(null)

  function setContent(content) {
    currentContent.value = content
  }

  async function project(content) {
    if (window.electronAPI) {
      const result = await window.electronAPI.projectText(content)
      activeProjections.value.push(result.id)
      return result.id
    }
  }

  function removeProjection(id) {
    activeProjections.value = activeProjections.value.filter(p => p !== id)
  }

  return { activeProjections, currentContent, setContent, project, removeProjection }
})
