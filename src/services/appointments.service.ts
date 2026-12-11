import api from "./api";
import type { CreateAppointmentDto } from "@/types/appointments/CreateAppointmentDto";
import type { GetAppointmentResponseDto } from "@/types/appointments/GetAppointmentResponseDto";
import type { UpdateAppointmentDto } from "@/types/appointments/UpdateAppointmentDto";
import type { UpdateAppointmentStatusDto } from "@/types/appointments/UpdateAppointmentStatusDto";
import type { CheckBookingStatusDto } from "@/types/appointments/CheckBookingStatusDto";
import type { BookingStatusResultDto } from "@/types/appointments/BookingStatusResultDto";

export async function createAppointment(
   dto: CreateAppointmentDto,
): Promise<GetAppointmentResponseDto> {
   const response = await api.post<GetAppointmentResponseDto>(
      "/appointments/create",
      dto,
   );
   return response.data;
}

// FEATURE 3: times already taken on a date, e.g. ["10:00", "14:00"] (public endpoint)
export async function getBookedSlots(date: string): Promise<string[]> {
   const response = await api.get<string[]>("/appointments/booked-slots", {
      params: { date },
   });
   return response.data;
}

// FEATURE 4: public status lookup by reference number + email
export async function checkBookingStatus(
   dto: CheckBookingStatusDto,
): Promise<BookingStatusResultDto> {
   const response = await api.post<BookingStatusResultDto>(
      "/appointments/check-status",
      dto,
   );
   return response.data;
}

export async function getTotalSales(): Promise<number> {
   const response = await api.get<number>("/appointments/total-sales");
   return response.data;
}

export async function getAppointmentById(
   id: number,
): Promise<GetAppointmentResponseDto> {
   const response = await api.get<GetAppointmentResponseDto>(
      `/appointments/${id}`,
   );
   return response.data;
}

export async function getAppointments(): Promise<GetAppointmentResponseDto[]> {
   const response = await api.get<GetAppointmentResponseDto[]>("/appointments");
   return response.data;
}

export async function updateAppointment(
   id: number,
   dto: UpdateAppointmentDto,
): Promise<GetAppointmentResponseDto> {
   const response = await api.put<GetAppointmentResponseDto>(
      `/appointments/update/${id}`,
      dto,
   );
   return response.data;
}

export async function updateAppointmentStatus(
   id: number,
   dto: UpdateAppointmentStatusDto,
): Promise<GetAppointmentResponseDto> {
   const response = await api.patch<GetAppointmentResponseDto>(
      `/appointments/update-status/${id}`,
      dto,
   );
   return response.data;
}

export async function deleteAppointment(id: number): Promise<void> {
   await api.delete(`/appointments/delete/${id}`);
}
