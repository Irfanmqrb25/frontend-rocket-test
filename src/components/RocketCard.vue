<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { Rocket } from '@/data/rockets'
import RocketImage from './RocketImage.vue'

defineProps<{
  rocket: Rocket
  search: string
}>()
</script>

<template>
  <article class="rocket-card">
    <RouterLink
      class="card-link"
      :to="{
        name: 'rocket-detail',
        params: { id: rocket.id },
        query: search ? { q: search } : {},
      }"
      :aria-label="rocket.name"
    >
      <RocketImage
        class="card-image"
        :src="rocket.imageUrl"
        :alt="rocket.name"
      />
      <div class="card-title-row">
        <h3 class="card-title">{{ rocket.name }}</h3>
        <span class="card-arrow" aria-hidden="true">↗</span>
      </div>
      <p class="card-description">
        {{ rocket.description || 'Description unavailable.' }}
      </p>
    </RouterLink>
  </article>
</template>

<style scoped>
.rocket-card {
  min-width: 0;
}

.card-link {
  display: block;
  color: inherit;
  text-decoration: none;
  border-radius: 5px;
}

.card-image {
  aspect-ratio: 16 / 10;
  border-radius: 5px;
}

.card-title-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-top: 15px;
}

.card-title {
  margin: 0;
  color: var(--ink);
  font-size: clamp(1.18rem, 1.8vw, 1.46rem);
  font-weight: 650;
  line-height: 1.25;
  letter-spacing: -0.045em;
  overflow-wrap: anywhere;
}

.card-arrow {
  flex: none;
  color: var(--ink);
  font-size: 1.12rem;
  line-height: 1;
}

.card-description {
  display: -webkit-box;
  margin: 7px 0 0;
  overflow: hidden;
  color: var(--muted);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  font-size: 0.94rem;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

@media (hover: hover) and (pointer: fine) {
  .card-link:hover .card-title {
    text-decoration: underline;
    text-underline-offset: 0.14em;
    text-decoration-thickness: 1px;
  }
}

@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .card-arrow {
    transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1);
  }

  .card-link:hover .card-arrow {
    transform: translate(2px, -2px);
  }
}
</style>
