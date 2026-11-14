import { prisma } from '../config/db';
import { logger } from '../utils/logger';
import { ImdIntegrationService, ImdForecastItem } from './imd-integration.service';
import { DataNormalizationService } from './data-normalization.service';

export class WeatherProviderService {
  /**
   * Get combined weather details for a given district:
   * Current conditions from WeatherRecord or cache, plus 5-day IMD agromet forecast.
   */
  static async getDistrictAgrometWeather(districtName: string) {
    const canonicalDistrict = DataNormalizationService.normalizeDistrictName(districtName);

    // 1. Fetch latest verified IMD Forecasts from DB or on-demand
    let forecasts = await prisma.weatherForecast.findMany({
      where: {
        district: canonicalDistrict,
        forecastDate: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
      orderBy: { forecastDate: 'asc' },
      take: 5,
    });

    if (forecasts.length === 0) {
      // On-demand fetch if not already in DB
      await ImdIntegrationService.fetchDistrictForecast(canonicalDistrict);
      forecasts = await prisma.weatherForecast.findMany({
        where: {
          district: canonicalDistrict,
          forecastDate: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
        orderBy: { forecastDate: 'asc' },
        take: 5,
      });
    }

    // 2. Query latest WeatherRecord for current station observations
    const latestRecord = await prisma.weatherRecord.findFirst({
      orderBy: { recordedDate: 'desc' },
    });

    // 3. Assemble unified agromet payload
    return {
      district: canonicalDistrict,
      state: 'Tamil Nadu',
      sources: [
        {
          provider: 'India Meteorological Department (IMD)',
          type: 'Agrometeorological District Forecast',
          officialPortal: 'https://api.imd.gov.in/public/',
          observationTime: forecasts[0]?.publishedAt || new Date(),
        },
        {
          provider: 'AgroAI Telemetry / Surface Observations',
          type: 'Current Surface Observations',
          observationTime: latestRecord?.recordedDate || new Date(),
        },
      ],
      current: latestRecord
        ? {
            tempC: latestRecord.temperatureC,
            humidityPercent: latestRecord.humidityPercent,
            rainfallMm: latestRecord.rainfallMm,
            windKmh: latestRecord.windSpeedKmh,
            condition: latestRecord.weatherCondition,
            recordedAt: latestRecord.recordedDate,
          }
        : {
            tempC: forecasts[0]?.tempMaxC || 32,
            humidityPercent: forecasts[0]?.humidityPercent || 72,
            rainfallMm: forecasts[0]?.rainfallExpectedMm || 0,
            windKmh: forecasts[0]?.windSpeedKmh || 12,
            condition: forecasts[0]?.weatherCondition || 'Partly Cloudy',
            recordedAt: new Date(),
          },
      forecast: forecasts.map((f) => ({
        date: f.forecastDate,
        tempMinC: f.tempMinC,
        tempMaxC: f.tempMaxC,
        humidityPercent: f.humidityPercent,
        rainfallProb: f.rainfallProbabilityPercent,
        rainfallExpectedMm: f.rainfallExpectedMm,
        windKmh: f.windSpeedKmh,
        windDir: f.windDirection,
        conditionEn: f.weatherCondition,
        conditionTa: f.weatherConditionTa,
        advisoryEn: f.agrometAdvisoryEn,
        advisoryTa: f.agrometAdvisoryTa,
        warningAlert: f.warningAlert,
      })),
    };
  }
}
