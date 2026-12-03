export interface Rocket {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  country: string | null;
  firstFlight: string | null;
  launchCost: number | null;
}

export type RocketDraft = Omit<Rocket, "id">;

const endpoint = "https://lldev.thespacedevs.com/2.2.0/config/launcher/";
const invalidData =
  "Launch Library returned an unexpected response. Try again.";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string | null {
  return typeof value === "string" ? value.trim() || null : null;
}

export function safeImageUrl(value: unknown): string | null {
  const source = text(value);
  if (!source) return null;
  try {
    const url = new URL(source);
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function flightDate(value: unknown): string | null {
  const day = text(value);
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const date = new Date(day);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(day)
    ? day
    : null;
}

function launchCost(value: unknown): number | null {
  if (
    typeof value !== "number" &&
    !(typeof value === "string" && /^\d+(?:\.\d+)?$/.test(value.trim()))
  ) {
    return null;
  }
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

function normalizeRocket(raw: unknown): Rocket | null {
  if (!isRecord(raw)) return null;
  const id = typeof raw.id === "number" ? String(raw.id) : text(raw.id);
  if (!id || !/^[1-9]\d*$/.test(id)) return null;
  return {
    id,
    name: text(raw.full_name) ?? text(raw.name) ?? `Rocket ${id}`,
    description: text(raw.description),
    imageUrl: safeImageUrl(raw.image_url),
    country: isRecord(raw.manufacturer)
      ? text(raw.manufacturer.country_code)
      : null,
    firstFlight: flightDate(raw.maiden_flight),
    launchCost: launchCost(raw.launch_cost),
  };
}

async function request(url: string, signal?: AbortSignal): Promise<Response> {
  try {
    return await fetch(url, {
      headers: { Accept: "application/json" },
      signal,
    });
  } catch {
    signal?.throwIfAborted();
    throw new Error(
      "Could not reach Launch Library. Check your connection and try again.",
    );
  }
}

async function readJson(
  response: Response,
  signal?: AbortSignal,
): Promise<unknown> {
  signal?.throwIfAborted();
  if (response.status === 429) {
    throw new Error(
      "Launch Library has reached its request limit. Try again later.",
    );
  }
  if (!response.ok)
    throw new Error(
      `Launch Library returned an error (${response.status}). Try again.`,
    );
  try {
    return await response.json();
  } catch {
    signal?.throwIfAborted();
    throw new Error(invalidData);
  }
}

export async function fetchRocketList(): Promise<Rocket[]> {
  const response = await request(
    `${endpoint}?manufacturer__name=SpaceX&mode=detailed&limit=20`,
  );
  const data = await readJson(response);
  if (!isRecord(data) || !Array.isArray(data.results))
    throw new Error(invalidData);
  const rockets = new Map<string, Rocket>();
  for (const raw of data.results) {
    const rocket = normalizeRocket(raw);
    if (rocket && !rockets.has(rocket.id)) rockets.set(rocket.id, rocket);
  }
  return [...rockets.values()];
}

export async function fetchRocket(
  id: string,
  signal: AbortSignal,
): Promise<Rocket | null> {
  if (!/^[1-9]\d*$/.test(id)) return null;
  const response = await request(`${endpoint}${id}/`, signal);
  if (response.status === 404) return null;
  const rocket = normalizeRocket(await readJson(response, signal));
  if (rocket?.id !== id) throw new Error(invalidData);
  return rocket;
}
