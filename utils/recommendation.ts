import { RunCondition } from "@/components/day-card"
import { ClientHourlyForecast, ClientDailyForecast } from '@/services/weather'

export interface Recommendation {
  condition: RunCondition;
  recommendation: string;
}

interface FactorCheck {
  level: RunCondition;
  message: string;
}

const severe_weather_descriptions: Record<number, string> = {
  200: 'гроза в окрестностях',
  299: 'временами сильный дождь',
  302: 'сильный дождь',
  305: 'временами сильный ливень',
  308: 'проливной дождь',
  311: 'слабый ледяной дождь',
  314: 'умеренный или сильный ледяной дождь',
  329: 'временами сильный снегопад',
  332: 'сильный снегопад',
  335: 'временами обильный снегопад',
  338: 'сильный снегопад / метель',
  356: 'сильный ливневый дождь',
  359: 'проливной ливень',
  371: 'сильный снежный шквал',
  374: 'ледяной дождь с градом',
  377: 'сильный град / ледяная крупа',
  386: 'гроза с небольшим дождем',
  389: 'сильная гроза с ливнем',
  392: 'гроза со снегом',
  395: 'сильная гроза с метелью',
};

const level_priority: Record<RunCondition, number> = {
  optimal: 0,
  caution: 1,
  avoid: 2,
};

function getWorstCondition(checks: FactorCheck[]): RunCondition {
  return checks.reduce<RunCondition>(
    (worst, item) => (level_priority[item.level] > level_priority[worst] ? item.level : worst),
    'optimal'
  );
}

function evaluateFactors(hourly: ClientHourlyForecast, daily: ClientDailyForecast): FactorCheck[] {
  const checks: FactorCheck[] = [];

  const severeDescription = severe_weather_descriptions[hourly.weatherCode];
  if (severeDescription) {
    checks.push({
      level: 'avoid',
      message: `ожидается ${severeDescription} - выходить на пробежку опасно`,
    });
  } else if (hourly.chanceofthunder >= 40) {
    checks.push({
      level: 'avoid',
      message: `высокая вероятность грозы (${hourly.chanceofthunder}%) - бег на открытом пространстве небезопасен`,
    });
  }

  if (hourly.feelsLikeC <= -15) {
    checks.push({
      level: 'avoid',
      message: `экстремально холодно (ощущается как ${hourly.feelsLikeC}°C) - высокий риск обморожения и переохлаждения дыхательных путей`,
    });
  } else if (hourly.feelsLikeC >= 27 || hourly.chanceofhightemp >= 70) {
    checks.push({
      level: 'avoid',
      message: `сильная жара (ощущается как ${hourly.feelsLikeC}°C) - высокий риск теплового удара и перегрузки сердца`,
    });
  } else if (hourly.feelsLikeC < -8) {
    checks.push({
      level: 'caution',
      message: `морозно (ощущается как ${hourly.feelsLikeC}°C) - надевайте термобелье, бафф на лицо и дышите через нос`,
    });
  } else if (hourly.feelsLikeC >= 22) {
    checks.push({
      level: 'caution',
      message: `жарко (ощущается как ${hourly.feelsLikeC}°C) - снизьте темп, возьмите воду и держитесь в тени`,
    });
  }

  const isFreezingRange = hourly.tempC >= -4 && hourly.tempC <= 2;
  const isWetSurface = hourly.humidity >= 80 || hourly.precipMM > 0;
  if (hourly.chanceoffrost >= 60 && isFreezingRange && isWetSurface) {
    checks.push({
      level: 'avoid',
      message: `высокий риск гололедицы (вероятность заморозков ${hourly.chanceoffrost}% при ${hourly.tempC}°C и высокой влажности) - высокий риск падения и травм`,
    });
  } else if (hourly.chanceoffrost >= 60) {
    checks.push({
      level: 'caution',
      message: `возможен иней на покрытии (вероятность заморозков ${hourly.chanceoffrost}%) - будьте внимательны на поворотах и плитке`,
    });
  } else if (daily.totalSnow_cm >= 3 || hourly.chanceofsnow >= 60) {
    checks.push({
      level: 'caution',
      message: `ожидается снег (выпадет до ${daily.totalSnow_cm} см за день) - под ногами может быть рыхлый снег или каша`,
    });
  }

  if (hourly.precipMM >= 3.5) {
    checks.push({
      level: 'avoid',
      message: `интенсивные осадки (${hourly.precipMM} мм/ч) - вы быстро промокнете`,
    });
  } else if (hourly.precipMM >= 0.5 || hourly.chanceofrain >= 55 || hourly.chanceofremdry <= 35) {
    checks.push({
      level: 'caution',
      message: `возможен дождь или морось (осадки ${hourly.precipMM} мм, вероятность сухой погоды ${hourly.chanceofremdry}%) - пригодится легкая водоотталкивающая ветровка и кепка`,
    });
  }

  if (hourly.windspeedKmph >= 30 || hourly.windGustKmph >= 50) {
    checks.push({
      level: 'avoid',
      message: `штормовой ветер (${hourly.windspeedKmph} км/ч, порывы до ${hourly.windGustKmph} км/ч) - бежать будет тяжело и небезопасно`,
    });
  } else if (hourly.windspeedKmph >= 15 || hourly.windGustKmph >= 30 || hourly.chanceofwindy >= 55) {
    checks.push({
      level: 'caution',
      message: `ощутимый ветер (${hourly.windspeedKmph} км/ч, порывы до ${hourly.windGustKmph} км/ч) - постройте маршрут так, чтобы первая половина была против ветра, а возвращение по ветру`,
    });
  }

  if (hourly.visibility < 1) {
    checks.push({
      level: 'avoid',
      message: `критически низкая видимость (менее ${hourly.visibility} км) - бег вдоль дорог опасен`,
    });
  } else if (hourly.visibility <= 3 || hourly.chanceoffog >= 50) {
    checks.push({
      level: 'caution',
      message: `пониженная видимость (${hourly.visibility} км, вероятность тумана ${hourly.chanceoffog}%) - обязательно наденьте яркую одежду со светоотражателями`,
    });
  }

  if (hourly.tempC >= 18 && (hourly.dewPointC >= 18 || hourly.humidity >= 70)) {
    checks.push({
      level: 'caution',
      message: `душно и влажно (влажность ${hourly.humidity}%, точка росы ${hourly.dewPointC}°C) - пот будет плохо испаряться, следите за пульсом`,
    });
  }

  if (hourly.uvIndex >= 7) {
    checks.push({
      level: 'avoid',
      message: `экстремальный УФ-индекс (${hourly.uvIndex}) - высок риск солнечных ожогов и перегрева`,
    });
  } else if (hourly.uvIndex >= 4 || (hourly.chanceofsunshine >= 75 && hourly.tempC >= 20)) {
    checks.push({
      level: 'caution',
      message: `активное солнце (УФ-индекс ${hourly.uvIndex}) - наденьте кепку, солнцезащитные очки и нанесите водостойкий SPF-крем`,
    });
  }

  const h = hourly.hour.hour;
  const isDarkOrGloomy = h < 6 || h >= 21 || (hourly.cloudcover >= 80 && (h <= 8 || h >= 17));
  if (isDarkOrGloomy) {
    checks.push({
      level: 'caution',
      message: `на улице темно или очень пасмурно (облачность ${hourly.cloudcover}%) - возьмите фонарик или наденьте светоотражатели`,
    });
  }

  return checks;
}

