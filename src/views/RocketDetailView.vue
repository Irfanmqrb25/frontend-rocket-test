<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import RocketImage from '@/components/RocketImage.vue'
import type { Rocket } from '@/data/rockets'
import { useRockets } from '@/stores/rockets'

type DetailState =
  | { status: 'loading' | 'missing' }
  | { status: 'error'; message: string }
  | { status: 'ready'; rocket: Rocket }

const route = useRoute()
const { getRocket } = useRockets()
const state = shallowRef<DetailState>({ status: 'loading' })
const attempt = shallowRef(0)
const backTarget = computed(() => ({
  name: 'rockets',
  query: typeof route.query.q === 'string' ? { q: route.query.q } : {},
  hash: '#catalog',
}))
const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})
const calendar = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
})

function formatFirstFlight(value: string | null) {
  const date = value ? Date.parse(value) : NaN
  return Number.isFinite(date) ? calendar.format(date) : 'Not available'
}

watch([() => route.params.id, attempt], async ([id], _previous, onCleanup) => {
  if (typeof id !== 'string' || !id) {
    state.value = { status: 'missing' }
    return
  }
  const controller = new AbortController()
  onCleanup(() => controller.abort())
  state.value = { status: 'loading' }
  try {
    const rocket = await getRocket(id, controller.signal)
    if (!controller.signal.aborted) {
      state.value = rocket ? { status: 'ready', rocket } : { status: 'missing' }
    }
  } catch (error) {
    if (!controller.signal.aborted) {
      state.value = {
        status: 'error',
        message: error instanceof Error ? error.message : 'There was a problem retrieving its details.',
      }
    }
  }
}, { immediate: true })
</script>

<template>
  <div class="detail container">
    <RouterLink :to="backTarget" class="back-link">
      <span aria-hidden="true">←</span>
      Back to catalog
    </RouterLink>

    <article v-if="state.status === 'ready'" aria-labelledby="rocket-name">
      <h1 id="rocket-name" class="detail-title">{{ state.rocket.name }}</h1>
      <div class="detail-layout">
        <RocketImage
          class="detail-image"
          :src="state.rocket.imageUrl"
          :alt="state.rocket.name"
          loading="eager"
        />
        <div class="detail-body">
          <h2 class="section-title">Overview</h2>
          <p class="detail-description">{{ state.rocket.description || 'Description unavailable.' }}</p>
          <dl class="flight-data">
            <div class="fact">
              <dt>Cost per launch</dt>
              <dd>{{ state.rocket.launchCost === null ? 'Not available' : currency.format(state.rocket.launchCost) }}</dd>
            </div>
            <div class="fact">
              <dt>Country</dt>
              <dd>{{ state.rocket.country || 'Not available' }}</dd>
            </div>
            <div class="fact">
              <dt>First flight</dt>
              <dd>{{ formatFirstFlight(state.rocket.firstFlight) }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </article>
    <div v-else-if="state.status === 'loading'" class="status-panel" role="status">
      Loading rocket details…
    </div>
    <section v-else-if="state.status === 'error'" class="status-panel" role="alert">
      <h1 class="status-title">Could not load this rocket</h1>
      <p class="status-message">{{ state.message }}</p>
      <button type="button" class="button" @click="attempt++">Retry</button>
    </section>
    <section v-else class="status-panel">
      <h1 class="status-title">Rocket not found</h1>
      <p class="status-message">This rocket is unavailable. Return to the catalog to explore other rockets.</p>
    </section>
  </div>
</template>

<style scoped>
.detail {
  padding-block: clamp(24px, 3vw, 42px) clamp(48px, 8vw, 110px);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  color: var(--muted);
  font-size: 0.92rem;
  font-weight: 550;
  text-decoration: none;
}

.detail-title {
  margin: clamp(14px, 3vw, 42px) 0 clamp(25px, 3.5vw, 46px);
  color: var(--ink);
  font-size: clamp(2.65rem, 6.7vw, 6.2rem);
  font-weight: 600;
  line-height: 1.02;
  letter-spacing: -0.065em;
  overflow-wrap: anywhere;
  text-wrap: balance;
}

.detail-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  gap: clamp(24px, 4vw, 66px);
  align-items: start;
}

.detail-image {
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 5px;
}

.detail-body {
  min-width: 0;
  padding-top: 2px;
}

.section-title {
  margin: 0 0 12px;
  color: var(--ink);
  font-size: 1.45rem;
  font-weight: 650;
  letter-spacing: -0.04em;
}

.detail-description {
  margin: 0;
  color: var(--muted);
  font-size: 1.04rem;
  line-height: 1.65;
  overflow-wrap: anywhere;
  white-space: pre-line;
}

.flight-data {
  margin: clamp(22px, 3vw, 36px) 0 0;
  border-top: 1px solid var(--line);
}

.fact {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
  align-items: baseline;
  gap: 14px;
  padding-block: 16px;
  border-bottom: 1px solid var(--line);
}

.fact dt {
  color: var(--muted);
  font-size: 0.91rem;
}

.fact dd {
  margin: 0;
  color: var(--ink);
  text-align: end;
  font-size: 1rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.status-panel {
  margin-top: 24px;
  padding-block: clamp(35px, 7vw, 90px);
  border-block: 1px solid var(--line);
  color: var(--muted);
}

.status-title {
  margin: 0 0 10px;
  color: var(--ink);
  font-size: clamp(1.8rem, 4vw, 3rem);
  letter-spacing: -0.045em;
}

.status-message {
  margin: 0;
  overflow-wrap: anywhere;
}

.status-panel .button {
  margin-top: 20px;
}

@media (hover: hover) and (pointer: fine) {
  .back-link:hover {
    color: var(--ink);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}

@media (max-width: 760px) {
  .detail-layout { grid-template-columns: minmax(0, 1fr); }
  .detail-image { aspect-ratio: 16 / 10; }
}
</style>
