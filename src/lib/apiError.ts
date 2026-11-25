import type { ApiErrorBody } from "@/types/api";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor({ status, code, message }: ApiErrorBody) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
