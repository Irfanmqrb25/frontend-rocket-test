<script setup lang="ts">
import { shallowRef, watch } from "vue";
import RocketPhotoSkeleton from "./RocketPhotoSkeleton.vue";

const props = withDefaults(
  defineProps<{
    src: string | null;
    alt: string;
    loading?: "lazy" | "eager";
    showSkeleton?: boolean;
  }>(),
  { loading: "lazy" },
);

const status = shallowRef<"loading" | "loaded" | "failed">("loading");
watch(
  () => props.src,
  () => {
    status.value = "loading";
  },
);
</script>

<template>
  <div class="rocket-image">
    <img
      v-if="src && status !== 'failed'"
      :key="src"
      class="photo"
      :src="src"
      :alt="alt"
      :loading="loading"
      decoding="async"
      @load="status = 'loaded'"
      @error="status = 'failed'"
    />
    <div v-else class="missing-image">
      <span class="orbit-mark" aria-hidden="true" />
      <span>Image unavailable</span>
    </div>
    <RocketPhotoSkeleton
      v-if="showSkeleton && src && status === 'loading'"
      class="pending-photo"
    />
  </div>
</template>

<style scoped>
.rocket-image {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  background: var(--tint);
}

.photo,
.pending-photo,
.missing-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.photo {
  object-fit: cover;
}

.missing-image {
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 14px;
  color: var(--muted);
  font-size: 0.82rem;
  font-weight: 550;
}

.orbit-mark {
  position: relative;
  width: 42px;
  height: 42px;
  border: 1px solid currentColor;
  border-radius: 50%;
  color: var(--accent);
}

.orbit-mark::before {
  content: "";
  position: absolute;
  inset: 9px -10px;
  transform: rotate(-34deg);
  border: 1px solid currentColor;
  border-radius: 50%;
}

.orbit-mark::after {
  content: "";
  position: absolute;
  inset: 2px -4px auto auto;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
</style>
