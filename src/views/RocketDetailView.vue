<script setup lang="ts">
import { computed, shallowRef, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import RocketImage from "@/components/RocketImage.vue";
import RocketPhotoSkeleton from "@/components/RocketPhotoSkeleton.vue";
import type { Rocket } from "@/data/rockets";
import { useRockets } from "@/stores/rockets";

type DetailState =
  | { status: "loading" | "missing" }
  | { status: "error"; message: string }
  | { status: "ready"; rocket: Rocket };

const route = useRoute();
const { getRocket } = useRockets();
const state = shallowRef<DetailState>({ status: "loading" });
const attempt = shallowRef(0);
const backTarget = computed(() => ({
  name: "rockets",
  query: typeof route.query.q === "string" ? { q: route.query.q } : {},
  hash: "#catalog",
}));
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const calendar = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

function formatFirstFlight(value: string | null) {
  const date = value ? Date.parse(value) : NaN;
  return Number.isFinite(date) ? calendar.format(date) : "Not available";
}

watch(
  [() => route.params.id, attempt],
  async ([id], _previous, onCleanup) => {
    if (typeof id !== "string" || !id) {
      state.value = { status: "missing" };
      return;
    }
    const controller = new AbortController();
    onCleanup(() => controller.abort());
    state.value = { status: "loading" };
    try {
      const rocket = await getRocket(id, controller.signal);
      if (!controller.signal.aborted) {
        state.value = rocket
          ? { status: "ready", rocket }
          : { status: "missing" };
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        state.value = {
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "There was a problem retrieving its details.",
        };
      }
    }
  },
  { immediate: true },
);
</script>

<template>
  <div class="detail container">
    <RouterLink :to="backTarget" class="back-link">
      <span class="back-chevron" aria-hidden="true" />
      Back to catalog
    </RouterLink>

    <article
      v-if="state.status === 'ready'"
      class="detail-layout"
      aria-labelledby="rocket-name"
    >
      <h1 id="rocket-name" class="detail-title">{{ state.rocket.name }}</h1>
      <RocketImage
        class="detail-image"
        :src="state.rocket.imageUrl"
        :alt="state.rocket.name"
        loading="eager"
        show-skeleton
      />
      <div class="detail-body">
        <p class="detail-description">
          {{ state.rocket.description || "Description unavailable." }}
        </p>
        <h2 class="facts-title">Flight specifications</h2>
        <dl class="flight-data">
          <div class="fact">
            <dt>First flight</dt>
            <dd>{{ formatFirstFlight(state.rocket.firstFlight) }}</dd>
          </div>
          <div class="fact">
            <dt>Country</dt>
            <dd>{{ state.rocket.country || "Not available" }}</dd>
          </div>
          <div class="fact">
            <dt>Cost per launch</dt>
            <dd>
              {{
                state.rocket.launchCost === null
                  ? "Not available"
                  : currency.format(state.rocket.launchCost)
              }}
            </dd>
          </div>
        </dl>
      </div>
    </article>
    <template v-else-if="state.status === 'loading'">
      <p class="loading-announcement" role="status">Loading rocket details…</p>
      <div class="detail-layout detail-skeleton" aria-hidden="true">
        <div class="detail-title">
          <span class="skeleton-line skeleton-name" />
        </div>
        <RocketPhotoSkeleton class="detail-image" />
        <div class="detail-body">
          <div class="skeleton-description">
            <span v-for="line in 3" :key="line" class="skeleton-line" />
          </div>
          <div class="facts-title">
            <span class="skeleton-line skeleton-subtitle" />
          </div>
          <div v-for="row in 3" :key="row" class="fact skeleton-fact">
            <span class="skeleton-line" /><span class="skeleton-line" />
          </div>
        </div>
      </div>
    </template>
    <section
      v-else-if="state.status === 'error'"
      class="status-panel"
      role="alert"
    >
      <h1 class="status-title">Could not load this rocket</h1>
      <p class="status-message">{{ state.message }}</p>
      <button type="button" class="button" @click="attempt++">Retry</button>
    </section>
    <section v-else class="status-panel">
      <h1 class="status-title">Rocket not found</h1>
      <p class="status-message">
        This rocket is unavailable. Return to the catalog to explore other
        rockets.
      </p>
    </section>
  </div>
</template>

<style scoped>
.detail {
  padding-block: clamp(16px, 2.8vw, 36px) clamp(48px, 6vw, 88px);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  margin-bottom: clamp(12px, 2vw, 22px);
  color: var(--accent);
  font-size: 0.9rem;
  font-weight: 620;
  text-decoration: none;
}

.back-chevron {
  width: 8px;
  height: 8px;
  margin-left: 3px;
  border: solid currentColor;
  border-width: 0 0 1.5px 1.5px;
  transform: rotate(45deg);
}

.detail-layout {
  display: grid;
  grid-template-areas: "image title" "image body";
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  grid-template-rows: auto 1fr;
  min-height: clamp(395px, 37vw, 540px);
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 15px;
  background: var(--surface);
  --inset: clamp(26px, 3.3vw, 52px);
}

.detail-image {
  grid-area: image;
}
.detail-title {
  grid-area: title;
  margin: 0;
  padding: var(--inset) var(--inset) 0;
  font: 600 clamp(2.8rem, 5.2vw, 5.1rem)/0.99 var(--display);
  letter-spacing: -0.028em;
  overflow-wrap: anywhere;
}

.detail-body {
  grid-area: body;
  min-width: 0;
  padding: 18px var(--inset) var(--inset);
}

.detail-description {
  margin: 0;
  max-width: 66ch;
  color: var(--muted);
  font-size: 1rem;
  line-height: 1.65;
  overflow-wrap: anywhere;
  white-space: pre-line;
}

.facts-title {
  margin: clamp(24px, 3.25vw, 46px) 0 10px;
  color: var(--ink);
  font-size: 1.06rem;
  font-weight: 680;
  letter-spacing: -0.025em;
}

.flight-data {
  margin: 0;
}

.fact {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr);
  align-items: baseline;
  gap: 12px;
  padding-block: 13px;
  border-top: 1px solid var(--line);
}

