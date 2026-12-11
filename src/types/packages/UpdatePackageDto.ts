export type UpdatePackageDto = {
   type?: string;
   price?: number;
   description?: string;
   inclusion?: string[];
   maxPersons?: number;
   isAvailable?: boolean;
   isFeatured?: boolean; // FIX (Bug 5)
   sortOrder?: number;   // FIX (Bug 5)
};
