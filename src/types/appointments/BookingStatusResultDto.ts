// FEATURE 4: what the public Check Booking page receives (no phone or other personal details)
export type BookingStatusResultDto = {
   id: number;
   status: string;
   preferredDate: string; // "2026-12-20"
   preferredTime: string; // "14:00:00"
   bookingType: string;
   serviceType: string | null;
   packages: string[];
   totalPrice: number;
};
