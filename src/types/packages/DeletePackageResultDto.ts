import type { GetPackageDto } from "./GetPackageDto";

// FIX (Bug 4): response of DELETE /packages/delete/{id}
export type DeletePackageResultDto = {
   deleted: boolean;
   archived: boolean;
   message: string;
   package?: GetPackageDto | null;
};
