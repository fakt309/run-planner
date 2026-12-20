"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useScheduleStore, type RunSchedule, type RunTarget } from "@/store/use-schedule-store"
import { toast } from "@/components/ui/toast"
import { pluralize } from '@/utils/strings'

const optionsRunCondition = [
  { label: 'мин', value: 'duration' },
  { label: 'км', value: 'distance' },
];

export default function Schedule() {
  const today = Temporal.Now.plainDateISO();
  const monday = today.subtract({ days: today.dayOfWeek - 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => monday.add({ days: i }));

  const savedRuns = useScheduleStore((state) => state.runs);
  const saveSchedule = useScheduleStore((state) => state.saveSchedule);

  const [runs, setRuns] = useState<RunSchedule[][]>(savedRuns);
  const [prevSavedRuns, setPrevSavedRuns] = useState(savedRuns);

  if (savedRuns !== prevSavedRuns) {
    setPrevSavedRuns(savedRuns);
    setRuns(savedRuns);
  }

  const updateRun = (
    dayIndex: number,
    runId: string,
    patch: Partial<Omit<RunSchedule, "id">>
  ) => {
    setRuns((prevRuns) =>
      prevRuns.map((dayRuns, idx) => {
        if (idx !== dayIndex) return dayRuns;
        return dayRuns.map((run) =>
          run.id === runId ? { ...run, ...patch } : run
        );
      })
    );
  };

  const deleteRun = (dayIndex: number, runId: string) => {
    setRuns((prevRuns) =>
      prevRuns.map((dayRuns, idx) => {
        if (idx !== dayIndex) return dayRuns;
        return dayRuns.filter((run) => run.id !== runId);
      })
    );
  };

  const addRun = (dayIndex: number) => {
    const newRun: RunSchedule = {
      id: crypto.randomUUID(),
      time: Temporal.PlainTime.from('09:00'),
      target: { type: 'distance', value: 5 },
    };

    setRuns((prevRuns) =>
      prevRuns.map((dayRuns, idx) =>
        idx === dayIndex ? [...dayRuns, newRun] : dayRuns
      )
    );
  };

  const targetToRaw = (target: RunTarget): number | "" => {
    if (target.type === 'distance') {
      return target.value || "";
    } else if (target.type === 'duration') {
      const totalMinutes = Math.round(target.value.total({ unit: 'minutes' }));
      return totalMinutes || "";
    }
    return "";
  };

  const rawToTarget = (type: RunTarget['type'], rawValue: string): RunTarget => {
    const numericValue = rawValue === "" ? 0 : Math.max(0, Number(rawValue));

    if (type === 'distance') {
      return { type: 'distance', value: numericValue };
    } else if (type === 'duration') {
      let mins = Math.floor(numericValue);
      if (mins < 1) mins = 1;
      return {
        type: 'duration',
        value: Temporal.Duration.from({ minutes: mins }),
      };
    }

    return {
      type: 'duration',
      value: Temporal.Duration.from({ minutes: numericValue }),
    };
  };

  const getStepInputTarget = (type: RunTarget['type']): string => {
    return type === 'distance' ? "0.1" : "1";
  };

  return (
    <div className="flex flex-col gap-5">
      {weekDays.map((date, dayIndex) => {
        const isToday = date.equals(today);
        const runsOfDay = runs[dayIndex] ?? [];

        return (
          <div key={date.toString()} className="flex flex-col gap-2">
            <div className="flex flex-row items-center gap-2">
              <div className="text-md">
                {date.toLocaleString('ru-RU', { weekday: 'long' })}
              </div>
              {isToday && (
                <div className="size-2 shrink-0 rounded-full bg-emerald-500"></div>
              )}
            </div>

            {runsOfDay.length > 0 ? (
              <div className="flex flex-col gap-3 py-2">
                {runsOfDay.map((run) => {
                  const timeValue = run.time.toString({ smallestUnit: "minute" });
                  const inputValue = targetToRaw(run.target);

                  return (
                    <div key={run.id} className="flex flex-row gap-0">
                      <div className="flex flex-col gap-1 w-5/6 shrink-0">
                        <Input
                          type="time"
                          value={timeValue}
                          onChange={(e) => {
                            if (!e.target.value) return;
                            updateRun(dayIndex, run.id, {
                              time: Temporal.PlainTime.from(e.target.value),
                            });
                          }}
                        />
                        <div className="flex flex-row gap-1">
                          <Input
                            type="number"
                            min={1}
                            step={getStepInputTarget(run.target.type)}
                            value={inputValue}
                            onChange={(e) => {
                              const updatedTarget = rawToTarget(run.target.type, e.target.value);
                              updateRun(dayIndex, run.id, { target: updatedTarget });
                            }}
                          />
                          <Select
                            items={optionsRunCondition}
                            value={run.target.type}
                            onValueChange={(newType) => {
                              if (newType !== 'duration' && newType !== 'distance') return;
                              const currentTargetValue = targetToRaw(run.target);
                              const updatedTarget = rawToTarget(newType, String(currentTargetValue || 0));
                              updateRun(dayIndex, run.id, { target: updatedTarget });
                            }}
                          >
                            <SelectTrigger className="w-45">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {optionsRunCondition.map((item) => (
                                  <SelectItem key={item.value} value={item.value}>
                                    {item.label}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="flex flex-row items-center justify-center w-7.5 ml-auto shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteRun(dayIndex, run.id)}
                          aria-label="Удалить пробежку"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-sm p-2">Отдых</div>
            )}

            <Button
              size="sm"
              className="self-start"
              variant="outline"
              onClick={() => addRun(dayIndex)}
            >
              + Добавить
            </Button>

            <hr />
          </div>
        );
      })}

      <Button
        size="sm"
        className="self-start"
        onClick={() => {
          const runsCount = runs.reduce((acc, dayRuns) => acc + dayRuns.length, 0);
          try {
            saveSchedule(runs);
            toast.add({
              title: "Данные успешно сохранены",
              type: "success",
              description: `${runsCount} ${pluralize(runsCount, ['тренировка', 'тренировки', 'тренировок'])} в неделю`,
            });
          } catch {
            toast.add({
              title: "Ошибка сохранения",
              type: "error",
              description: "Не удалось записать данные",
            });
          }

        }}
      >
        Сохранить
      </Button>
    </div>
  );
}
