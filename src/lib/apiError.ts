import { isAxiosError } from "axios";

// FEATURE 3: read the API's error text (e.g. "10:00 AM on ... is already booked")
// and fall back to a generic message when there isn't one.
export function getApiErrorMessage(err: unknown, fallback: string): string {
   if (isAxiosError(err)) {
      const data = err.response?.data;

      if (typeof data === "string" && data.trim()) {
         return data;
      }

      if (data && typeof data === "object" && "message" in data) {
         const message = (data as { message?: unknown }).message;
         if (typeof message === "string" && message.trim()) {
            return message;
         }
      }
   }

   return fallback;
}
