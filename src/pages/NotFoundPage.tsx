// src/pages/NotFoundPage.tsx
// FIX (Bug 2): shown for any URL that has no route, instead of a blank white page
import { useNavigate } from 'react-router-dom'
import { Camera } from 'lucide-react'
import { Button } from '@/components/ui/button'
import HomeLayout from '@/layout/HomeLayout.tsx'

export default function NotFoundPage() {
   const navigate = useNavigate()

   return (
      <HomeLayout>
         <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500 shadow-sm">
               <Camera className="h-4 w-4" />
               Page not found
            </div>

            <h1 className="text-5xl font-black tracking-tight text-[#1f3a60]">404</h1>

            <p className="mt-4 text-base text-slate-500">
               The page you're looking for doesn't exist or may have been moved.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
               <Button
                  onClick={() => navigate('/')}
                  variant="outline"
                  className="h-12 rounded-full border-[#ff6b2d] px-6 font-bold text-[#ff6b2d] hover:bg-[#ff6b2d] hover:text-white"
               >
                  Back to Home
               </Button>
               <Button
                  onClick={() => navigate('/book-appointments')}
                  className="h-12 rounded-full bg-[#ff6b2d] px-6 font-bold text-white hover:bg-[#ff5a17]"
               >
                  Book Now
               </Button>
            </div>
         </section>
      </HomeLayout>
   )
}
