import { useCallback, useEffect, useState } from "react";
import type { GetPackageDto } from "@/types/packages/GetPackageDto";
import type { CreatePackageDto } from "@/types/packages/CreatePackageDto";
import type { UpdatePackageDto } from "@/types/packages/UpdatePackageDto";
import type { DeletePackageResultDto } from "@/types/packages/DeletePackageResultDto";
import {
   getAllPackages,
   createPackage,
   updatePackage,
   deletePackage,
} from "@/services/packages.service.ts";

type UsePackagesResult = {
   packages: GetPackageDto[];
   isLoading: boolean;
   error: string | null;
   refetch: () => Promise<void>;
   addPackage: (dto: CreatePackageDto) => Promise<GetPackageDto>;
   editPackage: (id: number, dto: UpdatePackageDto) => Promise<GetPackageDto>;
   removePackage: (id: number) => Promise<DeletePackageResultDto>;
};

// FIX (Bug 5): sort by the admin's display order, then by ID
function sortPackages(list: GetPackageDto[]): GetPackageDto[] {
   return [...list].sort(
      (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id - b.id,
   );
}

export function usePackages(): UsePackagesResult {
   const [packages, setPackages] = useState<GetPackageDto[]>([]);
   const [isLoading, setIsLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);

   const fetchPackages = useCallback(async () => {
      setIsLoading(true);
      setError(null);
      try {
         const data = await getAllPackages();
         setPackages(sortPackages(data));
      } catch {
         setError("Failed to load packages. Please try again.");
      } finally {
         setIsLoading(false);
      }
   }, []);

   useEffect(() => {
      fetchPackages();
   }, [fetchPackages]);

   const addPackage = useCallback(async (dto: CreatePackageDto) => {
      const created = await createPackage(dto);
      // FIX (Bug 5): keep one featured package and the chosen order
      setPackages((prev) =>
         sortPackages([
            ...(created.isFeatured ? prev.map((p) => ({ ...p, isFeatured: false })) : prev),
            created,
         ]),
      );
      return created;
   }, []);

   const editPackage = useCallback(
      async (id: number, dto: UpdatePackageDto) => {
         const updated = await updatePackage(id, dto);
         // FIX (Bug 5): keep one featured package and the chosen order
         setPackages((prev) =>
            sortPackages(
               prev.map((p) =>
                  p.id === id
                     ? updated
                     : updated.isFeatured
                        ? { ...p, isFeatured: false }
                        : p,
               ),
            ),
         );
         return updated;
      },
      [],
   );

   const removePackage = useCallback(async (id: number) => {
      const result = await deletePackage(id);

      // FIX (Bug 4): an archived package stays in the list, marked Unavailable
      if (result.archived) {
         setPackages((prev) =>
            prev.map((p) => (p.id === id ? { ...p, isAvailable: false } : p)),
         );
      } else {
         setPackages((prev) => prev.filter((p) => p.id !== id));
      }

      return result;
   }, []);

   return {
      packages,
      isLoading,
      error,
      refetch: fetchPackages,
      addPackage,
      editPackage,
      removePackage,
   };
}
