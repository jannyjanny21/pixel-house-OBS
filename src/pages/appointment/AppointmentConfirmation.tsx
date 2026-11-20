import { CheckCircle2 } from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import HomeLayout from '@/layout/HomeLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { GetAppointmentResponseDto } from '@/types/appointments/GetAppointmentResponseDto'

type ConfirmationLocationState = {
   appointment?: GetAppointmentResponseDto
}

export default function AppointmentConfirmation() {
   const location = useLocation()
   const navigate = useNavigate()
   const appointment = (location.state as ConfirmationLocationState | null)?.appointment

   if (!appointment) {
      return <Navigate to="/book-appointments" replace />
   }

   return (
      <HomeLayout>
         <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
            <Card className="border-0 shadow-[0_18px_50px_rgba(15,23,42,0.12)]">
               <CardHeader className="items-center text-center">
                  <CheckCircle2 className="h-16 w-16 text-emerald-500" />
                  <CardTitle className="mt-4 text-3xl font-black text-[#1f3a60]">
                     Appointment submitted successfully
                  </CardTitle>
                  <p className="text-sm text-slate-500">
                     Your booking request has been received. Please wait for confirmation from Pixel House Studio.
                  </p>
               </CardHeader>

               <CardContent className="space-y-6">
                  <div className="grid gap-4 rounded-xl bg-slate-50 p-5 sm:grid-cols-2">
                     <div>
                        <p className="text-xs font-semibold uppercase text-slate-500">Reference</p>
                        <p className="font-bold text-slate-800">#{appointment.id}</p>
                     </div>
                     <div>
                        <p className="text-xs font-semibold uppercase text-slate-500">Status</p>
                        <p className="font-bold capitalize text-slate-800">{appointment.status}</p>
                     </div>
                     <div>
                        <p className="text-xs font-semibold uppercase text-slate-500">Name</p>
                        <p className="font-medium text-slate-800">{appointment.fullName}</p>
                     </div>
                     <div>
                        <p className="text-xs font-semibold uppercase text-slate-500">Contact</p>
                        <p className="font-medium text-slate-800">{appointment.email}</p>
                     </div>
                     <div>
                        <p className="text-xs font-semibold uppercase text-slate-500">Preferred date</p>
                        <p className="font-medium text-slate-800">{appointment.preferredDate}</p>
                     </div>
                     <div>
                        <p className="text-xs font-semibold uppercase text-slate-500">Preferred time</p>
                        <p className="font-medium text-slate-800">{appointment.preferredTime}</p>
                     </div>
                  </div>

                  <div>
                     <p className="text-xs font-semibold uppercase text-slate-500">Package(s)</p>
                     <p className="mt-1 font-medium text-slate-800">
                        {appointment.packages.map((pkg) => pkg.type).join(', ')}
                     </p>
                  </div>

                  <Button
                     type="button"
                     className="h-12 w-full rounded-full bg-[#ff6b2d] font-bold text-white hover:bg-[#ff5a17]"
                     onClick={() => navigate('/')}
                  >
                     Return to Home
                  </Button>
               </CardContent>
            </Card>
         </section>
      </HomeLayout>
   )
}
