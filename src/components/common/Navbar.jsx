import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
    const { user, role, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
            <div className="container-fluid">
                <Link className="navbar-brand" to="/">🍦 Heladería Fantasía</Link>
                
                <div className="collapse navbar-collapse" id="navbarNav">
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                        <li className="nav-item">
                            <Link className="nav-link" to="/menu">Menú de Productos</Link>
                        </li>
                        {(role === 'admin' || role === 'empleado') && (
                            <li className="nav-item">
                                <Link className="nav-link text-warning" to="/ventas">Ventas (Empleado)</Link>
                            </li>
                        )}
                        {role === 'admin' && (
                            <li className="nav-item">
                                <Link className="nav-link text-danger" to="/admin">Panel Admin</Link>
                            </li>
                        )}
                    </ul>
                    <span className="navbar-text">
                        {user ? (
                            <>
                                <span className="me-3 text-info">Hola, {role.toUpperCase()}</span>
                                <button onClick={handleLogout} className="btn btn-sm btn-outline-light">
                                    Cerrar Sesión
                                </button>
                            </>
                        ) : (
                            <Link to="/login" className="btn btn-sm btn-outline-success">
                                Iniciar Sesión
                            </Link>
                        )}
                    </span>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;