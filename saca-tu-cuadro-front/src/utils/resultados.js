import { normalizeReto } from "./data";

const STORAGE_KEY = "stc_resultados";
const MAX_RESULTADOS = 120;

function safeParse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function persist(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* localStorage no disponible */
  }
}

function mergeResultado(previous, incoming) {
  const merged = { ...previous, ...incoming };
  if (incoming.golesRetador === null || incoming.golesRetador === undefined) {
    merged.golesRetador = previous?.golesRetador ?? null;
  }
  if (incoming.golesRetado === null || incoming.golesRetado === undefined) {
    merged.golesRetado = previous?.golesRetado ?? null;
  }
  return merged;
}

function sortByDate(list) {
  return [...list].sort((a, b) => {
    const aDate = new Date(a.fechaPartido || a.guardadoEn || 0).getTime();
    const bDate = new Date(b.fechaPartido || b.guardadoEn || 0).getTime();
    return bDate - aDate;
  });
}

export function leerResultados() {
  try {
    const list = safeParse(localStorage.getItem(STORAGE_KEY), []);
    if (!Array.isArray(list)) return [];
    return sortByDate(
      list
        .map((item) => normalizeReto(item))
        .filter((reto) => reto.finalizado && reto.id !== null)
    );
  } catch {
    return [];
  }
}

export function guardarResultado(reto) {
  if (!reto) return leerResultados();

  const normalized = normalizeReto(reto);
  if (!normalized.finalizado || normalized.id === null) return leerResultados();

  const list = leerResultados();
  const key = String(normalized.id);
  const previous = list.find((item) => String(item.id) === key);
  const merged = {
    ...mergeResultado(previous, normalized),
    guardadoEn: previous?.guardadoEn || new Date().toISOString(),
  };

  const next = sortByDate([
    merged,
    ...list.filter((item) => String(item.id) !== key),
  ]).slice(0, MAX_RESULTADOS);

  persist(next);
  return next;
}

export function guardarResultados(retos = []) {
  const current = leerResultados();
  const map = new Map(current.map((item) => [String(item.id), item]));
  let changed = false;

  retos.forEach((reto) => {
    const normalized = normalizeReto(reto);
    if (!normalized.finalizado || normalized.id === null) return;

    const key = String(normalized.id);
    const previous = map.get(key);
    map.set(key, {
      ...mergeResultado(previous, normalized),
      guardadoEn: previous?.guardadoEn || new Date().toISOString(),
    });
    changed = true;
  });

  if (!changed) return current;

  const next = sortByDate(Array.from(map.values())).slice(0, MAX_RESULTADOS);
  persist(next);
  return next;
}

export function limpiarResultados() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* localStorage no disponible */
  }
  return [];
}
