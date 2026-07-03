<template>
  <div class="pdf-page" ref="pageEl" @mouseup="captureSelection">
    <canvas ref="canvas"></canvas>
    <div class="text-layer" ref="textLayer" v-html="textHtml"></div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'

const props = defineProps({
  pdfDoc: Object,
  pageNumber: Number,
  scale: { type: Number, default: 1.5 }
})

const emit = defineEmits(['textSelected'])

const pageEl = ref(null)
const canvas = ref(null)
const textLayer = ref(null)
const textHtml = ref('')
const textItems = ref([])

async function renderPage() {
  if (!props.pdfDoc) return

  try {
    const page = await props.pdfDoc.getPage(props.pageNumber)
    const viewport = page.getViewport({ scale: props.scale })

    const canv = canvas.value
    canv.width = viewport.width
    canv.height = viewport.height

    const ctx = canv.getContext('2d', { willReadFrequently: true })
    await page.render({ canvasContext: ctx, viewport }).promise

    const textContent = await page.getTextContent()
    textItems.value = textContent.items

    const s = props.scale
    let html = ''
    for (const item of textContent.items) {
      const x = item.transform[4] * s
      const y = viewport.height - (item.transform[5] + item.height) * s
      const fontSize = Math.round(Math.abs(item.height * s)) || 1

      const safeText = item.str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')

      html += `<span style="
        left:${x}px;top:${y}px;
        font-size:${fontSize}px;
        font-family:sans-serif;
      ">${safeText}</span>`
    }

    textHtml.value = html
  } catch (err) {
    console.error('[PdfPage] Render error:', err)
  }
}

function captureSelection() {
  const sel = window.getSelection()
  if (!sel || sel.isCollapsed || !sel.toString().trim()) {
    emit('textSelected', '', props.pageNumber)
    return
  }

  const text = sel.toString().trim()
  if (text.length > 0) {
    emit('textSelected', text, props.pageNumber)
  }
}

watch([() => props.pdfDoc, () => props.pageNumber, () => props.scale], () => nextTick(renderPage), { immediate: true })
</script>

<style scoped>
.pdf-page {
  position: relative;
  box-shadow: 0 2px 8px rgba(0,0,0,0.3);
  background: white;
}
canvas {
  display: block;
}
.text-layer {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  user-select: text;
  -webkit-user-select: text;
  color: transparent;
}
.text-layer :deep(span) {
  position: absolute;
  white-space: pre;
  pointer-events: auto;
  cursor: text;
  color: transparent;
  user-select: text;
  -webkit-user-select: text;
}
.text-layer :deep(span)::selection {
  background: rgba(65, 131, 255, 0.35);
}
</style>
