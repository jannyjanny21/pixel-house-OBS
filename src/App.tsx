import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/homepage/HomePage'
import LoginPage from './pages/auth/LoginPage'
import BookAppointment from './pages/appointment/BookAppointment'
import AppointmentConfirmation from './pages/appointment/AppointmentConfirmation'
import Dashboard from './pages/admin/Dashboard'
import Booking from "./pages/admin/Booking"
import Calendar from './pages/admin/Calendar'
import Packages from './pages/admin/Packages'
import PortfolioHome from './pages/portfolio/PortfolioHome'
import Portfolios from './pages/admin/Portfolios'
import ContactUs from './pages/homepage/ContactUs'
import CheckBooking from './pages/appointment/CheckBooking'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/portfolio" element={<PortfolioHome />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/book-appointments" element={<BookAppointment />} />
      <Route path="/appointment-confirmation" element={<AppointmentConfirmation />} />
      <Route path="/contact" element={<ContactUs />} />
      <Route path="/check-booking" element={<CheckBooking />} /> {/* FEATURE 4 */}

      {/* Admin routes */}
      <Route path="/admin/dashboard" element={<Dashboard />} />
      <Route path="/admin/bookings" element={<Booking />} />
      <Route path="/admin/calendar" element={<Calendar />} />
      <Route path="/admin/packages" element={<Packages />} />
      <Route path="/admin/manage-portfolio" element={<Portfolios />} />

      {/* FIX (Bug 2): catch-all so unknown URLs show a 404 page instead of a blank screen */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
