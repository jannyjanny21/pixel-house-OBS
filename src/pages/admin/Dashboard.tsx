import AdminLayout from '@/layout/AdminLayout'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useDashboard } from "@/hooks/useDashboard"
import { formatCurrency, formatMonthYear, formatShortDate } from "@/lib/salesFormatters"
import { useNavigate } from "react-router-dom"
import { getStatusMeta } from "@/lib/bookingStatus"


export default function Dashboard() {
   const navigate = useNavigate();
   const {
      dailySales,
      monthlySales,
      yearlySales,
      pendingRequestsCount,
      totalLifetimeRevenue,
      totalBookings,
      recentBookings,
      isLoading,
      error,
      refetch,
   } = useDashboard();

   const now = new Date();

   if (isLoading) {
      return (
         <AdminLayout>
            <div className="flex h-64 items-center justify-center text-slate-500">
               Loading dashboard...
            </div>
         </AdminLayout>
      );
   }

   if (error) {
      return (
         <AdminLayout>
            <div className="flex h-64 flex-col items-center justify-center gap-4 text-slate-500">
               <p>{error}</p>
               <Button variant="outline" onClick={refetch}>
                  Try Again
               </Button>
            </div>
         </AdminLayout>
      );
   }



   return (
      <AdminLayout>
         <div className="space-y-8">
            {/* Stats Cards Row */}
            {/* MOBILE: two cards per row on phones, with smaller text */}
            <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
               {/* Daily Sales */}
               <div className="@container bg-gradient-to-br from-cyan-400 to-cyan-500 rounded-2xl p-4 sm:p-6 text-white shadow-lg">
                  <div className="flex justify-between items-start gap-2">
                     <p className="text-xs sm:text-sm font-medium opacity-90">Daily Sales</p>
                     <div className="text-xl sm:text-4xl leading-none opacity-75">📅</div>
                  </div>
                  <p className="mt-2 sm:mt-3 whitespace-nowrap text-[clamp(1rem,11cqw,1.875rem)] font-bold leading-tight tabular-nums">
                     {formatCurrency(dailySales)}
                  </p>
                  <p className="text-xs sm:text-sm mt-2 sm:mt-4 opacity-90">{formatShortDate(now)}</p>
               </div>

               {/* Monthly Sales */}
               <div className="@container bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-4 sm:p-6 text-white shadow-lg">
                  <div className="flex justify-between items-start gap-2">
                     <p className="text-xs sm:text-sm font-medium opacity-90">Monthly Sales</p>
                     <div className="text-xl sm:text-4xl leading-none opacity-75">📊</div>
                  </div>
                  <p className="mt-2 sm:mt-3 whitespace-nowrap text-[clamp(1rem,11cqw,1.875rem)] font-bold leading-tight tabular-nums">
                     {formatCurrency(monthlySales)}
                  </p>
                  <p className="text-xs sm:text-sm mt-2 sm:mt-4 opacity-90">{formatMonthYear(now)}</p>
               </div>

               {/* Yearly Sales */}
               <div className="@container bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-4 sm:p-6 text-white shadow-lg">
                  <div className="flex justify-between items-start gap-2">
                     <p className="text-xs sm:text-sm font-medium opacity-90">Yearly Sales</p>
                     <div className="text-xl sm:text-4xl leading-none opacity-75">📈</div>
                  </div>
                  <p className="mt-2 sm:mt-3 whitespace-nowrap text-[clamp(1rem,11cqw,1.875rem)] font-bold leading-tight tabular-nums">
                     {formatCurrency(yearlySales)}
                  </p>
                  <p className="text-xs sm:text-sm mt-2 sm:mt-4 opacity-90">{now.getFullYear()}</p>
               </div>

               {/* Pending Requests */}
               <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl p-4 sm:p-6 text-white shadow-lg">
                  <div className="flex justify-between items-start gap-2">
                     <p className="text-xs sm:text-sm font-medium opacity-90">Pending Requests</p>
                     <div className="text-xl sm:text-4xl leading-none opacity-75">⏰</div>
                  </div>
                  <p className="mt-2 sm:mt-3 text-2xl sm:text-4xl font-bold leading-tight">{pendingRequestsCount}</p>
                  <p className="text-xs sm:text-sm mt-2 sm:mt-4 opacity-90">Action needed</p>
               </div>
            </div>

            {/* Total Stats Bar */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6">
               <div className="bg-slate-800 text-white rounded-2xl p-5 sm:p-8 flex items-center gap-4 sm:gap-6">
                  <div className="bg-white/10 p-3 sm:p-4 rounded-xl shrink-0">💰</div>
                  <div className="min-w-0">
                     <p className="text-slate-400 text-xs sm:text-sm">TOTAL LIFETIME REVENUE</p>
                     <p className="text-2xl sm:text-4xl font-bold mt-1 break-words">
                        {formatCurrency(totalLifetimeRevenue)}
                     </p>
                  </div>
               </div>

               <div className="bg-slate-800 text-white rounded-2xl p-5 sm:p-8 flex items-center gap-4 sm:gap-6">
                  <div className="bg-white/10 p-3 sm:p-4 rounded-xl shrink-0">📸</div>
                  <div className="min-w-0">
                     <p className="text-slate-400 text-xs sm:text-sm">TOTAL CONFIRMED BOOKINGS</p>
                     <p className="text-2xl sm:text-4xl font-bold mt-1">{totalBookings}</p>
                  </div>
               </div>
            </div>

            {/* Recent Bookings */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
               <div className="flex items-center justify-between gap-3 border-b px-4 py-4 sm:px-8 sm:py-5">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900">Recent Bookings</h2>
                  <Button variant="outline" className="rounded-full" onClick={() => navigate("/admin/bookings")}>
                     View All
                  </Button>
               </div>

               {/* MOBILE: stacked cards instead of a wide table on phones */}
               <ul className="divide-y md:hidden">
                  {recentBookings.length === 0 ? (
                     <li className="px-4 py-8 text-center text-sm text-slate-500">No recent bookings found.</li>
                  ) : (
                     recentBookings.map((booking) => (
                        <li key={booking.id} className="space-y-2 px-4 py-4">
                           <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                 <p className="text-xs font-medium text-slate-400">{booking.id}</p>
                                 <p className="font-semibold text-slate-900 break-words">{booking.customer}</p>
                              </div>
                              <p className="shrink-0 font-semibold text-slate-900">{formatCurrency(booking.amount)}</p>
                           </div>
                           <div className="flex flex-wrap items-center gap-1.5">
                              {booking.package.map((pkg, index) => (
                                 <span key={index} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-700">
                                    {pkg}
                                 </span>
                              ))}
                           </div>
                           <div className="flex items-center justify-between gap-3 text-sm">
                              <span className="text-slate-500">{booking.date}</span>
                              <Badge variant="outline" className={getStatusMeta(booking.status).className}>
                                 {getStatusMeta(booking.status).label}
                              </Badge>
                           </div>
                        </li>
                     ))
                  )}
               </ul>

               <div className="hidden overflow-x-auto md:block">
                  <table className="w-full">
                     <thead>
                        <tr className="border-b bg-slate-50 text-left text-sm text-slate-600">
                           <th className="px-8 py-4 font-medium">ID</th>
                           <th className="px-8 py-4 font-medium">Customer</th>
                           <th className="px-8 py-4 font-medium">Package</th>
                           <th className="px-8 py-4 font-medium">Date</th>
                           <th className="px-8 py-4 font-medium">Status</th>
                           <th className="px-8 py-4 font-medium text-right">Amount</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y">
                        {recentBookings.length === 0 ? (
                           <tr>
                              <td
                                 colSpan={6}
                                 className="px-8 py-8 text-center text-slate-500"
                              >
                                 No recent bookings found.
                              </td>
                           </tr>
                        ) : (
                           recentBookings.map((booking) => (
                              <tr key={booking.id} className="hover:bg-slate-50 transition">
                                 <td className="px-8 py-5 font-medium text-slate-900">
                                    {booking.id}
                                 </td>
                                 <td className="px-8 py-5 text-slate-700 font-semibold">
                                    {booking.customer}
                                 </td>
                                 <td className="px-8 py-5">
                                    <div className="flex flex-wrap gap-2">
                                       {booking.package.map((pkg, index) => (
                                          <span
                                             key={index}
                                             className="inline-block rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700 italic"
                                          >
                                             {pkg}
                                          </span>
                                       ))}
                                    </div>
                                 </td>
                                 <td className="px-8 py-5 text-slate-600">{booking.date}</td>
                                 <td className="px-8 py-5">
                                    <Badge
                                       variant="outline"
                                       className={getStatusMeta(booking.status).className}
                                    >
                                       {getStatusMeta(booking.status).label}
                                    </Badge>
                                 </td>
                                 <td className="px-8 py-5 text-right font-medium text-slate-900">
                                    {formatCurrency(booking.amount)}
                                 </td>
                              </tr>
                           ))
                        )}
                     </tbody>
                  </table>
               </div>
            </div>
         </div>
      </AdminLayout>
   );
}
