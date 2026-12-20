"use client"

import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useSyncExternalStore  } from "react"
import Calendar from "@/components/calendar";
import DayCard from "@/components/day-card";
import { RunDayCard } from "@/components/day-card"
import { useScheduleStore, RunSchedule } from "@/store/use-schedule-store"
import { useLocationStore } from "@/store/use-location-store"
import { getWeather } from "@/services/weather"
import { toClientWeatherData, ClientWeatherData, ForecastHour } from '@/services/weather';
import { getRunRecommendation, Recommendation } from '@/utils/recommendation'

const forecast_hours: ForecastHour[] = [
  '00:00',
  '03:00',
  '06:00',
  '09:00',
  '12:00',
  '15:00',
  '18:00',
  '21:00',
];

function getClosestForecastHour(time: Temporal.PlainTime): ForecastHour {
  const totalMinutes = time.hour * 60 + time.minute;
  const closestIndex = Math.round(totalMinutes / 180) % 8;
  return forecast_hours[closestIndex];
}

function getRunWeatherRecommendation(
  weather: ClientWeatherData | null,
  date: Temporal.PlainDate,
  time: Temporal.PlainTime
): Recommendation | null {
  if (!weather) return null;

  const daily = weather.forecast.find((day) => day.date.equals(date));
  if (!daily) return null;

  const slotKey = getClosestForecastHour(time);
  const hourly = daily.hourly[slotKey];
  if (!hourly) return null;

  return getRunRecommendation(hourly, daily);
}

export function generateRunCards(
  weeklySchedule: RunSchedule[][],
  weather: ClientWeatherData | null,
  timeZone: string = Temporal.Now.timeZoneId()
): Record<string, RunDayCard[]> {
  const result: Record<string, RunDayCard[]> = {};

  const today = Temporal.Now.plainDateISO(timeZone);

  const nextMonth = today.add({ months: 1 });
  const endOfNextMonth = nextMonth.with({ day: nextMonth.daysInMonth });
  const endDate = endOfNextMonth.add({ days: 7 - endOfNextMonth.dayOfWeek });

  let currentDate = today;

  while (Temporal.PlainDate.compare(currentDate, endDate) <= 0) {
    const dayIndex = currentDate.dayOfWeek - 1;
    const dayRuns = weeklySchedule[dayIndex] ?? [];

    const dateKey = currentDate.toString();

    result[dateKey] = dayRuns.map((run) => {
      const recommendation = getRunWeatherRecommendation(weather, currentDate, run.time);

      return {
        id: crypto.randomUUID(),
        start: currentDate.toZonedDateTime({
          timeZone,
          plainTime: run.time,
        }),
        target: run.target,
        ...(recommendation && {
          condition: recommendation.condition,
          recommendation: recommendation.recommendation,
        }),
      };
    });

    currentDate = currentDate.add({ days: 1 });
  }

  return result;
}

const emptySubscribe = () => () => {};

export default function Workspace() {
  const mounted = useSyncExternalStore(
      emptySubscribe,
      () => true,
      () => false
    );

  const location = useLocationStore((state) => state.location);
  const runs = useScheduleStore((state) => state.runs);

  useEffect(() => {
    useLocationStore.persist.rehydrate();
  }, []);

  const { data: weatherData = null } = useQuery({
    queryKey: ['weather', location],
    queryFn: () => getWeather(location),
    enabled: mounted && Boolean(location.trim()),
    select: (weather) => (weather != null ? toClientWeatherData(weather) : null),
    staleTime: 1000 * 60 * 10,
  });

  const firstDayOfCurrentMonth = Temporal.Now.plainDateISO().with({ day: 1 });

  const cards = useMemo<Record<string, RunDayCard[]>>(() => {
    if (!mounted) return generateRunCards([], null);
    return generateRunCards(runs, weatherData);
  }, [runs, weatherData, mounted]);

  if (!mounted) return null;

  return (
    <Calendar
      rows={5}
      startDate={firstDayOfCurrentMonth}
      items={cards}
    >
      {({ date, items }) => {
        return (
          <DayCard
            date={date}
            runs={items as RunDayCard[]}
          />
        );
      }}
    </Calendar>
  );
}
