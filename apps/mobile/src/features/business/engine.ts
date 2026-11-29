import { days, recipes } from "./catalog.ts";

export type Recipe = keyof typeof recipes;
export type Upgrade = "cooler" | "sign";
export type Customer = {
  id: number;
  patience: number;
  maxPatience: number;
  color: number;
};
export type Shift = {
  elapsed: number;
  paused: boolean;
  queue: Customer[];
  visitors: number;
  passers: number;
  lost: number;
  sold: number;
  pitcher: number;
  mixing: number;
  cost: number;
  revenue: number;
  message:
    | "welcome"
    | "sale"
    | "mix"
    | "ready"
    | "empty"
    | "left"
    | "price"
    | "soldout"
    | "weather";
};
export type DayResult = {
  day: number;
  weather: string;
  event: string;
  visitors: number;
  sold: number;
  made: number;
  revenue: number;
  cost: number;
  profit: number;
  feedback: string;
  recipe: Recipe;
  lost?: number;
  passers?: number;
};
export type BusinessState = {
  day: number;
  cash: number;
  price: number;
  cups: number;
  marketing: number;
  recipe: Recipe;
  reputation: number;
  upgrades: Record<Upgrade, boolean>;
  history: DayResult[];
  lastResult?: DayResult;
  reportSeenDay?: number;
  shift?: Shift;
};
export const DAY_LENGTH = 60;
export const initialBusiness: BusinessState = {
  day: 1,
  cash: 60,
  price: 2.5,
  cups: 24,
  marketing: 5,
  recipe: "classic",
  reputation: 3,
  upgrades: { cooler: false, sign: false },
  history: [],
};
const money = (n: number) => Math.round(n * 100) / 100;
export const forecastFor = (day: number) => days[(day - 1) % days.length];
export const unitCost = (b: BusinessState) =>
  money(
    Math.max(0.48, recipes[b.recipe].cost - (b.upgrades.cooler ? 0.12 : 0)),
  );
export const openingCost = (b: BusinessState) =>
  money(unitCost(b) * b.cups + b.marketing);
export const weatherAt = (b: BusinessState) => {
  const base = forecastFor(b.day);
  const changed = (b.shift?.elapsed ?? 0) >= 30;
  const rainy = b.day % 7 === 5;
  const cloudy = b.day % 7 === 2;
  return {
    ...base,
    rain: rainy && !changed,
    hot: base.factor > 1.2 || (cloudy && changed),
    temperature: rainy
      ? changed
        ? 24
        : 21
      : cloudy
        ? changed
          ? 29
          : 23
        : base.factor > 1.2
          ? 35
          : 28,
    factor: base.factor + (changed && (rainy || cloudy) ? 0.4 : 0),
    icon:
      changed && (rainy || cloudy)
        ? "sunny-outline"
        : rainy
          ? "rainy-outline"
          : cloudy
            ? "cloudy-outline"
            : "sunny-outline",
    label:
      changed && rainy
        ? ["Clearing up", "Despejando"]
        : changed && cloudy
          ? ["Sun is out", "Salió el sol"]
          : base.weather,
  };
};
// A seeded roll makes a saved shift reproducible without using wall-clock time.
const roll = (seed: number) => {
  const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return n - Math.floor(n);
};
export const startShift = (b: BusinessState): BusinessState => {
  const cost = openingCost(b);
  if (b.shift || cost > b.cash) return b;
  return {
    ...b,
    cash: money(b.cash - cost),
    shift: {
      elapsed: 0,
      paused: false,
      queue: [],
      visitors: 0,
      passers: 0,
      lost: 0,
      sold: 0,
      pitcher: Math.min(6, b.cups),
      mixing: 0,
      cost,
      revenue: 0,
      message: "welcome",
    },
  };
};
export const serveCustomer = (b: BusinessState): BusinessState => {
  const s = b.shift;
  if (!s || s.paused || !s.queue.length || s.mixing) return b;
  if (s.pitcher <= 0) return { ...b, shift: { ...s, message: "empty" } };
  const revenue = money(s.revenue + b.price);
  return {
    ...b,
    cash: money(b.cash + b.price),
    shift: {
      ...s,
      revenue,
      sold: s.sold + 1,
      pitcher: s.pitcher - 1,
      queue: s.queue.slice(1),
      message: "sale",
    },
  };
};
export const mixPitcher = (b: BusinessState): BusinessState => {
  const s = b.shift;
  if (!s || s.paused || s.mixing || s.pitcher > 0 || s.sold >= b.cups) return b;
  return {
    ...b,
    shift: { ...s, mixing: b.upgrades.cooler ? 2 : 3, message: "mix" },
  };
};
export const finishShift = (b: BusinessState): BusinessState => {
  const s = b.shift;
  if (!s) return b;
  const forecast = forecastFor(b.day);
  const result: DayResult = {
    day: b.day,
    weather: forecast.weather[0],
    event: forecast.event[0],
    visitors: s.visitors,
    passers: s.passers,
    sold: s.sold,
    made: b.cups,
    lost: s.lost + s.queue.length,
    revenue: s.revenue,
    cost: s.cost,
    profit: money(s.revenue - s.cost),
    feedback: "",
    recipe: b.recipe,
  };
  return {
    ...b,
    day: b.day + 1,
    shift: undefined,
    lastResult: result,
    history: [result, ...b.history].slice(0, 14),
    reputation: Math.max(
      1,
      Math.min(
        5,
        b.reputation + (s.sold >= 12 && s.lost <= 3 ? 1 : s.lost >= 8 ? -1 : 0),
      ),
    ),
  };
};
export const tickShift = (b: BusinessState): BusinessState => {
  const s = b.shift;
  if (!s || s.paused) return b;
  const elapsed = s.elapsed + 1;
  let next: Shift = {
    ...s,
    elapsed,
    queue: s.queue.map((c) => ({ ...c, patience: c.patience - 1 })),
  };
  const leavers = next.queue.filter((c) => c.patience <= 0).length;
  if (leavers)
    next = {
      ...next,
      queue: next.queue.filter((c) => c.patience > 0),
      lost: next.lost + leavers,
      message: "left",
    };
  if (next.mixing) {
    next.mixing--;
    if (!next.mixing)
      next = {
        ...next,
        pitcher: Math.min(6, b.cups - next.sold),
        message: "ready",
      };
  }
  const weather = weatherAt({ ...b, shift: next });
  if (elapsed === 30) next.message = "weather";
  // Foot traffic and purchase intent are separate: a passerby may decline the price.
  if (elapsed % 2 === 0 && elapsed < DAY_LENGTH && next.sold < b.cups) {
    const traffic = Math.min(
      0.97,
      0.4 * weather.factor +
        b.marketing * 0.018 +
        (b.upgrades.sign ? 0.14 : 0) +
        forecastFor(b.day).bonus * 0.016,
    );
    const seed = b.day * 100 + elapsed;
    next.passers++;
    const match =
      (b.recipe === "tart" && weather.hot) ||
      (b.recipe === "sweet" && [4, 6, 0].includes(b.day % 7));
    const budget =
      1.3 +
      roll(seed + 13) * 2.8 +
      (weather.hot ? 0.7 : 0) +
      (match ? 0.4 : 0) +
      b.reputation * 0.1;
    if (roll(seed) < traffic) {
      if (b.price <= budget && next.queue.length < 5) {
        const patience = b.upgrades.cooler ? 18 : weather.hot ? 12 : 16;
        next.visitors++;
        next.queue = [
          ...next.queue,
          {
            id: seed,
            patience,
            maxPatience: patience,
            color: next.visitors % 6,
          },
        ];
      } else {
        next.lost++;
        next.message = b.price > budget ? "price" : "left";
      }
    }
  }
  const updated = { ...b, shift: next };
  return elapsed >= DAY_LENGTH || next.sold >= b.cups
    ? finishShift(updated)
    : updated;
};

