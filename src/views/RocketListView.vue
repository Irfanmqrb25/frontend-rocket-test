<script setup lang="ts">
import { computed, onMounted, shallowRef, useTemplateRef } from "vue";
import { useRoute, useRouter } from "vue-router";
import AddRocketDialog from "@/components/AddRocketDialog.vue";
import CatalogHero from "@/components/CatalogHero.vue";
import RocketCard from "@/components/RocketCard.vue";
import type { RocketDraft } from "@/data/rockets";
import { useRockets } from "@/stores/rockets";

const route = useRoute();
const router = useRouter();
const { rockets, listStatus, listError, loadList, addRocket } = useRockets();
const dialogOpen = shallowRef(false);
const announcement = shallowRef("");
const searchInput = useTemplateRef<HTMLInputElement>("searchInput");

const search = computed({
  get: () => (typeof route.query.q === "string" ? route.query.q : ""),
  set(value: string) {
    void router.replace({
      query: { ...route.query, q: value || undefined },
      hash: route.hash,
    });
  },
});
const filteredRockets = computed(() => {
  const needle = search.value.trim().toLowerCase();
  return rockets.value.filter((rocket) =>
    rocket.name.toLowerCase().includes(needle),
  );
});
const loading = computed(
  () => listStatus.value === "idle" || listStatus.value === "loading",
);
const countLabel = computed(() => {
  const count = filteredRockets.value.length;
  const total = rockets.value.length;
  if (search.value.trim())
    return `${count} of ${total} ${total === 1 ? "rocket" : "rockets"}`;
  return `${count} ${count === 1 ? "rocket" : "rockets"}`;
});

onMounted(() => {
  if (listStatus.value === "idle") void loadList();
});

function saveRocket(draft: RocketDraft) {
  const rocket = addRocket(draft);
  dialogOpen.value = false;
  search.value = "";
  announcement.value = `${rocket.name} added to the catalog.`;
}

function openDialog() {
  announcement.value = "";
  dialogOpen.value = true;
}

function clearSearch() {
  search.value = "";
  searchInput.value?.focus();
}
</script>

<template>
  <CatalogHero />
  <section
    id="catalog"
    class="catalog container"
    aria-labelledby="catalog-heading"
  >
    <div class="catalog-toolbar">
      <div class="catalog-title-group">
        <h2 id="catalog-heading" class="catalog-title">Rocket catalog</h2>
        <span
          v-if="rockets.length || listStatus === 'ready'"
          class="result-count"
          role="status"
          >{{ countLabel }}</span
        >
      </div>
      <div class="catalog-controls">
        <label class="search-field">
          <span class="search-icon" aria-hidden="true" />
          <input
            ref="searchInput"
            v-model="search"
            class="search-input"
            name="q"
            type="search"
            placeholder="Search rockets"
            aria-label="Search rockets by name"
            autocomplete="off"
          />
        </label>
        <button
          class="button button--primary add-button"
          type="button"
          aria-haspopup="dialog"
          @click="openDialog"
        >
          <span class="plus" aria-hidden="true">+</span>
          Add rocket
        </button>
      </div>
    </div>
    <p class="notice" role="status">{{ announcement }}</p>
    <div v-if="listStatus === 'error'" class="catalog-status" role="alert">
      <p class="state-message">
        {{ listError || "The rocket catalog could not be loaded." }}
      </p>
      <button type="button" class="button" @click="loadList()">Retry</button>
    </div>
    <p v-if="loading" class="loading-message" role="status">Loading rockets…</p>
    <ul v-if="filteredRockets.length" class="rocket-grid">
      <li v-for="rocket in filteredRockets" :key="rocket.id">
        <RocketCard :rocket="rocket" :search="search" />
      </li>
    </ul>
    <div
      v-else-if="loading"
      class="rocket-grid loading-grid"
      aria-hidden="true"
    >
      <div v-for="n in 3" :key="n" class="loading-card" />
    </div>
    <div v-else-if="rockets.length && search.trim()" class="empty-state">
      <h3 class="state-title">No matching rockets</h3>
      <p class="state-message">Try a different rocket name.</p>
      <button type="button" class="button" @click="clearSearch">
        Clear search
      </button>
    </div>
    <div v-else-if="listStatus === 'ready'" class="empty-state">
      <h3 class="state-title">No rockets yet</h3>
      <p class="state-message">Add a rocket to start the catalog.</p>
    </div>
  </section>
  <AddRocketDialog
    v-if="dialogOpen"
    @close="dialogOpen = false"
    @save="saveRocket"
  />
