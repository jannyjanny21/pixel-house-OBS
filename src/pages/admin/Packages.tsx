import { useState } from 'react'
import { AlertCircle, CheckCircle2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
   AlertDialog,
   AlertDialogAction,
   AlertDialogCancel,
   AlertDialogContent,
   AlertDialogDescription,
   AlertDialogFooter,
   AlertDialogHeader,
   AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import AdminLayout from '@/layout/AdminLayout'
import PackageCard from '@/components/packages/PackageCard'
import PackageFormDialog from '@/components/packages/PackageFormDialog'
import { usePackages } from '@/hooks/useManagePackages'
import type { GetPackageDto } from '@/types/packages/GetPackageDto'
import type { CreatePackageDto } from '@/types/packages/CreatePackageDto'
import type { UpdatePackageDto } from '@/types/packages/UpdatePackageDto'

export default function ManagePackages() {
   const { packages, isLoading, error, addPackage, editPackage, removePackage } = usePackages()

   const [formOpen, setFormOpen] = useState(false)
   const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
   const [selectedPackage, setSelectedPackage] = useState<GetPackageDto | undefined>(undefined)

   const [deleteTarget, setDeleteTarget] = useState<GetPackageDto | null>(null)
   const [isDeleting, setIsDeleting] = useState(false)
   const [deleteError, setDeleteError] = useState<string | null>(null)
   // FIX (Bug 4): tells the admin whether the package was deleted or archived
   const [deleteNotice, setDeleteNotice] = useState<{ archived: boolean; text: string } | null>(null)

   const openCreateForm = () => {
      setFormMode('create')
      setSelectedPackage(undefined)
      setFormOpen(true)
   }

   const openEditForm = (pkg: GetPackageDto) => {
      setFormMode('edit')
      setSelectedPackage(pkg)
      setFormOpen(true)
   }

   const handleFormSubmit = async (dto: CreatePackageDto | UpdatePackageDto) => {
      if (formMode === 'create') {
         await addPackage(dto as CreatePackageDto)
      } else if (selectedPackage) {
         await editPackage(selectedPackage.id, dto)
      }
   }

   const confirmDelete = async () => {
      if (!deleteTarget) return
      setIsDeleting(true)
      setDeleteError(null)
      setDeleteNotice(null)
      try {
         const result = await removePackage(deleteTarget.id)
         setDeleteNotice({ archived: result.archived, text: result.message })
         setDeleteTarget(null)
      } catch {
         setDeleteError('Failed to delete this package. Please try again.')
      } finally {
         setIsDeleting(false)
      }
   }

   return (
      <AdminLayout>
         {/* MOBILE: title and button stack on phones */}
         <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
               <h1 className="text-2xl font-bold text-slate-800">Manage Packages</h1>
               <p className="text-slate-500">Create, update, and manage your studio packages.</p>
            </div>
            <Button onClick={openCreateForm} className="w-full bg-[#ff6b2d] hover:bg-[#e85f27] sm:w-auto">
               <Plus className="mr-2 h-4 w-4" />
               Add Package
            </Button>
         </div>

         {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
               <AlertCircle className="h-4 w-4" />
               {error}
            </div>
         )}

         {deleteNotice && (
            <div
               className={`mb-4 flex items-start gap-2 rounded-lg border p-3 text-sm ${deleteNotice.archived
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  }`}
            >
               {deleteNotice.archived ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
               ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
               )}
               <span className="flex-1">{deleteNotice.text}</span>
               <button
                  type="button"
                  onClick={() => setDeleteNotice(null)}
                  className="text-xs font-semibold opacity-70 hover:opacity-100"
               >
                  Dismiss
               </button>
            </div>
         )}

         {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
               {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-72 rounded-xl" />
               ))}
            </div>
         ) : packages.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center text-slate-500">
               <p className="mb-3">No packages yet.</p>
               <Button variant="outline" onClick={openCreateForm}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create your first package
               </Button>
            </div>
         ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
               {packages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} onEdit={openEditForm} onDelete={setDeleteTarget} />
               ))}
            </div>
         )}

         <PackageFormDialog
            open={formOpen}
            onOpenChange={setFormOpen}
            mode={formMode}
            initialData={selectedPackage}
            onSubmit={handleFormSubmit}
         />

         <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
            <AlertDialogContent>
               <AlertDialogHeader>
                  <AlertDialogTitle>Delete "{deleteTarget?.type}"?</AlertDialogTitle>
                  <AlertDialogDescription>
                     If any booking uses this package, it will be marked as Unavailable instead
                     (hidden from customers) so past bookings and sales stay correct. Otherwise it
                     will be permanently removed.
                  </AlertDialogDescription>
               </AlertDialogHeader>
               {deleteError && <p className="text-sm text-red-500">{deleteError}</p>}
               <AlertDialogFooter>
                  <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                     onClick={confirmDelete}
                     disabled={isDeleting}
                     className="bg-red-600 hover:bg-red-700"
                  >
                     {isDeleting ? 'Deleting...' : 'Delete'}
                  </AlertDialogAction>
               </AlertDialogFooter>
            </AlertDialogContent>
         </AlertDialog>
      </AdminLayout >
   )
}
