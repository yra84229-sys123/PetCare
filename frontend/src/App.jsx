import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';

import Home from './pages/Home';
import Services from './pages/Services';
import About from './pages/About';
import Location from './pages/Location';
import PetCareTips from './pages/PetCareTips';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';

// User Dashboard imports
import UserLayout from './layouts/UserLayout';
import UserDashboard from './pages/user/Dashboard';
import UserBookings from './pages/user/Bookings';
import UserProfile from './pages/user/Profile';
import UserMyPets from './pages/user/MyPets';
import UserHealthRecords from './pages/user/HealthRecords';
import UserAdoptionRequests from './pages/user/AdoptionRequests';
import UserMyOrders from './pages/user/MyOrders';
import UserNotifications from './pages/user/Notifications';
import UserSettings from './pages/user/Settings';

// Admin Dashboard imports
import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/admin/Dashboard';
import AdminPets from './pages/admin/Pets';
import AdminOwners from './pages/admin/Owners';
import AdminBookings from './pages/admin/Bookings';
import AdminMessages from './pages/admin/Messages';
import AdminUsers from './pages/admin/Users';
import AdminServices from './pages/admin/Services';
import AdminProducts from './pages/admin/Products';
import AdminOrders from './pages/admin/Orders';
import AdminReports from './pages/admin/Reports';
import AdminSettings from './pages/admin/Settings';

function App() {
  return (
    <Router>
      <Routes>

        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/about" element={<About />} />
          <Route path="/location" element={<Location />} />
          <Route path="/pet-care-tips" element={<PetCareTips />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route path="/user" element={<UserLayout />}>
          <Route path="dashboard" element={<UserDashboard />} />
          <Route path="bookings" element={<UserBookings />} />
          <Route path="profile" element={<UserProfile />} />
          <Route path="pets" element={<UserMyPets />} />
          <Route path="health-records" element={<UserHealthRecords />} />
          <Route path="adoptions" element={<UserAdoptionRequests />} />
          <Route path="orders" element={<UserMyOrders />} />
          <Route path="notifications" element={<UserNotifications />} />
          <Route path="settings" element={<UserSettings />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="pets" element={<AdminPets />} />
          <Route path="owners" element={<AdminOwners />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="services" element={<AdminServices />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />

      </Routes>
    </Router>
  );
}

export default App;