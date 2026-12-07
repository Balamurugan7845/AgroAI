import { Response } from 'express';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  details?: any;
  timestamp: string;
}

export class ResponseView {
  /**
   * Send standard HTTP 200/201 Success Response
   */
  static success<T>(res: Response, data: T, message?: string, statusCode: number = 200): Response {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Send standard Direct JSON response (preserving backward compatibility with frontend DTOs)
   */
  static json(res: Response, body: any, statusCode: number = 200): Response {
    return res.status(statusCode).json(body);
  }

  /**
   * Send standard Error Response
   */
  static error(res: Response, message: string, statusCode: number = 400, details?: any): Response {
    return res.status(statusCode).json({
      success: false,
      error: message,
      message,
      details,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Send standard Paginated List Response
   */
  static paginated<T>(
    res: Response,
    items: T[],
    total: number,
    page: number = 1,
    limit: number = 20,
    message?: string
  ): Response {
    return res.status(200).json({
      success: true,
      message,
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
      timestamp: new Date().toISOString(),
    });
  }
}

