import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type RunTarget =
  | { type: 'duration'; value: Temporal.Duration }
  | { type: 'distance'; value: number };

export interface RunSchedule {
  id: string;
  time: Temporal.PlainTime;
  target: RunTarget;
}

interface ScheduleState {
  runs: RunSchedule[][];
  saveSchedule: (newRuns: RunSchedule[][]) => void;
  resetSchedule: () => void;
}

function createDefaultSchedule(): RunSchedule[][] {
  const makeRun = (id: string, timeStr: string, minutes: number): RunSchedule => ({
    id,
    time: Temporal.PlainTime.from(timeStr),
    target: {
      type: 'duration',
      value: Temporal.Duration.from({ minutes }),
    },
  });

  return [
    [makeRun('default-11', '09:00', 30), makeRun('default-12', '20:00', 30)],
    [makeRun('default-2', '20:00', 30)],
    [makeRun('default-3', '20:00', 30)],
    [],
    [makeRun('default-5', '20:00', 30)],
    [makeRun('default-61', '09:00', 60), makeRun('default-62', '16:00', 60)],
    [makeRun('default-71', '09:00', 60), makeRun('default-72', '19:00', 90)],
  ];
}

const temporalStorage = createJSONStorage<ScheduleState>(() => localStorage, {
  replacer(key, value) {
    const rawValue = (this as Record<string, unknown>)[key];
    if (rawValue instanceof Temporal.PlainTime) {
      return { __type: 'PlainTime', value: rawValue.toString() };
    }
    if (rawValue instanceof Temporal.Duration) {
      return { __type: 'Duration', value: rawValue.toString() };
    }
    return value;
  },
  reviver: (_key, value) => {
    if (value && typeof value === 'object' && '__type' in value) {
      const typed = value as { __type: string; value: string };
      if (typed.__type === 'PlainTime') {
        return Temporal.PlainTime.from(typed.value);
      }
      if (typed.__type === 'Duration') {
        return Temporal.Duration.from(typed.value);
      }
    }
    return value;
  },
});

export const useScheduleStore = create<ScheduleState>()(
  persist(
    (set) => ({
      runs: createDefaultSchedule(),
      saveSchedule: (newRuns) => set({ runs: newRuns }),
      resetSchedule: () => set({ runs: createDefaultSchedule() }),
    }),
    {
      name: 'running-schedule-storage',
      storage: temporalStorage,
    }
  )
);
