export interface ApiResponse<T = any> {
  success: boolean;
  data: T | null;
  message: string;
  error: { code: string; details?: any } | null;
}

export function successResponse<T>(data: T, message = "Operation successful"): ApiResponse<T> {
  return {
    success: true,
    data,
    message,
    error: null,
  };
}

export function errorResponse(message: string, code = "INTERNAL_ERROR", details?: any): ApiResponse<null> {
  return {
    success: false,
    data: null,
    message,
    error: {
      code,
      details,
    },
  };
}
