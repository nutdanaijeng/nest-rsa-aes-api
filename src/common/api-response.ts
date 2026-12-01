export interface ApiResponse<T> {
  successful: boolean;
  error_code: string;
  data: T | null;
}

export const ok = <T>(data: T): ApiResponse<T> => ({
  successful: true,
  error_code: '',
  data,
});

export const fail = (errorCode: string): ApiResponse<null> => ({
  successful: false,
  error_code: errorCode,
  data: null,
});