</template>

<style scoped>
.catalog {
  padding-block: clamp(35px, 4.4vw, 68px) clamp(48px, 6vw, 90px);
  scroll-margin-top: 16px;
}

.catalog-toolbar,
.catalog-title-group,
.catalog-controls {
  display: flex;
  align-items: center;
}

.catalog-toolbar {
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 16px 28px;
  margin-bottom: clamp(18px, 2vw, 28px);
}

.catalog-title-group {
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px 12px;
}

.catalog-title {
  margin: 0;
  font-family: var(--display);
  font-size: clamp(2rem, 3.1vw, 2.8rem);
  line-height: 1.1;
  font-weight: 600;
  letter-spacing: -0.025em;
}

.result-count,
.loading-message,
.notice {
  color: var(--muted);
  font-size: 0.88rem;
}

.result-count {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.catalog-controls {
  gap: 9px;
}

.search-field {
  display: flex;
  align-items: center;
  gap: 11px;
  width: clamp(185px, 20vw, 260px);
  height: 44px;
  padding-inline: 13px;
  border: 1px solid color-mix(in srgb, var(--muted) 74%, var(--surface));
  border-radius: 8px;
  background: var(--surface);
  cursor: text;
}

.search-field:focus-within {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.search-icon {
  position: relative;
  flex: none;
  width: 13px;
  height: 13px;
  margin-right: 2px;
  border: 1.6px solid var(--muted);
  border-radius: 50%;
}

.search-icon::after {
  position: absolute;
  right: -4px;
  bottom: -2px;
  width: 6px;
  height: 1.6px;
  background: var(--muted);
  content: "";
  transform: rotate(45deg);
}

.search-input {
  width: 100%;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  outline: none;
  color: var(--ink);
  background: transparent;
  font-size: 0.9rem;
}

.search-input::placeholder {
  color: var(--muted);
  opacity: 1;
}
.add-button {
  white-space: nowrap;
  flex-shrink: 0;
}
.plus {
  font-size: 1.18rem;
  line-height: 1;
  font-weight: 450;
}

.rocket-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(16px, 1.75vw, 26px);
  padding: 0;
  margin: 0;
  list-style: none;
}

.notice,
.loading-message {
  margin: 0 0 16px;
}
.notice:empty {
  margin: 0;
}
.notice,
.state-message {
  overflow-wrap: anywhere;
}

.loading-card {
  aspect-ratio: 1.8;
  border-radius: 12px;
  background: var(--tint);
}

.catalog-status,
.empty-state {
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
}

.catalog-status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: clamp(18px, 2.5vw, 28px);
  margin-bottom: 16px;
}

.empty-state {
  padding: clamp(36px, 6vw, 74px) 16px;
  text-align: center;
}

.state-title {
  margin: 0 0 8px;
  font-size: 1.45rem;
  letter-spacing: -0.035em;
}

.state-message {
  margin: 0;
  color: var(--muted);
}
.empty-state .button {
  margin-top: 20px;
}

@media (max-width: 850px) {
  .rocket-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .loading-card:last-child {
    display: none;
  }
}

@media (max-width: 690px) {
  .catalog-controls {
    width: 100%;
  }
  .search-field {
    flex: 1;
    min-width: 0;
  }
  .search-input {
    font-size: 1rem;
  }
}

@media (max-width: 540px) {
  .rocket-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .loading-card:not(:first-child) {
    display: none;
  }
}

@media (max-width: 360px) {
  .search-field {
    gap: 7px;
    padding-inline: 9px;
  }
  .add-button {
    padding-inline: 10px;
  }
}
</style>
