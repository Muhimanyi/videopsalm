<template>
  <div class="projection-window">
    <ProjectionViewer :content="store.currentContent" />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import ProjectionViewer from '@/components/projection/ProjectionViewer.vue'
import { useProjectionStore } from '@/stores/projection'

const store = useProjectionStore()

onMounted(() => {
  if (window.electronAPI) {
    window.electronAPI.onProjectionContent((content) => {
      if (content === null) {
        if (window.close) window.close()
        return
      }
      console.log('[ProjectionView] Received content:', content.text?.substring(0, 50))
      store.setContent(content)
    })
  }
})
</script>

<style scoped>
.projection-window {
  height: 100vh;
  overflow: hidden;
  background: #0d1117;
}
</style>
