"use client";

import { useState, useEffect } from 'react';
import { useLocationStore } from '@/store/use-location-store';
import { getWeather, WeatherData } from '@/services/weather';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function Location() {
  const location = useLocationStore((state) => state.location);
  const setLocation = useLocationStore((state) => state.setLocation);
  const clearLocation = useLocationStore((state) => state.clearLocation);

  const [draft, setDraft] = useState(location);
  const [prevLocation, setPrevLocation] = useState(location);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    useLocationStore.persist.rehydrate();
  }, []);

  if (location !== prevLocation) {
    setPrevLocation(location);
    setDraft(location);
  }

  useEffect(() => {
    let isMounted = true;

    const loadWeather = async () => {
      setIsLoading(true);
      try {
        const data = await getWeather(location);
        if (isMounted) {
          setWeather(data);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadWeather();

    return () => {
      isMounted = false;
    };
  }, [location]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setLocation(draft.trim());
  };

  const handleClear = () => {
    setDraft('');
    clearLocation();
  };

  const isDirty = draft.trim() !== location;
  const currentTemp = weather?.current.tempC || '';
  const areaName = weather?.location.areaName || '';

  return (
    <div className="flex flex-col gap-2 max-w-md py-4 px-2">
      <div className="text-sm">
        {isLoading ? (
          <p className="text-muted-foreground">Загрузка погоды...</p>
        ) : weather ? (
          <p>
            <strong>{areaName}</strong>{' '}<strong>({currentTemp}°C)</strong>
          </p>
        ) : (
          <p className="text-destructive"></p>
        )}
      </div>

      <form onSubmit={handleSave} className="flex flex-col items-stretch gap-2">
        <div className="flex flex-row items-center gap-2">
          <Input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Город"
          />
        </div>
        <div className="flex flex-row items-center gap-2">
          <Button type="submit" disabled={!isDirty || isLoading}>
            Сохранить
          </Button>
          {location && (
            <Button
              type="button"
              variant="outline"
              onClick={handleClear}
              disabled={isLoading}
            >
              Сбросить
            </Button>
          )}
        </div>
      </form>
      <hr className="self-stretch" />
    </div>
  );
}
