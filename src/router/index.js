import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import SearchView from '@/views/SearchView.vue'
import DocumentView from '@/views/DocumentView.vue'
import ProjectionView from '@/views/ProjectionView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/search', name: 'search', component: SearchView },
  { path: '/document/:id', name: 'document', component: DocumentView, props: true },
  { path: '/projection/:id', name: 'projection', component: ProjectionView, props: true, meta: { hideLayout: true } }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
