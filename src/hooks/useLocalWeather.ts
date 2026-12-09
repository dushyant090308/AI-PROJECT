import { useEffect, useState } from 'react';

export type WeatherCategory =
  | 'clear'
  | 'partlyCloudy'
  | 'fog'
  | 'rain'
  | 'heavyRain'
  | 'storm';

export interface LocalWeatherData {
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  visibilityKm: number | null;
  category: WeatherCategory;
  updatedAt: string;
}

const WEATHER_CACHE_KEY = 'dpa_mathura_weather_v1';

function mapWmoCodeToCategory(code: number): WeatherCategory {
  if (code >= 95) return 'storm';
  if (code === 65 || code === 67 || code === 82 || code === 75) return 'heavyRain';
  if ((code >= 51 && code <= 64) || (code >= 80 && code <= 81)) return 'rain';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 1 && code <= 3) return 'partlyCloudy';
  return 'clear';
}

export function useLocalWeather(isOnline: boolean) {
  const [weather, setWeather] = useState<LocalWeatherData | null>(() => {
    try {
      const raw = localStorage.getItem(WEATHER_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as LocalWeatherData;
      return typeof parsed.temperatureC === 'number' ? parsed : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      setLoading(false);
      return;
    }

    let active = true;
    const controller = new AbortController();
    setLoading(true);

    // Real Open-Meteo API for Mathura, UP (27.6057 N, 77.5933 E) — no key required
    const url =
      'https://api.open-meteo.com/v1/forecast?latitude=27.6057&longitude=77.5933&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&hourly=visibility&forecast_days=1';

    fetch(url, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.current) return;
        const current = data.current as {
          temperature_2m?: number;
          relative_humidity_2m?: number;
          wind_speed_10m?: number;
          weather_code?: number;
        };

        let visibilityKm: number | null = null;
        const visList = data.hourly?.visibility as number[] | undefined;
        if (Array.isArray(visList) && visList.length > 0 && typeof visList[0] === 'number') {
          visibilityKm = Math.max(1, Math.round(visList[0] / 1000));
        }

        if (typeof current.temperature_2m === 'number') {
          const next: LocalWeatherData = {
            temperatureC: Math.round(current.temperature_2m),
            humidityPct: Math.round(current.relative_humidity_2m ?? 0),
            windKmh: Math.round(current.wind_speed_10m ?? 0),
            visibilityKm,
            category: mapWmoCodeToCategory(current.weather_code ?? 0),
            updatedAt: new Date().toISOString(),
          };
          setWeather(next);
          try {
            localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(next));
          } catch {
            // Ignore cache write failures
          }
        }
      })
      .catch(() => {
        // Keep last cached weather silently
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isOnline]);

  return { weather, loading };
}
