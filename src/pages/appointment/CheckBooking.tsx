// src/pages/appointment/CheckBooking.tsx
// FEATURE 4: public page where customers check their booking status
import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CalendarDays, Clock, Loader2, Package, SearchCheck } from 'lucide-react'
import HomeLayout from '@/layout/HomeLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { checkBookingStatus } from '@/services/appointments.service'
import { getApiErrorMessage } from '@/lib/apiError'
import { getStatusMeta, normalizeStatus } from '@/lib/bookingStatus'
import { formatCurrency } from '@/lib/salesFormatters'
import type { BookingStatusResultDto } from '@/types/appointments/BookingStatusResultDto'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const STATUS_MESSAGES: Record<string, string> = {
   pending: 'We received your request. Pixel House Studio will review and confirm it soon.',
   confirmed: 'Your booking is confirmed. See you at the studio!',
   rejected: 'Sorry, this booking could not be accommodated. Please book another date or contact us.',
   cancelled: 'This booking was cancelled. Please contact us if you have questions.',
}

// "2026-12-20" -> "December 20, 2026" (built in local time so the day never shifts)
function formatDate(value: string): string {
   const [year, month, day] = value.split('-').map(Number)
   if (!year || !month || !day) return value
   return new Date(year, month - 1, day).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
   })
}

// "14:00:00" -> "2:00 PM"
function formatTime(value: string): string {
   const [hourText, minuteText = '00'] = value.split(':')
   const hour = Number(hourText)
   if (Number.isNaN(hour)) return value
   const period = hour >= 12 ? 'PM' : 'AM'
   const hour12 = hour % 12 || 12
   return `${hour12}:${minuteText.padStart(2, '0')} ${period}`
}

export default function CheckBooking() {
   const navigate = useNavigate()
   const [searchParams] = useSearchParams()

   // The confirmation page links here as /check-booking?ref=12
   const [reference, setReference] = useState(searchParams.get('ref') ?? '')
   const [email, setEmail] = useState('')
   const [result, setResult] = useState<BookingStatusResultDto | null>(null)
   const [error, setError] = useState<string | null>(null)
   const [isChecking, setIsChecking] = useState(false)

   async function handleSubmit(event: FormEvent) {
      event.preventDefault()
      setResult(null)
      setError(null)

      // Accept "12" or "#12"
      const referenceNumber = Number(reference.trim().replace(/^#/, ''))
      if (!Number.isInteger(referenceNumber) || referenceNumber < 1) {
         setError('Enter the reference number from your confirmation, e.g. #12.')
         return
      }
      if (!EMAIL_PATTERN.test(email.trim())) {
         setError('Enter the email address you used when booking.')
         return
      }

      setIsChecking(true)
      try {
         const data = await checkBookingStatus({ referenceNumber, email: email.trim() })
         setResult(data)
      } catch (err) {
         setError(
            getApiErrorMessage(err, 'Unable to check your booking right now. Please try again.'),
         )
      } finally {
         setIsChecking(false)
      }
   }

   const statusMeta = result ? getStatusMeta(result.status) : null
   const statusMessage = result ? STATUS_MESSAGES[normalizeStatus(result.status)] : null

   return (
      <HomeLayout>
         <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mb-8 text-center">
               <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#fff4ee]">
                  <SearchCheck className="h-7 w-7 text-[#ff6b2d]" />
               </div>
               <h1 className="text-3xl font-black tracking-tight text-[#1f3a60] sm:text-4xl">
                  Check Your Booking
               </h1>
               <p className="mt-3 text-sm text-slate-500">
                  Enter the reference number from your confirmation and the email you used when booking.
               </p>
            </div>

            <Card className="border-0 shadow-[0_18px_50px_rgba(15,23,42,0.12)]">
               <CardContent className="p-6 sm:p-8">
                  <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                     <div className="space-y-2">
                        <Label htmlFor="reference">Reference Number</Label>
                        <Input
                           id="reference"
                           inputMode="numeric"
                           value={reference}
                           onChange={(e) => setReference(e.target.value)}
                           placeholder="e.g. #12"
                           className="h-11"
                        />
                     </div>

                     <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                           id="email"
                           type="email"
                           value={email}
                           onChange={(e) => setEmail(e.target.value)}
                           placeholder="you@example.com"
                           className="h-11"
                        />
                     </div>

                     {error && (
                        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                           {error}
                        </p>
                     )}

                     <Button
                        type="submit"
                        disabled={isChecking}
                        className="h-12 w-full rounded-full bg-[#ff6b2d] text-base font-bold text-white hover:bg-[#ff5a17]"
                     >
                        {isChecking ? (
                           <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Checking...
                           </>
                        ) : (
                           'Check Status'
                        )}
                     </Button>
                  </form>
               </CardContent>
            </Card>

            {result && statusMeta && (
               <Card className="mt-6 border-0 shadow-[0_18px_50px_rgba(15,23,42,0.12)]">
                  <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
                     <div>
                        <p className="text-xs font-semibold uppercase text-slate-500">Reference</p>
                        <CardTitle className="text-2xl font-black text-[#1f3a60]">#{result.id}</CardTitle>
                     </div>
                     <Badge variant="outline" className={`px-3 py-1 text-sm ${statusMeta.className}`}>
                        {statusMeta.label}
                     </Badge>
                  </CardHeader>

                  <CardContent className="space-y-5">
                     {statusMessage && <p className="text-sm text-slate-600">{statusMessage}</p>}

                     <div className="grid gap-4 rounded-xl bg-slate-50 p-5 sm:grid-cols-2">
                        <div className="flex items-start gap-2">
                           <CalendarDays className="mt-0.5 h-4 w-4 text-slate-400" />
                           <div>
                              <p className="text-xs font-semibold uppercase text-slate-500">Date</p>
                              <p className="font-medium text-slate-800">{formatDate(result.preferredDate)}</p>
                           </div>
                        </div>
                        <div className="flex items-start gap-2">
                           <Clock className="mt-0.5 h-4 w-4 text-slate-400" />
                           <div>
                              <p className="text-xs font-semibold uppercase text-slate-500">Time</p>
                              <p className="font-medium text-slate-800">{formatTime(result.preferredTime)}</p>
                           </div>
                        </div>
                        <div className="flex items-start gap-2 sm:col-span-2">
                           <Package className="mt-0.5 h-4 w-4 text-slate-400" />
                           <div>
                              <p className="text-xs font-semibold uppercase text-slate-500">Package(s)</p>
                              <p className="font-medium text-slate-800">
                                 {result.packages.length > 0 ? result.packages.join(', ') : '—'}
                              </p>
                           </div>
                        </div>
                        <div>
                           <p className="text-xs font-semibold uppercase text-slate-500">Service</p>
                           <p className="font-medium text-slate-800">
                              {result.serviceType || '—'} · {result.bookingType}
                           </p>
                        </div>
                        <div>
                           <p className="text-xs font-semibold uppercase text-slate-500">Total</p>
                           <p className="font-bold text-[#ff6b2d]">{formatCurrency(result.totalPrice)}</p>
                        </div>
                     </div>

                     {normalizeStatus(result.status) === 'rejected' && (
                        <Button
                           type="button"
                           onClick={() => navigate('/book-appointments')}
                           className="h-11 w-full rounded-full bg-[#ff6b2d] font-bold text-white hover:bg-[#ff5a17]"
                        >
                           Book Another Date
                        </Button>
                     )}
                  </CardContent>
               </Card>
            )}
         </section>
      </HomeLayout>
   )
}
