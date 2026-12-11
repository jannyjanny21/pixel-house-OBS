import { useEffect, useMemo, useState } from "react";
import { getAllPackages } from "@/services/packages.service.ts";
import type { GetPackageDto } from "@/types/packages/GetPackageDto";

const DEFAULT_VISIBLE_COUNT = 3;

type UsePackagesResult = {
   isLoading: boolean;
   error: string | null;
   featuredPackage: GetPackageDto | undefined;
   compactPackages: GetPackageDto[];
   morePackages: GetPackageDto[];
   refetch: () => void;
};

export function usePackages(): UsePackagesResult {
   const [allPackages, setAllPackages] = useState<GetPackageDto[]>([]);
   const [isLoading, setIsLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const [refetchToken, setRefetchToken] = useState(0);

   useEffect(() => {
      let isCancelled = false;

      async function fetchPackages() {
         setIsLoading(true);
         setError(null);

         try {
            const data = await getAllPackages();

            if (!isCancelled) {
               setAllPackages(data);
            }
         } catch {
            if (!isCancelled) {
               setError(
                  "We couldn't load our packages right now. Please try again.",
               );
            }
         } finally {
            if (!isCancelled) {
               setIsLoading(false);
            }
         }
      }

      fetchPackages();

      return () => {
         isCancelled = true;
      };
   }, [refetchToken]);

   const { featuredPackage, compactPackages, morePackages } = useMemo(() => {
      // FIX (Bug 5): order by the admin's display order (ID breaks ties)
      const availablePackages = allPackages
         .filter((pkg) => pkg.isAvailable)
         .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id - b.id);

      // FIX (Bug 5): the featured package is the big card wherever it sits in the order.
      // With none featured, fall back to the old behaviour (last of the first three).
      const featured =
         availablePackages.find((pkg) => pkg.isFeatured) ??
         availablePackages[Math.min(DEFAULT_VISIBLE_COUNT, availablePackages.length) - 1];

      const otherPackages = availablePackages.filter((pkg) => pkg.id !== featured?.id);
      const compactCount = featured ? DEFAULT_VISIBLE_COUNT - 1 : DEFAULT_VISIBLE_COUNT;

      return {
         featuredPackage: featured,
         compactPackages: otherPackages.slice(0, compactCount),
         morePackages: otherPackages.slice(compactCount),
      };
   }, [allPackages]);

   function refetch() {
      setRefetchToken((prev) => prev + 1);
   }

   return {
      isLoading,
      error,
      featuredPackage,
      compactPackages,
      morePackages,
      refetch,
   };
}
