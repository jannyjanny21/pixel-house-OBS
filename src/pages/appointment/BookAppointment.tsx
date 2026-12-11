import { useEffect, useMemo, useState, type ComponentProps, type ReactNode, type SyntheticEvent } from 'react'
import {
   AlertCircleIcon,
   CalendarDays,
   CalendarHeart,
   Camera,
   Check,
   CheckCircle2,
   ChevronDown,
   Clock,
   Globe,
   Info,
   Mail,
   MapPin,
   PartyPopper,
   Phone,
   Plus,
   Store,
   User,
   Users,
   X,
   type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import HomeLayout from '@/layout/HomeLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { usePackages } from '@/hooks/usePackages'
import { useNavigate } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import {
   Popover,
   PopoverContent,
   PopoverTrigger,
} from '@/components/ui/popover'
import type { CreateAppointmentDto } from '@/types/appointments/CreateAppointmentDto'
import {
   Command,
   CommandEmpty,
   CommandGroup,
   CommandInput,
   CommandItem,
   CommandList,
} from '@/components/ui/command'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useCreateAppointment } from '@/hooks/useCreateAppointment'
import { formatPrice } from '@/lib/packageFormatters'
import { getBookedSlots } from '@/services/appointments.service'

// ---------------------------------------------------------------------------
// UI ENHANCEMENT: shared styles and small presentational helpers
// ---------------------------------------------------------------------------

// One look for every text field: white, clear border, roomy, orange focus ring
const fieldClass =
   'h-12 rounded-xl border border-slate-200 bg-white px-4 text-[15px] text-slate-800 shadow-sm placeholder:text-slate-400 focus-visible:border-[#ff6b2d] focus-visible:ring-3 focus-visible:ring-[#ff6b2d]/20'

const BOOKING_TYPE_META: Record<string, { icon: LucideIcon; hint: string }> = {
   'Online Booking': { icon: Globe, hint: 'Reserve a future date' },
   'Walk-In': { icon: Store, hint: 'Visiting the studio today' },
}

const SERVICE_TYPE_ICONS: Record<string, LucideIcon> = {
   'Studio Shoot': Camera,
   'Party Rentals': PartyPopper,
   Event: CalendarHeart,
}

// "2026-12-20" -> "Sunday, December 20, 2026" (local time so the day never shifts)
function formatLongDate(value: string): string {
   const [year, month, day] = value.split('-').map(Number)
   if (!year || !month || !day) return value
   return new Date(year, month - 1, day).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
   })
}

function StepHeader({
   step,
   title,
   description,
   done,
}: {
   step: number
   title: string
   description: string
   done: boolean
}) {
   return (
      <div className="flex items-start gap-3">
         <span
            className={cn(
               'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors',
               done ? 'bg-emerald-500 text-white' : 'bg-[#1f3a60] text-white',
            )}
            aria-hidden="true"
         >
            {done ? <Check className="h-4 w-4" /> : step}
         </span>
         <div>
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <p className="text-sm text-slate-500">{description}</p>
         </div>
      </div>
   )
}

function FieldLabel({ htmlFor, children }: { htmlFor?: string; children: ReactNode }) {
   return (
      <Label htmlFor={htmlFor} className="text-sm font-medium text-slate-700">
         {children} <span className="text-[#ff6b2d]">*</span>
      </Label>
   )
}

function IconInput({ icon: Icon, className, ...props }: { icon: LucideIcon } & ComponentProps<typeof Input>) {
   return (
      <div className="relative">
         <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
         <Input className={cn(fieldClass, 'pl-11', className)} {...props} />
      </div>
   )
}




const serviceTypes = [
   { label: 'Studio Shoot', value: 'Studio Shoot' },
   { label: 'Party Rentals', value: 'Party Rentals' },
   { label: 'Event', value: 'Event' },
]


const bookingTypes = [
   { label: 'Online Booking (Advance)', value: 'Online Booking' }, { label: 'Walk-In (Immediate)', value: 'Walk-In' },
]


