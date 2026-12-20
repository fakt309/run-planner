import { Fragment, type ReactNode } from 'react';

interface CalendarProps<T> {
  rows: number;
  startDate: Temporal.PlainDate;
  items?: Record<string, T[]>;
  children: (params: { key: string; date: Temporal.PlainDate; items: T[] }) => ReactNode;
}

function generateDays(startDate: Temporal.PlainDate, rows: number): Temporal.PlainDate[] {
  const monday = startDate.subtract({ days: startDate.dayOfWeek - 1 });
  return Array.from({ length: rows * 7 }, (_, i) => monday.add({ days: i }));
}

export default function Calendar<T>({
  rows,
  startDate,
  items = {},
  children,
}: CalendarProps<T>) {
  const days = generateDays(startDate, rows);

  return (
    <div className="@container w-full">
      <div className="grid grid-cols-1 gap-3 @[786px]:grid-cols-7 @[786px]:auto-rows-42">
        {days.map((day) => {
          const key = day.toString();
          return (
            <Fragment key={key}>
              {children({ key, date: day, items: items[key] ?? [] })}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
