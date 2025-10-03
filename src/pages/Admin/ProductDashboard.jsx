import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext'; 
import { 
    getAllProducts, 
    deleteProduct,
} from '../../api/productApi'; 
import ProductModal from '../../components/ProductModal'; 

const formatCurrency = (amount) => {
    const numericAmount = parseFloat(amount); 
    
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP', 
        minimumFractionDigits: 0, 
        maximumFractionDigits: 0, 
    }).format(numericAmount || 0);
};

const ProductDashboard = () => {
    const { user, role } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    const fetchProducts = async () => {
        setLoading(true);
        setError(null);
        try {
            let data = await getAllProducts();
            setProducts(data);
        } catch (err) {
            console.error("Error al cargar productos:", err);
            setError("No se pudieron cargar los productos. Verifique su base de datos o conexión.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleCreateEdit = (product = null) => {
        setEditingProduct(product); 
        setIsModalOpen(true);
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`¿Está seguro de eliminar el producto "${name}"? Esta acción es irreversible y eliminará los ingredientes asociados.`)) {
            try {
                await deleteProduct(id);
                setProducts(products.filter(p => p.id !== id));
                alert("Producto eliminado con éxito.");
            } catch (err) {
                console.error("Error al eliminar producto:", err);
                alert("Error al eliminar el producto. Intente de nuevo.");
            }
        }
    };
    
    const closeModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null); 
    };


    if (loading) return <div className="text-center mt-5">Cargando productos...</div>;
    if (error) return <div className="alert alert-danger mt-5">{error}</div>;

    return (
        <div className="container my-5">
            <h1 className="text-center text-primary mb-4">
                Administración de Productos ({role.toUpperCase()})
            </h1>
            <p className="text-center lead">
                Gestione la creación, edición y eliminación de productos de la heladería.
            </p>
            
            <div className="d-flex justify-content-end mb-4">
                <button 
                    className="btn btn-success" 
                    onClick={() => handleCreateEdit()} 
                >
                    + Nuevo Producto
                </button>
            </div>

            <div className="table-responsive">
                <table className="table table-striped table-hover">
                    <thead className="table-dark">
                        <tr>
                            <th>ID</th>
                            <th>Nombre</th>
                            <th>Descripción</th>
                            <th>Precio Base</th> 
                            <th>Precio Final</th>
                            <th>Calorías</th>
                            <th>Vegetariano</th> 
                            <th>Sano</th> 
                            <th>Acciones</th> 
                        </tr>
                    </thead>
                    <tbody>
                        {products.length === 0 ? (
                            <tr>
                                <td colSpan="9" className="text-center">No hay productos registrados.</td>
                            </tr>
                        ) : (
                            products.map((p) => (
                                <tr key={p.id}>
                                    <td>{p.id}</td>
                                    <td>{p.nombre}</td>
                                    <td>{p.descripcion || '-'}</td> 
                                    <td>{formatCurrency(p.costo || 0)}</td> 
                                    <td>{formatCurrency(p.precio_publico || 0)}</td>
                                    <td>{(p.calorias || 0).toFixed(0)}</td>
                                    <td className="text-center">
                                        {p.es_vegetariano ? '✔️' : '❌'}
                                    </td>
                                    <td className="text-center">
                                        {p.es_sano ? '✔️' : '❌'}
                                    </td>
                                    <td style={{ minWidth: '150px' }}>
                                        <button 
                                            className="btn btn-sm btn-warning me-2" 
                                            onClick={() => handleCreateEdit(p)} 
                                        >
                                            Editar
                                        </button>
                                        <button 
                                            className="btn btn-sm btn-danger" 
                                            onClick={() => handleDelete(p.id, p.nombre)} 
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <ProductModal 
                isOpen={isModalOpen} 
                onClose={closeModal} 
                product={editingProduct} 
                onSave={fetchProducts} 
            />

        </div>
    );
};

export default ProductDashboard;
