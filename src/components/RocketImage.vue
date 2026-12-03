<script setup lang="ts">
import { shallowRef, watch } from 'vue'

const props = withDefaults(defineProps<{
  src: string | null
  alt: string
  loading?: 'lazy' | 'eager'
}>(), { loading: 'lazy' })

const failed = shallowRef(false)
watch(() => props.src, () => { failed.value = false })
</script>

<template>
  <div class="rocket-image">
    <img
      v-if="src && !failed"
      :key="src"
      class="photo"
      :src="src"
      :alt="alt"
      :loading="loading"
      decoding="async"
      @error="failed = true"
    >
    <div
      v-else
      class="missing-image"
    >
      <span class="image-mark" aria-hidden="true" />
      <span>Image unavailable</span>
    </div>
  </div>
</template>

<style scoped>
.rocket-image {
  overflow: hidden;
  position: relative;
  isolation: isolate;
  background: #303735;
}

.photo,
.missing-image {
  width: 100%;
  height: 100%;
}

.photo {
  display: block;
  object-fit: cover;
}

.missing-image {
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 12px;
  color: #d1d4c9;
  background: #303735;
  font: 500 0.73rem/1.4 ui-monospace, SFMono-Regular, Consolas, monospace;
}

.image-mark {
  display: block;
  width: 30px;
  height: 24px;
  border: 1px solid currentColor;
  border-radius: 3px;
  background:
    radial-gradient(circle at 72% 27%, currentColor 0 1.5px, transparent 2px),
    linear-gradient(135deg, transparent 52%, currentColor 53% 56%, transparent 57%) left / 58% 80% no-repeat,
    linear-gradient(45deg, transparent 43%, currentColor 44% 47%, transparent 48%) right bottom / 58% 50% no-repeat;
}
</style>
