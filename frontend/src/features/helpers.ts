import type { WorkerBrief, WorkerRead } from "../api/generated/client";

export function getWorkerShortName(worker: WorkerBrief | WorkerRead | null) {
  if (!worker) {
    return "Немає";
  }

  if (worker === undefined || worker.second_name === undefined) {
    console.error(worker);
    return;
  }

  return `${worker.first_name} ${worker.second_name[0]}.`;
}

export function getWorkerWithLogin(worker: WorkerRead) {
  return `${worker.first_name} ${worker.second_name} (${worker.account?.login || "Без акаунта"})`;
}

// для гарного виводу датачасу
export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("uk-UA", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

// для нормального виводу ціни
export function formatPrice(value: string): string {
  const price = Number(value);
  if (!Number.isFinite(price)) return `${value} ₴`;
  return new Intl.NumberFormat("uk-UA", {
    style: "currency",
    currency: "UAH",
  }).format(price);
}

export function toIsoDateTime(value: string): string | null {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
