export type CreatePackageDto = {
   type: string;
   price: number;
   description: string;
   inclusion: string[];
   maxPersons: number;
   isFeatured?: boolean; // FIX (Bug 5)
   sortOrder?: number;   // FIX (Bug 5)
};