.fact dt {
  color: var(--muted);
  font-size: 0.9rem;
}

.fact dd {
  margin: 0;
  color: var(--ink);
  text-align: end;
  font-size: 0.97rem;
  font-weight: 620;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.loading-announcement {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.skeleton-line {
  display: block;
  height: 0.78rem;
  border-radius: 4px;
  background: var(--line);
}

.skeleton-name {
  width: 72%;
  height: 0.7em;
  margin-block: 0.145em;
}
.skeleton-description {
  display: grid;
  gap: 0.85rem;
  padding-block: 0.45rem;
}
.skeleton-description :last-child {
  width: 66%;
}
.skeleton-subtitle {
  width: 9rem;
  height: 1rem;
}
.skeleton-fact {
  align-items: center;
  min-height: 3.15rem;
}
.skeleton-fact > :first-child {
  width: 58%;
}
.skeleton-fact > :last-child {
  justify-self: end;
  width: 65%;
}

.status-panel {
  padding: clamp(24px, 5vw, 64px);
  border: 1px solid var(--line);
  border-radius: 12px;
  color: var(--muted);
  background: var(--surface);
}

.status-title {
  margin: 0 0 10px;
  color: var(--ink);
  font: 600 clamp(2rem, 4vw, 3rem)/1.05 var(--display);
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
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}

@media (max-width: 760px) {
  .detail-layout {
    grid-template-areas: "title" "image" "body";
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto;
    min-height: 0;
    --inset: clamp(17px, 4vw, 28px);
  }

  .detail-title {
    padding-block: var(--inset);
    font-size: clamp(2.55rem, 8.3vw, 4rem);
  }

  .detail-image {
    aspect-ratio: 1.65;
  }
  .detail-body {
    padding-block: var(--inset);
  }
}
</style>
