import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Landing from './pages/Landing'
import Layout from './components/Layout'
import SellerServices from './pages/SellerServices'
import SellerCombos from './pages/SellerCombos'
import Marketplace from './pages/Marketplace'
import TripPlans from './pages/TripPlans'
import ProtectedRoute from './components/ProtectedRoute'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/services" element={<SellerServices />} />
            <Route path="/combos" element={<SellerCombos />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/my-plans" element={<TripPlans />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
