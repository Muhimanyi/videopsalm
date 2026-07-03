<template>
  <div class="projection-viewer">
    <div v-if="content" class="projection-container">
      <div class="projection-header">
        <div class="projection-title">{{ content.title || 'Projection' }}</div>
        <div class="projection-source" v-if="content.filePath">
          {{ content.filePath.split('\\').pop() || content.filePath.split('/').pop() }}
        </div>
      </div>
      <div class="projection-body">
        <div class="projection-text">{{ content.text }}</div>
        <div class="projection-page" v-if="content.page">~ page {{ content.page }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  content: { type: Object, default: null }
})
</script>

<style scoped>
.projection-viewer {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #0d1117;
  color: #e6edf3;
  overflow: hidden;
}
.projection-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.projection-header {
  padding: 32px 48px 24px;
  border-bottom: 1px solid #30363d;
  flex-shrink: 0;
}
.projection-title {
  font-size: 1.4rem;
  font-weight: 600;
  color: #ffd54f;
  text-align: center;
}
.projection-source {
  font-size: 0.8rem;
  color: #484f58;
  text-align: center;
  margin-top: 4px;
}
.projection-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px;
}
.projection-text {
  font-size: 2.8rem;
  font-weight: 700;
  line-height: 1.4;
  text-align: center;
  white-space: pre-wrap;
  word-wrap: break-word;
  max-width: 90vw;
  color: #ffffff;
}
.projection-page {
  font-size: 1rem;
  color: #484f58;
  margin-top: 32px;
  text-align: center;
}
</style>
