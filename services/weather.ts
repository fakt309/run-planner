// interface RawHourlyWeather {
//   time: string;
//   DewPointC: string;
//   FeelsLikeC: string;
//   WindGustKmph: string;
//   chanceoffog: string;
//   chanceoffrost: string;
//   chanceofhightemp: string;
//   chanceofovercast: string;
//   chanceofrain: string;
//   chanceofremdry: string;
//   chanceofsnow: string;
//   chanceofsunshine: string;
//   chanceofthunder: string;
//   chanceofwindy: string;
//   cloudcover: string;
//   humidity: string;
//   precipMM: string;
//   pressure: string;
//   tempC: string;
//   uvIndex: string;
//   visibility: string;
//   weatherCode: string;
//   winddirDegree: string;
//   windspeedKmph: string;
// }
//
// interface RawWeatherDay {
//   date: string;
//   avgtempC: string;
//   mintempC: string;
//   maxtempC: string;
//   sunHour: string;
//   totalSnow_cm: string;
//   uvIndex: string;
//   hourly?: RawHourlyWeather[];
// }
//
// interface RawWeatherResponse {
//   weather: RawWeatherDay[];
// }

type RawDay = Record<string, unknown> & {
  date: string;
  hourly?: Record<string, string>[];
};

export type ForecastHour = '00:00' | '03:00' | '06:00' | '09:00' | '12:00' | '15:00' | '18:00' | '21:00';

export interface HourlyForecast {
  date: string;
  hour: ForecastHour;
  dewPointC: number;
  feelsLikeC: number;
  windGustKmph: number;
  chanceoffog: number;
  chanceoffrost: number;
  chanceofhightemp: number;
  chanceofovercast: number;
  chanceofrain: number;
  chanceofremdry: number;
  chanceofsnow: number;
  chanceofsunshine: number;
  chanceofthunder: number;
  chanceofwindy: number;
  cloudcover: number;
  humidity: number;
  precipMM: number;
  pressure: number;
  tempC: number;
  uvIndex: number;
  visibility: number;
  weatherCode: number;
  winddirDegree: number;
  windspeedKmph: number;
}

export interface ClientHourlyForecast extends Omit<HourlyForecast, 'date' | 'hour'> {
  date: Temporal.PlainDate;
  hour: Temporal.PlainTime;
}

export interface DailyForecast {
  date: string;
  avgtempC: number;
  minTempC: number;
  maxTempC: number;
  sunHour: number;
  totalSnow_cm: number;
  uvIndex: number;
  hourly: Partial<Record<ForecastHour, HourlyForecast>>;
}

export interface ClientDailyForecast extends Omit<DailyForecast, 'date' | 'hourly'> {
  date: Temporal.PlainDate;
  hourly: Partial<Record<ForecastHour, ClientHourlyForecast>>;
}

export interface WeatherData {
  forecast: DailyForecast[];
  current: { tempC: number | null };
  location: { areaName: string | null };
}

export interface ClientWeatherData {
  forecast: ClientDailyForecast[];
}

const hour_map: Record<string, ForecastHour> = {
  '0': '00:00',
  '300': '03:00',
  '600': '06:00',
  '900': '09:00',
  '1200': '12:00',
  '1500': '15:00',
  '1800': '18:00',
  '2100': '21:00',
};

function mapHourlyToClient(hourly: HourlyForecast): ClientHourlyForecast {
  return {
    ...hourly,
    date: Temporal.PlainDate.from(hourly.date),
    hour: Temporal.PlainTime.from(hourly.hour),
  };
}

function mapDailyToClient(daily: DailyForecast): ClientDailyForecast {
  const clientHourly: Partial<Record<ForecastHour, ClientHourlyForecast>> = {};

  for (const [hourKey, forecast] of Object.entries(daily.hourly) as [
    ForecastHour,
    HourlyForecast | undefined,
  ][]) {
    if (forecast) {
      clientHourly[hourKey] = mapHourlyToClient(forecast);
    }
  }

  return {
    ...daily,
    date: Temporal.PlainDate.from(daily.date),
    hourly: clientHourly,
  };
}

export function toClientWeatherData(data: WeatherData): ClientWeatherData {
  return {
    forecast: data.forecast.map(mapDailyToClient),
  };
}

export async function getWeather(location: string = ''): Promise<WeatherData | null> {
  if (!location || location === '') return null;
  try {
    const trimmedLocation = location.trim();
    const res = await fetch(`https://wttr.in/${encodeURIComponent(trimmedLocation)}?format=j1`, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) return null;

    const result = await res.json();

    if (!Array.isArray(result?.weather)) {
      return null;
    }

    const forecast: DailyForecast[] = result.weather.map((day: RawDay) => {
      const hourly: Partial<Record<ForecastHour, HourlyForecast>> = {};

      for (const h of day.hourly ?? []) {
        const hour = hour_map[h.time];
        if (!hour) continue;

        hourly[hour] = {
          date: day.date,
          hour,
          dewPointC: Number(h.DewPointC),
          feelsLikeC: Number(h.FeelsLikeC),
          windGustKmph: Number(h.WindGustKmph),
          chanceoffog: Number(h.chanceoffog),
          chanceoffrost: Number(h.chanceoffrost),
          chanceofhightemp: Number(h.chanceofhightemp),
          chanceofovercast: Number(h.chanceofovercast),
          chanceofrain: Number(h.chanceofrain),
          chanceofremdry: Number(h.chanceofremdry),
          chanceofsnow: Number(h.chanceofsnow),
          chanceofsunshine: Number(h.chanceofsunshine),
          chanceofthunder: Number(h.chanceofthunder),
          chanceofwindy: Number(h.chanceofwindy),
          cloudcover: Number(h.cloudcover),
          humidity: Number(h.humidity),
          precipMM: Number(h.precipMM),
          pressure: Number(h.pressure),
          tempC: Number(h.tempC),
          uvIndex: Number(h.uvIndex),
          visibility: Number(h.visibility),
          weatherCode: Number(h.weatherCode),
          winddirDegree: Number(h.winddirDegree),
          windspeedKmph: Number(h.windspeedKmph),
        };
      }

      return {
        date: day.date,
        avgtempC: Number(day.avgtempC),
        minTempC: Number(day.mintempC),
        maxTempC: Number(day.maxtempC),
        sunHour: Number(day.sunHour),
        totalSnow_cm: Number(day.totalSnow_cm),
        uvIndex: Number(day.uvIndex),
        hourly,
      };
    });

    return {
      forecast,
      current: { tempC: result?.current_condition?.[0]?.temp_C || null },
      location: { areaName: result?.nearest_area?.[0]?.areaName?.[0]?.value || null },
    };
  } catch {
    return null;
  }
}