function findBetterHourTip(
  currentHourly: ClientHourlyForecast,
  daily: ClientDailyForecast
): string | null {
  const slots = Object.values(daily.hourly).filter(
    (slot): slot is ClientHourlyForecast =>
      Boolean(slot) && slot.hour.hour !== currentHourly.hour.hour
  );

  const optimalSlot = slots.find(
    (slot) => getWorstCondition(evaluateFactors(slot, daily)) === 'optimal'
  );
  if (optimalSlot) {
    return `В этот день хорошие условия ожидаются в ${optimalSlot.hour.toString().slice(0, 5)} (ощущается как ${optimalSlot.feelsLikeC}°C) - лучше перенести пробежку на это время.`;
  }

  const cautionSlot = slots.find(
    (slot) => getWorstCondition(evaluateFactors(slot, daily)) === 'caution'
  );
  if (cautionSlot) {
    return `Идеальной погоды сегодня не будет, но в ${cautionSlot.hour.toString().slice(0, 5)} (ощущается как ${cautionSlot.feelsLikeC}°C) условия станут заметно мягче - можно перенести пробежку туда.`;
  }

  return null;
}

export function getRunRecommendation(
  hourly: ClientHourlyForecast,
  daily: ClientDailyForecast
): Recommendation {
  const checks = evaluateFactors(hourly, daily);
  const condition = getWorstCondition(checks);

  if (condition === 'optimal') {
    const sunNote =
      hourly.chanceofsunshine >= 50
        ? 'Приятная солнечная погода.'
        : hourly.cloudcover >= 70
          ? 'Комфортная облачность без палящего солнца.'
          : 'Спокойная погода без осадков.';

    return {
      condition: 'optimal',
      recommendation: `Хорошее время для пробежки. Температура ${hourly.tempC}°C (ощущается как ${hourly.feelsLikeC}°C), ветер умеренный (${hourly.windspeedKmph} км/ч), влажность ${hourly.humidity}%, видимость ${hourly.visibility} км. ${sunNote}`,
    };
  }

  const avoidReasons = checks.filter((c) => c.level === 'avoid').map((c) => c.message);
  const cautionReasons = checks.filter((c) => c.level === 'caution').map((c) => c.message);

  if (condition === 'avoid') {
    const betterHourTip = findBetterHourTip(hourly, daily);
    const fallbackAdvice =
      betterHourTip ??
      'В течение всего дня условия остаются тяжелыми - лучше перенести тренировку на другой день или заменить её беговой дорожкой в зале.';

    const details = [...avoidReasons, ...cautionReasons].join('; ');

    return {
      condition: 'avoid',
      recommendation: `Следует отложить. Причины: ${details}. ${fallbackAdvice}`,
    };
  }

  const details = cautionReasons.join('; ');
  return {
    condition: 'caution',
    recommendation: `Бежать можно, но стоит учесть несколько нюансов: ${details}. В остальном показатели в норме (${hourly.tempC}°C, ощущается как ${hourly.feelsLikeC}°C, ветер ${hourly.windspeedKmph} км/ч).`,
  };
}
