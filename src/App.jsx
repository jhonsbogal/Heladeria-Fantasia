import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth, ProtectedRoute, AuthProvider } from './context/AuthContext'; 
import Navbar from './components/common/Navbar'; 
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import HomePage from './pages/HomePage.jsx'; 
import Menu from './pages/Menu.jsx'; 
import Login from './pages/Login.jsx'; 
import AdminDashboard from './pages/Admin/AdminDashboard.jsx'; 
import ProductDetail from './pages/ProductDetail.jsx'; 
import EmployeeSalesPage from './pages/Sales/EmployeeSalesPage.jsx'; 
import NotFound from './pages/NotFound.jsx'; 

function AppContent() {
    const { user, loading } = useAuth(); 
        if (loading) {
            return (
                <div 
                    className="d-flex flex-column justify-content-center align-items-center bg-light" 
                    style={{ minHeight: '100vh', paddingTop: '60px' }}
                >
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Cargando autenticación...</span>
                    </div>
                    <p className="mt-3 text-secondary lead">Verificando sesión y roles...</p>
                </div>
            );
        }
        return (
            <BrowserRouter>
                <Navbar />
                <div className="container mt-4">
                    <Routes>
                        <Route path="/" element={<HomePage />} /> 
                        
                        <Route path="/menu" element={<Menu />} /> 

                        <Route path="/producto/:id" element={<ProductDetail />} /> 
                        
                        <Route 
                            path="/login" 
                            element={user ? <Navigate to="/" replace /> : <Login />} 
                        />

                        <Route 
                            path="/admin" 
                            element={<ProtectedRoute element={AdminDashboard} allowedRoles={['admin']} />} 
                        />
                        
                        <Route 
                            path="/ventas" 
                            element={<ProtectedRoute element={EmployeeSalesPage} allowedRoles={['admin', 'empleado']} />} 
                        />
                        
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                    <ToastContainer 
                        position="top-right" 
                        autoClose={5000} 
                        hideProgressBar={false} 
                        newestOnTop={false} 
                        closeOnClick 
                        rtl={false} 
                        pauseOnFocusLoss 
                        draggable 
                        pauseOnHover 
                    />
                </div>
            </BrowserRouter>
        );
}

function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}

export default App;
