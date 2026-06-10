// src/types/api.types.ts
export interface ApiError {
  success: false;
  error: {
    message: string;
    code: string;
    statusCode: number;
    details?: Array<{
      field: string;
      message: string;
    }>;
  };
}

export interface ApiSuccess<T = any> {
  success: true;
  message: string;
  data: T;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