export function restoreBusiness(saved: unknown): BusinessState {
  if (!saved || typeof saved !== "object") return { ...initialBusiness };
  const b = saved as BusinessState;
  const bounded = (
    value: unknown,
    min: number,
    max: number,
    fallback: number,
  ) =>
    typeof value === "number" && Number.isFinite(value)
      ? Math.min(max, Math.max(min, value))
      : fallback;
  const restored: BusinessState = {
    ...initialBusiness,
    day: Math.floor(bounded(b.day, 1, 100000, 1)),
    cash: money(bounded(b.cash, 0, 10000000, 60)),
    price: bounded(b.price, 1, 5, 2.5),
    cups: Math.floor(
      bounded(b.cups, 8, b.upgrades?.cooler === true ? 80 : 60, 24),
    ),
    marketing: bounded(b.marketing, 0, 20, 5),
    recipe: Object.hasOwn(recipes, b.recipe) ? b.recipe : "classic",
    reputation: Math.round(bounded(b.reputation, 1, 5, 3)),
    upgrades: {
      cooler: b.upgrades?.cooler === true,
      sign: b.upgrades?.sign === true,
    },
    history: Array.isArray(b.history)
      ? b.history.filter(validResult).slice(0, 14)
      : [],
    lastResult: validResult(b.lastResult) ? b.lastResult : undefined,
    reportSeenDay: b.reportSeenDay,
  };
  const s = b.shift;
  if (
    s &&
    Number.isInteger(s.elapsed) &&
    s.elapsed >= 0 &&
    s.elapsed < DAY_LENGTH &&
    Number.isInteger(s.sold) &&
    s.sold >= 0 &&
    s.sold <= restored.cups &&
    Number.isFinite(s.cost) &&
    s.cost >= 0 &&
    Number.isFinite(s.revenue) &&
    s.revenue >= 0 &&
    Array.isArray(s.queue)
  ) {
    restored.shift = {
      ...s,
      paused: true,
      visitors: Math.floor(bounded(s.visitors, 0, 100, 0)),
      passers: Math.floor(bounded(s.passers, 0, 100, 0)),
      lost: Math.floor(bounded(s.lost, 0, 100, 0)),
      message: [
        "welcome",
        "sale",
        "mix",
        "ready",
        "empty",
        "left",
        "price",
        "soldout",
        "weather",
      ].includes(s.message)
        ? s.message
        : "welcome",
      mixing: Math.floor(bounded(s.mixing, 0, 3, 0)),
      pitcher: Math.floor(
        bounded(s.pitcher, 0, Math.min(6, restored.cups - s.sold), 0),
      ),
      queue: s.queue
        .filter(
          (c) =>
            c &&
            Number.isFinite(c.id) &&
            c.patience > 0 &&
            c.patience <= 18 &&
            c.maxPatience > 0 &&
            c.maxPatience <= 18,
        )
        .slice(0, 5)
        .map((c) => ({ ...c, color: Math.floor(bounded(c.color, 0, 5, 0)) })),
    };
  }
  return restored;
}

function validResult(value: unknown): value is DayResult {
  if (!value || typeof value !== "object") return false;
  const r = value as DayResult;
  return (
    Number.isInteger(r.day) &&
    r.day >= 1 &&
    [r.profit, r.revenue, r.cost, r.sold, r.made, r.visitors].every(
      Number.isFinite,
    ) &&
    r.sold >= 0 &&
    r.sold <= r.made
  );
}
