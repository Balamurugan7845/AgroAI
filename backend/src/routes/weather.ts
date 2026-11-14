import { Router } from 'express';
import { WeatherController } from '../controllers/weather.controller';
import { optionalAuthenticateToken } from '../middleware/auth';

export const weatherRouter = Router();

// Allow both authenticated farmers and guests with optionalAuth
weatherRouter.use(optionalAuthenticateToken);

// Real-Time Agromet Weather Endpoints
weatherRouter.get('/current', WeatherController.getWeatherForecast);
weatherRouter.get('/forecast', WeatherController.getWeatherForecast);
weatherRouter.get('/imd-agromet', WeatherController.getImdAgrometWeather);
weatherRouter.get('/districts', WeatherController.getDistricts);
