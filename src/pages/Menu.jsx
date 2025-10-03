import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAllProducts } from '../api/productApi';
import { Link } from 'react-router-dom'; 

const Menu = () => {
    const { role } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0, 
            maximumFractionDigits: 0, 
        }).format(amount);
    };
    
    const showCalorias = ['admin', 'empleado', 'cliente'].includes(role);
    const showRentabilidad = role === 'admin'; 

    const fetchProducts = async () => {
        setLoading(true);
        setError(null);
        try {
            let data = await getAllProducts();
            setProducts(data);
        } catch (err) {
            console.error("Error al cargar productos:", err); 
            setError("No se pudieron cargar los productos. (Verifique su base de datos)"); 
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    if (loading) return <div className="text-center mt-5">Cargando menú...</div>;
    
    if (error) return <div className="alert alert-danger mt-5">{error}</div>; 

    return (
        <div className="container my-5">
            <h1 className="text-center text-primary mb-4">
                Menú de la Heladería (Rol: {role.toUpperCase()})
            </h1>
            
            <div className="table-responsive">
                <table className="table table-striped table-hover">
                    <thead className="table-dark">
                        <tr>
                            <th>Nombre</th>
                            <th>Tipo / Tamaño</th>
                            <th>Precio</th>
                            {showCalorias && <th>Calorías</th>}
                            {showRentabilidad && <th>Costo</th>}
                            {showRentabilidad && <th>Rentabilidad</th>}
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((p) => (
                            <tr key={p.id}>
                                <td>{p.nombre}</td>
                                <td>{p.tipo} ({p.volumen_onzas} oz)</td>
                                <td>{formatCurrency(p.precio_publico || 0)}</td> 
                                {showCalorias && <td>{p.calorias}</td>}                      
                                {showRentabilidad && <td>{formatCurrency(p.costo || 0)}</td>}
                                {showRentabilidad && <td>{formatCurrency(p.rentabilidad || 0)}</td>}
                                <td>
                                    <Link
                                        to={`/producto/${p.id}`}
                                        className="btn btn-sm btn-info text-white" 
                                    >
                                        Ver Producto
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {products.length === 0 && (
                <p className="mt-3 text-center text-muted">Aún no hay productos en la base de datos.</p>
            )}

            {!showRentabilidad && (
                <p className="mt-3 text-muted text-center">
                    *La información de Costo y Rentabilidad se oculta para roles no autorizados.
                </p>
            )}
        </div>
    );
};

export default Menu;
