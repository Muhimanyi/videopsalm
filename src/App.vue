<template>
  <div id="pdf-inspector">
    <template v-if="!route.meta?.hideLayout">
      <TopBar />
      <div class="app-layout">
        <Sidebar />
        <main class="main-content">
          <router-view />
        </main>
      </div>
    </template>
    <router-view v-else />
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import TopBar from '@/components/layout/TopBar.vue'
import Sidebar from '@/components/layout/Sidebar.vue'

const route = useRoute()
</script>

<style scoped>
#pdf-inspector {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}
.app-layout {
  display: flex;
  flex: 1;
  overflow: hidden;
}
.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #f5f5f5;
}
</style>
