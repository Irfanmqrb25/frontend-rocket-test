import { computed, readonly, shallowRef } from "vue";
import {
  fetchRocket,
  fetchRocketList,
  safeImageUrl,
  type Rocket,
  type RocketDraft,
} from "../data/rockets.ts";

const remoteRockets = shallowRef<Rocket[]>([]);
const localRockets = shallowRef<Rocket[]>([]);
const rockets = computed(() => [...localRockets.value, ...remoteRockets.value]);
const listStatus = shallowRef<"idle" | "loading" | "ready" | "error">("idle");
const listError = shallowRef("");
const details = new Map<string, Rocket>();
let listRequest: Promise<void> | null = null;

function loadList(): Promise<void> {
  if (listRequest) return listRequest;
  if (listStatus.value === "ready") return Promise.resolve();

  listStatus.value = "loading";
  listError.value = "";
  listRequest = fetchRocketList()
    .then((result) => {
      remoteRockets.value = result;
      listStatus.value = "ready";
    })
    .catch((error: unknown) => {
      listError.value =
        error instanceof Error
          ? error.message
          : "Could not load the rocket catalog.";
      listStatus.value = "error";
    })
    .finally(() => {
      listRequest = null;
    });
  return listRequest;
}

function addRocket(draft: RocketDraft): Rocket {
  const id = `local-${crypto.getRandomValues(new Uint32Array(3)).join("-")}`;
  const rocket = { ...draft, id, imageUrl: safeImageUrl(draft.imageUrl) };
  localRockets.value = [rocket, ...localRockets.value];
  return rocket;
}

async function getRocket(
  id: string,
  signal: AbortSignal,
): Promise<Rocket | null> {
  signal.throwIfAborted();
  const cached =
    rockets.value.find((rocket) => rocket.id === id) ?? details.get(id);
  if (cached) return cached;
  const rocket = await fetchRocket(id, signal);
  signal.throwIfAborted();
  if (rocket) details.set(id, rocket);
  return rocket;
}

export function useRockets() {
  return {
    rockets,
    listStatus: readonly(listStatus),
    listError: readonly(listError),
    loadList,
    addRocket,
    getRocket,
  };
}
