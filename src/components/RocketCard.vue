<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";
import type { Rocket } from "@/data/rockets";
import RocketImage from "./RocketImage.vue";

const props = defineProps<{
  rocket: Rocket;
  search: string;
}>();

const firstFlightYear = computed(() => props.rocket.firstFlight?.split("-")[0]);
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
      <RocketImage class="card-image" :src="rocket.imageUrl" alt="" />
      <div class="card-body">
        <h3 class="card-title">{{ rocket.name }}</h3>
        <p class="card-description">
          {{ rocket.description || "Description unavailable." }}
        </p>
        <p v-if="firstFlightYear" class="card-flight">
          First flight
          <time :datetime="firstFlightYear">{{ firstFlightYear }}</time>
        </p>
      </div>
    </RouterLink>
  </article>
</template>

<style scoped>
.rocket-card,
.card-link {
  height: 100%;
  min-width: 0;
}

.card-link {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 12px;
  color: var(--ink);
  background: var(--surface);
  text-decoration: none;
}

.card-image {
  width: 100%;
  aspect-ratio: 1.8;
}

.card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  padding: clamp(17px, 1.6vw, 24px);
}

.card-title {
  max-width: 100%;
  margin: 0;
  font-size: clamp(1.23rem, 1.7vw, 1.52rem);
  font-weight: 680;
  line-height: 1.18;
  letter-spacing: -0.045em;
  overflow-wrap: anywhere;
}

.card-description {
  max-width: 100%;
  display: -webkit-box;
  margin: 8px 0 0;
  overflow: hidden;
  color: var(--muted);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  font-size: 0.91rem;
  line-height: 1.52;
  overflow-wrap: anywhere;
}

.card-flight {
  display: flex;
  align-items: baseline;
  gap: 7px;
  margin: auto 0 0;
  padding-top: 19px;
  color: var(--muted);
  font-size: 0.79rem;
}

.card-flight time {
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  font-weight: 680;
}

@media (hover: hover) and (pointer: fine) {
  .card-link:hover {
    border-color: var(--accent);
  }
  .card-link:hover .card-title {
    color: var(--accent);
  }
}
</style>
