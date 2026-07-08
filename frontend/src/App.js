import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Home from './pages/Home/Home';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Products from './pages/Products/Products';
import ProductDetail from './pages/ProductDetail/ProductDetail';
import Cart from './pages/Cart/Cart';
import Orders from './pages/Orders/Orders';
import Admin from './pages/Admin/Admin';
import NotFound from './pages/NotFound/NotFound';
import SizeGuide from './pages/SizeGuide/SizeGuide';
import Contact from './pages/Contact/Contact';
import Shipping from './pages/Shipping/Shipping';
import Returns from './pages/Returns/Returns';
import OrderSuccess from './pages/OrderSuccess/OrderSuccess';
import OrderTracking from './pages/OrderTracking/OrderTracking';
import Profile from './pages/Profile/Profile';

// Redirects to home if user is not an admin
const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user || user.role !== 'ROLE_ADMIN') return <Navigate to="/" />;
  return children;
};

// Redirects to login if user is not logged in
const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/"            element={<Home />} />
        <Route path="/login"       element={<Login />} />
        <Route path="/register"    element={<Register />} />
        <Route path="/products"    element={<Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/cart"        element={<Cart />} />
        <Route path="/orders"      element={<PrivateRoute><Orders /></PrivateRoute>} />
        <Route path="/order-success" element={<PrivateRoute><OrderSuccess /></PrivateRoute>} />
        <Route path="/orders/:id/track" element={<PrivateRoute><OrderTracking /></PrivateRoute>} />
        <Route path="/profile"     element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/admin"       element={<AdminRoute><Admin /></AdminRoute>} />
        <Route path="/size-guide"  element={<SizeGuide />} />
        <Route path="/contact"     element={<Contact />} />
        <Route path="/shipping"    element={<Shipping />} />
        <Route path="/returns"     element={<Returns />} />
        <Route path="*"            element={<NotFound />} />
      </Routes>
      <Footer />
      <ToastContainer position="top-right" autoClose={3000} />
    </BrowserRouter>
  );
}

export default App;
