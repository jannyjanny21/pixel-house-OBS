// src/lib/exportBookingsCsv.ts
// FEATURE 5: turn a list of bookings into a CSV file and download it (no backend needed)
import type { GetAppointmentResponseDto } from "@/types/appointments/GetAppointmentResponseDto";

const HEADERS = [
   "ID",
   "Type",
   "Customer",
   "Contact Number",
   "Email",
   "Packages",
   "Date",
   "Time",
   "Service Type",
   "Status",
   "Amount (PHP)",
];

// Customer names and emails come from a public form. A cell starting with = + - or @
// would run as a formula in Excel/Sheets, so it gets a leading apostrophe.
function sanitizeText(value: string): string {
   return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}

// Wrap in quotes when needed and double any quotes inside
function escapeCell(value: string): string {
   return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

function textCell(value: string | null | undefined): string {
   return escapeCell(sanitizeText((value ?? "").trim()));
}

// Excel drops the leading 0 of 09171234567. ="09171234567" keeps it as text,
// and works in Google Sheets too. Only used when the value is digits only.
function phoneCell(value: string | null | undefined): string {
   const phone = (value ?? "").trim();
   return /^\d+$/.test(phone) ? escapeCell(`="${phone}"`) : textCell(phone);
}

// "14:00:00" -> "2:00 PM"
function formatTime(value: string): string {
   const [hourText = "", minuteText = "00"] = (value ?? "").split(":");
   const hour = Number(hourText);
   if (!hourText || Number.isNaN(hour)) return value ?? "";
   const period = hour >= 12 ? "PM" : "AM";
   return `${hour % 12 || 12}:${minuteText.padStart(2, "0")} ${period}`;
}

export function buildBookingsCsv(appointments: GetAppointmentResponseDto[]): string {
   const rows = appointments.map((appointment) =>
      [
         String(appointment.id),
         textCell(appointment.bookingType),
         textCell(appointment.fullName),
         phoneCell(appointment.contactNumber),
         textCell(appointment.email),
         textCell(appointment.packages.map((pkg) => pkg.type).join("; ")),
         textCell(appointment.preferredDate), // YYYY-MM-DD sorts correctly in spreadsheets
         textCell(formatTime(appointment.preferredTime)),
         textCell(appointment.serviceType),
         textCell(appointment.status),
         (appointment.totalPrice ?? 0).toFixed(2), // plain number so it can be summed
      ].join(","),
   );

   return [HEADERS.join(","), ...rows].join("\r\n");
}

// Local date as YYYY-MM-DD for the file name
function todayStamp(): string {
   const now = new Date();
   const month = String(now.getMonth() + 1).padStart(2, "0");
   const day = String(now.getDate()).padStart(2, "0");
   return `${now.getFullYear()}-${month}-${day}`;
}

export function downloadBookingsCsv(
   appointments: GetAppointmentResponseDto[],
   fileLabel?: string,
): void {
   const csv = buildBookingsCsv(appointments);

   // The BOM (\uFEFF) makes Excel open the file as UTF-8 (accents like ñ show correctly)
   const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
   const url = URL.createObjectURL(blob);

   const suffix = fileLabel ? `-${fileLabel}` : "";
   const link = document.createElement("a");
   link.href = url;
   link.download = `pixelhouse-bookings${suffix}-${todayStamp()}.csv`;
   document.body.appendChild(link);
   link.click();
   document.body.removeChild(link);

   URL.revokeObjectURL(url);
}
