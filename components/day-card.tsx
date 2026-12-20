import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { RunTarget } from '@/store/use-schedule-store'

export type DayStatus = 'past' | 'today' | 'future';

export type RunCondition = 'optimal' | 'caution' | 'avoid';

export interface RunDayCard {
  id: string;
  start: Temporal.ZonedDateTime;
  target: RunTarget;
  condition?: RunCondition;
  recommendation?: string;
}

export interface DayCardProps {
  date: Temporal.PlainDate;
  runs: RunDayCard[];
}

const conditionBadgeClasses: Record<RunCondition, string> = {
  optimal: 'text-emerald-600',
  caution: 'text-amber-600',
  avoid: 'text-red-600',
};
const defaultBadgeClass = 'text-gray-700';

const conditionTextClasses: Record<RunCondition, string> = {
  optimal: 'text-emerald-600',
  caution: 'text-amber-600',
  avoid: 'text-red-600',
};
const defaultTextClass = 'text-gray-700';

const cardClasses: Record<DayStatus, string> = {
  past: 'hidden @[786px]:flex opacity-50 bg-[repeating-linear-gradient(-45deg,transparent,transparent_7px,rgba(0,0,0,0.08)_7px,rgba(0,0,0,0.08)_8px)] dark:bg-[repeating-linear-gradient(-45deg,transparent,transparent_7px,rgba(255,255,255,0.08)_7px,rgba(255,255,255,0.08)_8px)]',
  today: 'hover:backdrop-blur-xs @[786px]:hover:scale-140 @[786px]:hover:shadow-md @[786px]:hover:z-10 transition-all border-2 border-sky-500/50',
  future: 'hover:backdrop-blur-xs @[786px]:hover:scale-140 @[786px]:hover:shadow-md @[786px]:hover:z-10 transition-all',
};

function getDayStatus(date: Temporal.PlainDate, today: Temporal.PlainDate): DayStatus {
  const diff = Temporal.PlainDate.compare(date, today);
  if (diff < 0) return 'past';
  if (diff > 0) return 'future';
  return 'today';
}

function RunTargetBadge({ target }: { target: RunTarget }) {
  switch (target.type) {
    case 'distance':
      return (
        <span className="@[786px]:text-sm text-md min-w-0 flex-1 truncate">
          {target.value} км
        </span>
      );

    case 'duration':
      return (
        <span className="@[786px]:text-sm text-md min-w-0 flex-1 truncate">
          {Math.round(target.value.total('minutes'))} мин
        </span>
      );

    default: {
      const _exhaustiveCheck: never = target;
      return _exhaustiveCheck;
    }
  }
}

export default function DayCard({ date, runs }: DayCardProps) {
  const today = Temporal.Now.plainDateISO();
  const dayStatus = getDayStatus(date, today);

  const dayString = date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit'
  });

  const titleDayString = date.toLocaleString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className={`
      flex flex-col border border-gray-300 rounded-3xl bg-white/30
      ${cardClasses[dayStatus]}
      `}>
      <h2 className="@[786px]:text-lg text-2xl font-bold capitalize text-gray-700 px-4 @[786px]:py-2 py-4">{dayString}</h2>

      {
        dayStatus !== 'past' && (
          <>
            <div className="flex flex-col overflow-hidden @[786px]:gap-1 gap-4">
              {runs.slice(0, 2).map(run => {
                const startRunDate = run.start.toLocaleString('ru-RU', {
                  hour: '2-digit',
                  minute: '2-digit'
                });

                return (
                  <div key={run.id} className="flex flex-row items-center">
                    <div className="flex flex-row items-center gap-2 px-2 min-w-0 overflow-hidden">
                      <div
                        className={`flex flex-row justify-center items-center @[786px]:w-12 w-14 shrink-0 @[786px]:text-sm text-md font-bold rounded-full ${run.condition ? conditionBadgeClasses[run.condition] : defaultBadgeClass}`}
                      >{startRunDate}</div>
                      <RunTargetBadge target={run.target} />
                    </div>
                  </div>
                );
              })}

              {
                runs.length > 2 ? <div className="flex flex-row items-center px-4 text-xl tracking-widest">...</div> : null
              }
            </div>
            {
              !runs || runs.length == 0 ?
              <div className="@[786px]:text-sm text-md flex flex-row items-center px-4">Отдых</div>
              : null
            }

            <Dialog>
              <DialogTrigger render={
                <button
                  className="flex-row @[786px]:text-sm text-md mt-auto mb-2 gap-1 inline-flex items-center self-end
                  justify-center py-1 px-3 mx-2 rounded-4xl text-gray-900
                @[786px]:hover:text-gray-900 @[786px]:hover:border-gray-700 active:scale-90
                  transition-all @[786px]:cursor-pointer border border-gray-200"
                >
                  открыть
                </button>
              } />
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>План на день</DialogTitle>
                  <DialogDescription>{titleDayString}</DialogDescription>
                </DialogHeader>
                <div className="flex flex-col py-4 gap-6 overflow-y-auto overflow-x-hidden max-h-[min(600px,70dvh)]">
                  {
                    runs.map(run => {
                      const startRunDateTimeString = run.start.toLocaleString('ru-RU', {
                        hour: '2-digit',
                        minute: '2-digit'
                      });
                      let textTarget = '';
                      if (run.target.type === 'duration') {
                        textTarget = `Продолжительность ${run.target.value.total('minutes')} мин`;
                      } else if (run.target.type === 'distance') {
                        textTarget = `Дистанция ${run.target.value} км`;
                      }

                      return (
                        <div key={run.id} className="flex flex-row">
                          <div className="flex flex-col text-md self-stretch items-end justify-start w-12 shrink-0 text-md font-bold mr-2">
                            {startRunDateTimeString}
                          </div>
                          <div className="flex flex-col text-md self-center">
                            <div>{textTarget}</div>
                            {
                              run.recommendation ?
                              <div
                                className={`${run.condition ? conditionTextClasses[run.condition] : defaultTextClass} text-sm italic`}
                              >{run.recommendation}</div>
                              : null
                            }
                          </div>
                        </div>
                      );
                    })
                  }

                  {
                    !runs || runs.length === 0 ?
                    <div className="text-md">В этот день тренировок нет</div>
                    : null
                  }
                </div>
              </DialogContent>
            </Dialog>
          </>
        )
      }
    </div>
  );
}
