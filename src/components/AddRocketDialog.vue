<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from "vue";
import { safeImageUrl, type RocketDraft } from "@/data/rockets";

const emit = defineEmits<{
  close: [];
  save: [draft: RocketDraft];
}>();

const dialog = useTemplateRef<HTMLDialogElement>("dialog");

onMounted(() => dialog.value?.showModal());
onBeforeUnmount(() => dialog.value?.close());

function validateImage(event: Event) {
  const input = event.currentTarget as HTMLInputElement;
  input.setCustomValidity(
    input.value && !safeImageUrl(input.value)
      ? "Use an HTTPS image URL without a username or password."
      : "",
  );
}

function save(event: SubmitEvent) {
  const fields = new FormData(event.currentTarget as HTMLFormElement);
  const read = (key: keyof RocketDraft) => String(fields.get(key) ?? "").trim();
  const launchCost = read("launchCost");

  emit("save", {
    name: read("name"),
    description: read("description") || null,
    imageUrl: safeImageUrl(read("imageUrl")),
    country: read("country") || null,
    firstFlight: read("firstFlight") || null,
    launchCost: launchCost ? Number(launchCost) : null,
  });
}
</script>

<template>
  <dialog
    ref="dialog"
    class="rocket-dialog"
    aria-labelledby="add-rocket-title"
    aria-describedby="add-rocket-help"
    @cancel.prevent="emit('close')"
  >
    <header class="dialog-header">
      <h2 id="add-rocket-title" class="dialog-title">Add a rocket</h2>
      <p id="add-rocket-help" class="dialog-help">
        Only the name is required. Your rocket stays in this tab until you
        reload.
      </p>
    </header>

    <form class="rocket-form" @submit.prevent="save">
      <label class="form-field full-width">
        Rocket name
        <input
          class="form-control"
          name="name"
          type="text"
          required
          pattern=".*\S.*"
          title="Enter a name with at least one visible character."
          autofocus
        />
      </label>
      <label class="form-field full-width">
        Description
        <textarea
          class="form-control form-textarea"
          name="description"
          rows="2"
        />
      </label>
      <label class="form-field">
        Country
        <input class="form-control" name="country" type="text" />
      </label>
      <label class="form-field">
        First flight
        <input class="form-control" name="firstFlight" type="date" />
      </label>
      <label class="form-field">
        Cost per launch (USD)
        <input
          class="form-control"
          name="launchCost"
          type="number"
          min="0"
          step="any"
          inputmode="decimal"
        />
      </label>
      <label class="form-field">
        Image URL
        <input
          class="form-control"
          name="imageUrl"
          type="url"
          placeholder="https://"
          autocapitalize="none"
          spellcheck="false"
          @input="validateImage"
        />
      </label>
      <footer class="dialog-actions full-width">
        <button class="button" type="button" @click="emit('close')">
          Cancel
        </button>
        <button class="button button--primary" type="submit">Add rocket</button>
      </footer>
    </form>
  </dialog>
</template>

<style scoped>
.rocket-dialog {
  width: min(36rem, calc(100% - 1.5rem));
  max-width: none;
  max-height: calc(100dvh - 1.5rem);
  margin: auto;
  padding: 0;
  overflow: auto;
  overscroll-behavior: contain;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface);
  color: var(--ink);
  --dialog-inset: clamp(18px, 4vw, 32px);
}

.rocket-dialog::backdrop {
  background: rgb(13 25 48 / 55%);
}

.dialog-header {
  padding: var(--dialog-inset);
  border-bottom: 1px solid var(--line);
  background: var(--paper);
}

.dialog-title {
  margin: 0;
  font: 600 clamp(2rem, 5vw, 2.65rem)/1.05 var(--display);
  letter-spacing: -0.025em;
}

.dialog-help {
  margin: 0.6rem 0 0;
  max-width: 45ch;
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.5;
}

.rocket-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  padding: var(--dialog-inset);
}

.full-width {
  grid-column: 1 / -1;
}

.form-field {
  display: grid;
  min-width: 0;
  align-content: start;
  gap: 6px;
  font-size: 0.87rem;
  font-weight: 620;
}

.form-control {
  width: 100%;
  min-width: 0;
  min-height: 44px;
  padding: 0.58rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--muted) 74%, var(--surface));
  border-radius: 7px;
  background: var(--surface);
  color: var(--ink);
  font-size: 1rem;
  font-weight: 400;
  line-height: 1.35;
}

.form-control::placeholder {
  color: var(--muted);
}
.form-textarea {
  resize: vertical;
}

.dialog-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 18px;
  margin-top: 4px;
  border-top: 1px solid var(--line);
}

@media (max-width: 28rem) {
  .rocket-form {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }
}
</style>
