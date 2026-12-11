import { useState, type ReactNode } from 'react'
import {
   LayoutDashboard,
   Calendar,
   BookOpen,
   LogOut,
   Package,
   Book,
   Menu,
   X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import pixelHouseLogo from '@/assets/pixelhouselogo.jpg'
import { useAuth } from '@/hooks/useAuth'
import ProtectedRoute from '@/routes/ProtectedRoutes'

type ALProps = {
   children: ReactNode
}

const navItems = [
   {
      label: 'Dashboard',
      icon: LayoutDashboard,
      href: '/admin/dashboard',
   },
   {
      label: 'Bookings',
      icon: BookOpen,
      href: '/admin/bookings'
   },
   {
      label: 'Calendar',
      icon: Calendar,
      href: '/admin/calendar'
   },
   {
      label: 'Manage Packages',
      icon: Package,
      href: '/admin/packages'
   },
   {
      label: 'Manage Portfolio',
      icon: Book,
      href: '/admin/manage-portfolio'
   },
]

function AdminLayoutContent({ children }: ALProps) {
   const { logout } = useAuth()
   const [isSidebarOpen, setIsSidebarOpen] = useState(false)

   const handleLogout = () => {
      logout()
   }

   return (
      <div className="flex h-screen bg-slate-100 overflow-hidden">
         {/* Sidebar */}
         <div className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-[#1e2a44] text-white transition-transform duration-300
        md:relative md:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
            <div className="flex h-full flex-col">
               {/* Logo/Header */}
               <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
                  <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white/10">
                     <img
                        src={pixelHouseLogo}
                        alt="Pixel House Studio"
                        className="h-9 w-9 object-contain"
                     />
                  </div>
                  <div className="flex-1">
                     <div className="font-bold tracking-tight">Pixel House</div>
                     <div className="text-xs text-slate-400">Admin Panel</div>
                  </div>

                  {/* FIX (Bug 1): close button, only shown on mobile */}
                  <button
                     type="button"
                     onClick={() => setIsSidebarOpen(false)}
                     className="flex h-9 w-9 items-center justify-center rounded-md text-slate-300 transition hover:bg-white/10 hover:text-white md:hidden"
                     aria-label="Close menu"
                  >
                     <X className="h-5 w-5" />
                  </button>
               </div>

               {/* Navigation */}
               <nav className="flex-1 overflow-y-auto px-3 py-6">
                  <div className="space-y-1">
                     {navItems.map((item) => {
                        const Icon = item.icon
                        const isActive = window.location.pathname === item.href

                        return (
                           <a
                              key={item.label}
                              href={item.href}
                              onClick={() => setIsSidebarOpen(false)}
                              className={`
                      flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all
                      ${isActive
                                    ? 'bg-[#ff6b2d] text-white shadow-md'
                                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                                 }
                    `}
                           >
                              <Icon className="h-5 w-5" />
                              {item.label}
                           </a>
                        )
                     })}
                  </div>
               </nav>

               {/* Logout */}
               <div className="border-t border-white/10 p-4">
                  <Button
                     onClick={handleLogout}
                     variant="ghost"
                     className="w-full justify-start gap-3 text-slate-300 hover:bg-white/10 hover:text-white"
                  >
                     <LogOut className="h-5 w-5" />
                     Logout
                  </Button>
               </div>
            </div>
         </div>

         {/* Main Content Area */}
         <div className="flex-1 flex flex-col overflow-hidden">

            {/* FIX (Bug 1): mobile top bar with a menu button to open the sidebar */}
            <header className="flex items-center gap-3 border-b border-white/10 bg-[#1e2a44] px-4 py-3 text-white md:hidden">
               <button
                  type="button"
                  onClick={() => setIsSidebarOpen(true)}
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-white/20 transition hover:bg-white/10"
                  aria-label="Open menu"
                  aria-expanded={isSidebarOpen}
               >
                  <Menu className="h-5 w-5" />
               </button>
               <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-white/10">
                  <img
                     src={pixelHouseLogo}
                     alt="Pixel House Studio"
                     className="h-7 w-7 object-contain"
                  />
               </div>
               <div className="font-bold tracking-tight">Pixel House Admin</div>
            </header>

            {/* Page Content */}
            {/* MOBILE: less padding on phones so content has room */}
            <main className="flex-1 overflow-auto p-4 sm:p-6">
               {children}
            </main>
         </div>

         {/* Mobile Sidebar Backdrop */}
         {isSidebarOpen && (
            <div
               className="fixed inset-0 bg-black/50 z-40 md:hidden"
               onClick={() => setIsSidebarOpen(false)}
            />
         )}
      </div>
   )
}

export default function AdminLayout({ children }: ALProps) {
   return (
      <ProtectedRoute>
         <AdminLayoutContent>{children}</AdminLayoutContent>
      </ProtectedRoute>
   )
}