const timeOptions = [
   '09:00', '10:00', '11:00', '12:00', '13:00', '14:00',
   '15:00', '16:00', '17:00', '18:00',
]

const formatTimeForDisplay = (time24: string): string => {
   const [hourStr] = time24.split(':');
   const hour = parseInt(hourStr, 10);

   if (hour === 12) return '12:00 PM';
   if (hour === 0) return '12:00 AM';

   const hour12 = hour % 12 || 12;
   const period = hour >= 12 ? 'PM' : 'AM';

   return `${hour12}:00 ${period}`;
};

// Returns the date as YYYY-MM-DD in the user's LOCAL timezone.
// Don't use toISOString() here: it returns UTC and can be off by a day.
const getLocalDateString = (date: Date = new Date()): string => {
   const year = date.getFullYear()
   const month = String(date.getMonth() + 1).padStart(2, '0')
   const day = String(date.getDate()).padStart(2, '0')
   return `${year}-${month}-${day}`
}



export default function BookAppointment() {
   const { compactPackages, morePackages, featuredPackage } = usePackages()
   const { submitAppointment, isSubmitting, error, setError } = useCreateAppointment()
   const navigate = useNavigate()
   const location = useLocation()

   useEffect(() => {
      const pkgId = (location.state as any)?.packageId
      if (typeof pkgId === 'number' && pkgId > 0) {
         setFormData((current) => ({
            ...current,
            packageIDs: current.packageIDs.includes(pkgId) ? current.packageIDs : [pkgId],
         }))
      }
   }, [location.state])

   const allPackages = useMemo(() => {
      const items = [featuredPackage, ...compactPackages, ...morePackages].filter(
         (pkg): pkg is NonNullable<typeof pkg> => Boolean(pkg),
      )
      return items
   }, [featuredPackage, compactPackages, morePackages])

   const [formData, setFormData] = useState<CreateAppointmentDto>({
      fullName: '',
      contactNumber: '',
      email: '',
      bookingType: 'Online Booking',
      serviceType: 'Studio Shoot',
      packageIDs: [],
      preferredDate: '',
      preferredTime: '',
   })


   const [submitMessage] = useState<string | null>(null)


   function updateField<K extends keyof CreateAppointmentDto>(
      key: K,
      value: CreateAppointmentDto[K],
   ) {
      setFormData((current) => ({
         ...current,
         [key]: value,
      }))
   }


   // Hide time slots that have already passed when today is the selected date
   const availableTimes = useMemo(() => {
      if (formData.preferredDate !== getLocalDateString()) return timeOptions
      const currentHour = new Date().getHours()
      return timeOptions.filter(
         (time) => parseInt(time.split(':')[0], 10) > currentHour,
      )
   }, [formData.preferredDate])

   // Clear a selected time that is no longer valid after the date changes
   useEffect(() => {
      if (formData.preferredTime && !availableTimes.includes(formData.preferredTime)) {
         setFormData((current) => ({ ...current, preferredTime: '' }))
      }
   }, [availableTimes, formData.preferredTime])

   // FEATURE 3: times already booked on the selected date
   const [slotsRefreshKey, setSlotsRefreshKey] = useState(0)
   // Results are stored with the date (+ refresh count) they belong to, so "loading"
   // can be worked out instead of set inside the effect (react-hooks/set-state-in-effect)
   const slotsKey = `${formData.preferredDate}#${slotsRefreshKey}`
   const [slotsResult, setSlotsResult] = useState<{ key: string; times: string[] }>({
      key: '',
      times: [],
   })

   useEffect(() => {
      if (!formData.preferredDate) return

      let isCancelled = false

      getBookedSlots(formData.preferredDate)
         .then((times) => {
            if (!isCancelled) setSlotsResult({ key: slotsKey, times })
         })
         .catch(() => {
            // If the check fails, leave every time selectable; the API still blocks duplicates
            if (!isCancelled) setSlotsResult({ key: slotsKey, times: [] })
         })

      return () => {
         isCancelled = true
      }
   }, [formData.preferredDate, slotsKey])

   const isLoadingSlots = formData.preferredDate !== '' && slotsResult.key !== slotsKey
   const bookedTimes = useMemo(
      () => (formData.preferredDate && !isLoadingSlots ? slotsResult.times : []),
      [formData.preferredDate, isLoadingSlots, slotsResult.times],
   )

   // FEATURE 3: clear the chosen time if it turns out to be booked
   useEffect(() => {
      if (formData.preferredTime && bookedTimes.includes(formData.preferredTime)) {
         setFormData((current) => ({ ...current, preferredTime: '' }))
      }
   }, [bookedTimes, formData.preferredTime])

   const allTimesBooked =
      formData.preferredDate !== '' &&
      availableTimes.length > 0 &&
      availableTimes.every((time) => bookedTimes.includes(time))


   const [packageOpen, setPackageOpen] = useState(false)
   const selectedPackages = allPackages.filter((pkg) =>
      formData.packageIDs.includes(pkg.id),
   )

   // FEATURE 1: total price of the selected packages
   const totalPrice = useMemo(
      () => selectedPackages.reduce((sum, pkg) => sum + (pkg.price ?? 0), 0),
      [selectedPackages],
   )


   function addPackage(packageId: number) {
      setFormData((current) => {
         if (current.packageIDs.includes(packageId)) return current

         return {
            ...current,
            packageIDs: [...current.packageIDs, packageId],
         }
      })
      setPackageOpen(false)
   }


   // Auto-dismiss for error alerts
   useEffect(() => {
      let errorTimeout: ReturnType<typeof setTimeout> | null = null

      if (error) {
         errorTimeout = setTimeout(() => {
            setError(null)
         }, 5000) // Auto-dismiss after 5 seconds
      }

      return () => {
         if (errorTimeout) clearTimeout(errorTimeout)
      }
   }, [error, setError])



   //VALIDATION
   function validateForm(data: CreateAppointmentDto): string | null {
      if (!data.fullName.trim()) return 'Please enter your full name.'
      if (!data.contactNumber.trim()) return 'Please enter your contact number.'

      const phonePattern = /^09\d{9}$/
      if (!phonePattern.test(data.contactNumber.trim())) {
         return 'Contact number must be a valid PH mobile number (e.g. 09xxxxxxxxx).'
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!data.email.trim() || !emailPattern.test(data.email.trim())) {
         return 'Please enter a valid email address.'
      }

      if (!data.preferredDate) return 'Please select a preferred date.'

      // Compare YYYY-MM-DD strings (local time) to avoid UTC/local timezone bugs
      const todayStr = getLocalDateString()
      if (data.preferredDate < todayStr) {
         return 'Preferred date cannot be in the past.'
      }

      if (!data.preferredTime) return 'Please select a preferred time.'

      // If booking for today, the time must not have already passed
      if (data.preferredDate === todayStr) {
         const [hour] = data.preferredTime.split(':').map(Number)
         if (hour <= new Date().getHours()) {
            return 'Preferred time has already passed. Please choose a later time.'
         }
      }

      if (data.packageIDs.length === 0) return 'Please select at least one package.'

      return null
   }



   async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
      event.preventDefault()

      const validationError = validateForm(formData)
      if (validationError) {
         setError(validationError)
         return
      }

      const result = await submitAppointment(formData)
      if (result) {
         navigate('/appointment-confirmation', {
            state: { appointment: result },
         })
      } else {
         // FEATURE 3: someone may have just taken this slot; reload the booked times
         setSlotsRefreshKey((key) => key + 1)
      }
   }


   // UI ENHANCEMENT: step check marks
   const isContactDone =
      formData.fullName.trim() !== '' &&
      /^09\d{9}$/.test(formData.contactNumber.trim()) &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
   const isSessionDone = formData.bookingType !== '' && formData.serviceType !== ''
   const isPackageDone = formData.packageIDs.length > 0
   const isScheduleDone = formData.preferredDate !== '' && formData.preferredTime !== ''

   function removePackage(packageId: number) {
      setFormData((current) => ({
         ...current,
         packageIDs: current.packageIDs.filter((id) => id !== packageId),
      }))
   }


   return (
      <HomeLayout>
         <section className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-10 lg:px-8">

            {/* Animated Alerts Container */}
            <div className="fixed top-[100px] left-0 right-0 z-[100] flex justify-center px-4 sm:px-6 lg:px-8 pointer-events-none">
               <div className="max-w-7xl space-y-3">
                  {/* Error Alert */}
                  <div
                     className={cn(
                        "transition-all duration-500 ease-in-out transform",
                        error
                           ? "opacity-100 translate-y-0"
                           : "opacity-0 -translate-y-4 pointer-events-none"
                     )}
                  >
                     {error && (
                        <Alert className="bg-white text-destructive border-destructive/50 shadow-lg">
                           <AlertCircleIcon className="h-4 w-4" />
                           <AlertTitle>Error</AlertTitle>
                           <AlertDescription>{error}</AlertDescription>
                        </Alert>
                     )}
                  </div>

               </div>
            </div>

            {/* overflow-clip (not overflow-hidden) keeps the rounded corners without breaking the sticky left panel */}
            {/* MOBILE: py-0 gap-0 removes the Card default padding (the white strip above the navy panel) */}
            <Card className="gap-0 overflow-clip rounded-[20px] border-0 bg-white py-0 shadow-[0_18px_50px_rgba(15,23,42,0.12)] sm:rounded-[24px]">

               <div className="grid h-full lg:min-h-[760px] lg:grid-cols-[0.85fr_1.3fr]">
                  <div className="h-full bg-[#203b62] px-6 py-7 text-white sm:px-10 sm:py-10">
                     {/* UI ENHANCEMENT: stays in view while the (longer) form scrolls on desktop */}
                     <div className="lg:sticky lg:top-28">
                     <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-300">
                           Pixel House Studio
                        </p>
                        <h2 className="mt-3 max-w-sm text-2xl font-black leading-tight sm:mt-4 sm:text-3xl">
                           Let&apos;s capture your moments together.
                        </h2>
                        <p className="mt-3 max-w-sm text-sm leading-6 text-slate-300 sm:mt-4">
                           Fill out the form to secure your slot and choose the package
                           that fits your session best.
                        </p>
                     </div>

                     {/* UI ENHANCEMENT: what happens after booking (desktop only, to keep phones short) */}
                     <ol className="mt-10 hidden space-y-4 text-sm lg:block">
                        {[
                           ['Send your request', 'It takes about a minute.'],
                           ['We review it', 'The studio confirms your slot.'],
                           ['Track your booking', 'Use your reference number on Check Booking.'],
                        ].map(([title, text], index) => (
                           <li key={title} className="flex gap-3">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-orange-300">
                                 {index + 1}
                              </span>
                              <div>
                                 <p className="font-semibold text-white">{title}</p>
                                 <p className="text-slate-300">{text}</p>
                              </div>
                           </li>
                        ))}
                     </ol>

                     <div className="mt-10 hidden space-y-4 text-sm font-medium text-slate-200 lg:block">
                        <div className="flex items-center gap-3">
                           <CheckCircle2 className="h-4 w-4 text-orange-300" />
                           Professional Equipment
                        </div>
                        <div className="flex items-center gap-3">
                           <CheckCircle2 className="h-4 w-4 text-orange-300" />
                           Expert Editing
                        </div>
                        <div className="flex items-center gap-3">
                           <CheckCircle2 className="h-4 w-4 text-orange-300" />
                           Quick Turnaround
                        </div>
                     </div>

                     <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-slate-200 sm:p-4 lg:mt-10">
                        <div className="flex items-center gap-2 font-semibold">
                           <MapPin className="h-4 w-4 text-orange-300" />
                           Pixel House Studio
                        </div>
                        <p className="mt-2 text-slate-300">
                           Located at Tomas Claudio, Bagsakan, Dipolog City.
                        </p>
                     </div>
                     </div>
                  </div>

                  <CardContent className="h-full bg-slate-50/60 px-3 py-6 sm:px-8 sm:py-8 lg:px-10">
                     <div className="mb-5 px-1 sm:mb-8 sm:px-0">
                        <h1 className="text-xl font-black tracking-tight text-[#1f3a60] sm:text-2xl">Book a Session</h1>
                        <p className="mt-1 text-sm text-slate-500">
                           Fields marked <span className="text-[#ff6b2d]">*</span> are required.
                        </p>
                     </div>

                     <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6" noValidate>
                        {submitMessage && (
                           <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                              {submitMessage}
                           </div>
                        )}

                        {/* ---------- STEP 1: CONTACT ---------- */}
                        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                           <StepHeader
                              step={1}
                              title="Your details"
                              description="So we can reach you about your booking."
                              done={isContactDone}
                           />

                           <div className="grid gap-4 sm:grid-cols-2">
                              <div className="space-y-2">
                                 <FieldLabel htmlFor="fullName">Full Name</FieldLabel>
                                 <IconInput
                                    icon={User}
                                    id="fullName"
                                    autoComplete="name"
                                    value={formData.fullName}
                                    onChange={(event) =>
                                       updateField('fullName', event.target.value)
                                    }
                                    placeholder="Juan Dela Cruz"
                                 />
                              </div>

                              <div className="space-y-2">
                                 <FieldLabel htmlFor="contactNumber">Mobile Number</FieldLabel>
                                 <IconInput
                                    icon={Phone}
                                    id="contactNumber"
                                    type="tel"
                                    inputMode="numeric"
                                    autoComplete="tel"
                                    value={formData.contactNumber}
                                    onChange={(event) =>
                                       // digits only (max 11), so a pasted "0917 123 4567" still works
                                       updateField('contactNumber', event.target.value.replace(/\D/g, '').slice(0, 11))
                                    }
                                    placeholder="09171234567"
                                 />
                                 <p className="text-xs text-slate-400">11 digits, starting with 09</p>
                              </div>
                           </div>

                           <div className="space-y-2">
                              <FieldLabel htmlFor="email">Email Address</FieldLabel>
                              <IconInput
                                 icon={Mail}
                                 id="email"
                                 type="email"
                                 autoComplete="email"
                                 value={formData.email}
                                 onChange={(event) => updateField('email', event.target.value)}
                                 placeholder="juan@example.com"
                              />
                              <p className="text-xs text-slate-400">
                                 You&apos;ll need this with your reference number to check your booking.
                              </p>
                           </div>
                        </section>

                        {/* ---------- STEP 2: SESSION ---------- */}
                        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                           <StepHeader
                              step={2}
                              title="Your session"
                              description="How you're booking and what it's for."
                              done={isSessionDone}
                           />

                           <div className="space-y-3">
                              <FieldLabel>Booking Type</FieldLabel>
                              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Booking type">
                                 {bookingTypes.map((option) => {
                                    const isActive = formData.bookingType === option.value
                                    const meta = BOOKING_TYPE_META[option.value]
                                    const Icon = meta?.icon ?? Globe

                                    return (
                                       <button
                                          key={option.value}
                                          type="button"
                                          role="radio"
                                          aria-checked={isActive}
                                          onClick={() => updateField('bookingType', option.value)}
                                          className={cn(
                                             'flex items-center gap-3 rounded-xl border p-4 text-left transition',
                                             isActive
                                                ? 'border-[#ff6b2d] bg-[#fff4ee] ring-2 ring-[#ff6b2d]/20'
                                                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                                          )}
                                       >
                                          <span
                                             className={cn(
                                                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                                                isActive ? 'bg-[#ff6b2d] text-white' : 'bg-slate-100 text-slate-500',
                                             )}
                                          >
                                             <Icon className="h-5 w-5" />
                                          </span>
                                          <span className="flex-1">
                                             <span className="block text-sm font-semibold text-slate-800">
                                                {option.value === 'Walk-In' ? 'Walk-In' : 'Online Booking'}
                                             </span>
                                             <span className="block text-xs text-slate-500">{meta?.hint ?? option.label}</span>
                                          </span>
                                          {isActive && <Check className="h-4 w-4 text-[#ff6b2d]" />}
                                       </button>
                                    )
                                 })}
                              </div>
                           </div>

                           <div className="space-y-3">
                              <FieldLabel>Service Type</FieldLabel>
                              <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Service type">
                                 {serviceTypes.map((option) => {
                                    const isActive = formData.serviceType === option.value
                                    const Icon = SERVICE_TYPE_ICONS[option.value] ?? Camera

                                    return (
                                       <button
                                          key={option.value}
                                          type="button"
                                          role="radio"
                                          aria-checked={isActive}
                                          onClick={() => updateField('serviceType', option.value)}
                                          className={cn(
                                             'flex flex-col items-center gap-2 rounded-xl border px-2 py-4 text-sm font-semibold transition',
                                             isActive
                                                ? 'border-[#ff6b2d] bg-[#fff4ee] text-[#ff6b2d] ring-2 ring-[#ff6b2d]/20'
                                                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50',
                                          )}
                                       >
                                          <Icon className="h-5 w-5" />
                                          <span className="text-center leading-tight">{option.label}</span>
                                       </button>
                                    )
                                 })}
                              </div>
                           </div>
                        </section>

                        {/* ---------- STEP 3: PACKAGES ---------- */}
                        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                           <StepHeader
                              step={3}
                              title="Choose your package"
                              description="Pick one or more. You can remove any before confirming."
                              done={isPackageDone}
                           />

                           <Popover open={packageOpen} onOpenChange={setPackageOpen}>
                              <PopoverTrigger
                                 role="combobox"
                                 aria-expanded={packageOpen}
                                 className={cn(
                                    'flex h-12 w-full items-center justify-between rounded-xl border px-4 text-[13px] shadow-sm transition sm:text-[15px]',
                                    selectedPackages.length === 0
                                       ? 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                                       : 'border-dashed border-slate-300 bg-slate-50 text-slate-600 hover:bg-slate-100',
                                 )}
                              >
                                 <span className="flex items-center gap-2">
                                    <Plus className="h-4 w-4 text-[#ff6b2d]" />
                                    {selectedPackages.length === 0 ? 'Select a package' : 'Add another package'}
                                 </span>
                                 <ChevronDown className="h-4 w-4 opacity-50" />
                              </PopoverTrigger>

                              {/* w-(--anchor-width): Base UI's variable, so the list is as wide as the button */}
                              <PopoverContent align="start" className="w-(--anchor-width) max-w-[calc(100vw-2rem)] rounded-2xl p-0">
                                 <Command>
                                    <CommandInput placeholder="Search packages..." />
                                    <CommandList>
                                       <CommandEmpty>No package found.</CommandEmpty>
                                       <CommandGroup>
                                          {allPackages.map((pkg) => {
                                             const isSelected = formData.packageIDs.includes(pkg.id)

                                             return (
                                                <CommandItem
                                                   key={pkg.id}
                                                   value={`${pkg.id} ${pkg.type}`}
                                                   disabled={isSelected}
                                                   onSelect={() => addPackage(pkg.id)}
                                                   className="items-start gap-3 rounded-xl px-3 py-3"
                                                >
                                                   <Check
                                                      className={cn(
                                                         'mt-0.5 h-4 w-4 shrink-0 text-emerald-500',
                                                         isSelected ? 'opacity-100' : 'opacity-0',
                                                      )}
                                                   />
                                                   <div className="min-w-0 flex-1">
                                                      <div className="flex items-center justify-between gap-3">
                                                         <span className="font-semibold text-slate-800">{pkg.type}</span>
                                                         <span className="font-bold text-[#1f3a60]">₱{formatPrice(pkg.price)}</span>
                                                      </div>
                                                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                                                         <Users className="h-3 w-3" />
                                                         Up to {pkg.maxPersons} {pkg.maxPersons === 1 ? 'person' : 'persons'}
                                                         {isSelected && <span className="ml-1 text-emerald-600">· Added</span>}
                                                      </p>
                                                      {pkg.inclusion.length > 0 && (
                                                         <p className="mt-0.5 truncate text-xs text-slate-400">
                                                            {pkg.inclusion.join(' · ')}
                                                         </p>
                                                      )}
                                                   </div>
                                                </CommandItem>
                                             )
                                          })}
                                       </CommandGroup>
                                    </CommandList>
                                 </Command>
                              </PopoverContent>
                           </Popover>

                           {selectedPackages.length > 0 && (
                              <div className="space-y-3">
                                 {selectedPackages.map((pkg) => (
                                    <div
                                       key={pkg.id}
                                       className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4"
                                    >
                                       <div className="min-w-0 flex-1">
                                          <div className="flex items-baseline justify-between gap-3">
                                             <span className="font-semibold text-slate-800">{pkg.type}</span>
                                             <span className="font-bold text-[#1f3a60]">₱{formatPrice(pkg.price)}</span>
                                          </div>
                                          {pkg.description && (
                                             <p className="mt-1 text-sm text-slate-500">{pkg.description}</p>
                                          )}
                                          {pkg.inclusion?.length > 0 && (
                                             <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                                                {pkg.inclusion.map((item, index) => (
                                                   <li key={`${item}-${index}`} className="flex items-center gap-1 text-xs text-slate-600">
                                                      <Check className="h-3 w-3 text-emerald-500" />
                                                      {item}
                                                   </li>
                                                ))}
                                             </ul>
                                          )}
                                       </div>

                                       <button
                                          type="button"
                                          onClick={() => removePackage(pkg.id)}
                                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                                          aria-label={`Remove ${pkg.type}`}
                                          title="Remove"
                                       >
                                          <X className="h-4 w-4" />
                                       </button>
                                    </div>
                                 ))}

                                 {/* FEATURE 1: total price summary */}
                                 <div className="flex items-center justify-between rounded-xl border border-[#ff6b2d]/30 bg-[#fff4ee] px-4 py-3">
                                    <div>
                                       <p className="text-sm font-semibold text-slate-800">Total</p>
                                       <p className="text-xs text-slate-500">
                                          {selectedPackages.length} {selectedPackages.length === 1 ? 'package' : 'packages'} selected
                                       </p>
                                    </div>
                                    <span className="text-xl font-black text-[#ff6b2d]">₱{formatPrice(totalPrice)}</span>
                                 </div>
                              </div>
                           )}
                        </section>

                        {/* ---------- STEP 4: SCHEDULE ---------- */}
                        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                           <StepHeader
                              step={4}
                              title="Pick a date and time"
                              description="Choose when you'd like to come in."
                              done={isScheduleDone}
                           />

                           <div className="space-y-2">
                              <FieldLabel htmlFor="preferredDate">Preferred Date</FieldLabel>
                              <IconInput
                                 icon={CalendarDays}
                                 id="preferredDate"
                                 type="date"
                                 min={getLocalDateString()}
                                 value={formData.preferredDate}
                                 onChange={(event) =>
                                    updateField('preferredDate', event.target.value)
                                 }
                                 className="sm:max-w-xs"
                              />
                              {formData.preferredDate && (
                                 <p className="text-xs font-medium text-slate-500">
                                    {formatLongDate(formData.preferredDate)}
                                 </p>
                              )}
                           </div>

                           {/* UI ENHANCEMENT: time buttons instead of a dropdown (FEATURE 3 booked times kept) */}
                           <div className="space-y-3">
                              <div className="flex items-center justify-between gap-3">
                                 <FieldLabel>Preferred Time</FieldLabel>
                                 {formData.preferredDate && !isLoadingSlots && availableTimes.length > 0 && (
                                    <span className="flex items-center gap-3 text-xs text-slate-400">
                                       <span className="flex items-center gap-1">
                                          <span className="h-2.5 w-2.5 rounded-full border border-slate-300 bg-white" /> Open
                                       </span>
                                       <span className="flex items-center gap-1">
                                          <span className="h-2.5 w-2.5 rounded-full bg-slate-200" /> Booked
                                       </span>
                                    </span>
                                 )}
                              </div>

                              {!formData.preferredDate ? (
                                 <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-500">
                                    <Info className="h-4 w-4 shrink-0 text-slate-400" />
                                    Pick a date first to see available times.
                                 </div>
                              ) : isLoadingSlots ? (
                                 <div className="grid grid-cols-3 gap-2 sm:grid-cols-5" aria-busy="true">
                                    {availableTimes.map((time) => (
                                       <div key={time} className="h-11 animate-pulse rounded-xl bg-slate-100" />
                                    ))}
                                 </div>
                              ) : availableTimes.length === 0 ? (
                                 <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-800">
                                    <Clock className="h-4 w-4 shrink-0" />
                                    No more times are left today. Please choose another date.
                                 </div>
                              ) : (
                                 <div className="grid grid-cols-3 gap-2 sm:grid-cols-5" role="radiogroup" aria-label="Preferred time">
                                    {availableTimes.map((time) => {
                                       // FEATURE 3: booked times can't be picked
                                       const isBooked = bookedTimes.includes(time)
                                       const isActive = formData.preferredTime === time

                                       return (
                                          <button
                                             key={time}
                                             type="button"
                                             role="radio"
                                             aria-checked={isActive}
                                             disabled={isBooked}
                                             onClick={() => updateField('preferredTime', time)}
                                             title={isBooked ? 'Already booked' : undefined}
                                             className={cn(
                                                'h-11 rounded-xl border text-sm font-semibold transition',
                                                isBooked
                                                   ? 'cursor-not-allowed border-transparent bg-slate-100 text-slate-400 line-through'
                                                   : isActive
                                                      ? 'border-[#ff6b2d] bg-[#ff6b2d] text-white shadow-[0_6px_14px_rgba(255,107,45,0.3)]'
                                                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#ff6b2d] hover:text-[#ff6b2d]',
                                             )}
                                          >
                                             {formatTimeForDisplay(time)}
                                          </button>
                                       )
                                    })}
                                 </div>
                              )}

                              {allTimesBooked && !isLoadingSlots && (
                                 <p className="text-xs font-medium text-red-500">
                                    All times on this date are booked. Please choose another date.
                                 </p>
                              )}
                           </div>
                        </section>

                        {/* ---------- SUMMARY + SUBMIT ---------- */}
                        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                           <div className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:justify-between">
                              <span className="text-slate-500">
                                 {isScheduleDone
                                    ? `${formatLongDate(formData.preferredDate)} · ${formatTimeForDisplay(formData.preferredTime)}`
                                    : 'No date and time selected yet'}
                              </span>
                              <span className="font-bold text-slate-800">
                                 Total: <span className="text-[#ff6b2d]">₱{formatPrice(totalPrice)}</span>
                              </span>
                           </div>

                           <Button
                              type="submit"
                              disabled={isSubmitting}
                              className="h-14 w-full rounded-full bg-[#ff6b2d] text-base font-bold text-white shadow-[0_12px_24px_rgba(255,107,45,0.35)] hover:bg-[#ff5a17]"
                           >
                              {isSubmitting ? 'Sending your request...' : 'Confirm Booking'}
                           </Button>

                           <p className="text-center text-xs text-slate-400">
                              Your booking stays Pending until the studio confirms it. You&apos;ll get a reference number right away.
                           </p>
                        </div>
                     </form>
                  </CardContent>
               </div>
            </Card>
         </section>
      </HomeLayout>
   )
}
