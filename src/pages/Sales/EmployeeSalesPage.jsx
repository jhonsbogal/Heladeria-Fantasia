import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify'; 
import { getAllProducts, getProductFinalPrice } from '../../api/productApi';
import { processSale as sellProduct } from '../../api/salesApi'; 

const formatCurrency = (amount) => {
    const numericAmount = parseFloat(amount); 
    
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP', 
        minimumFractionDigits: 0, 
        maximumFractionDigits: 0, 
    }).format(numericAmount || 0);
};

const EmployeeSales = () => {
    const { user, role } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [saleQuantity, setSaleQuantity] = useState(1);
    
    const fetchProducts = async () => {
        setLoading(true);
        setError(null);
        try {
            let data = await getAllProducts();
            
            const productsWithPrice = await Promise.all(data.map(async (p) => {
                const finalPrice = await getProductFinalPrice(p.id);
                return { 
                    ...p, 
                    precio_final: finalPrice,
                    tipo: p.tipo || 'N/A',
                    volumen_onzas: p.volumen_onzas || 0
                };
            }));

            setProducts(productsWithPrice);
        } catch (err) {
            console.error("Error al cargar productos:", err);
            setError("No se pudieron cargar los productos.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleSell = async (productId, productName, currentPrice) => {
        if (!user || !user.id) {
            toast.error("Debe iniciar sesión como empleado para realizar una venta.");
            return;
        }
        if (saleQuantity <= 0) {
            toast.warn("La cantidad a vender debe ser mayor a cero.");
            return;
        }
        const totalVenta = currentPrice * saleQuantity;
        console.log(`Intentando vender ${saleQuantity}x ${productName} por ${formatCurrency(totalVenta)}...`);

        try {
            const result = await sellProduct(productId, user.id, saleQuantity);
            const totalReportado = result.total || totalVenta;
            toast.success(`✅ ¡Venta exitosa! Total pagado: ${formatCurrency(totalReportado)}.`); 
        } catch (err) {
            console.error("Error al vender:", err); 
            toast.error(`❌ Error en la venta: ${err.message || "Fallo desconocido."}`);
        }
    };


    if (loading) return <div className="text-center mt-5">Cargando menú de productos...</div>;
    if (error) return <div className="alert alert-danger mt-5">{error}</div>;
    return (
        <div className="container my-5">
            <h1 className="text-center text-success mb-4">
                Punto de Venta ({role ? role.toUpperCase() : 'N/A'})
            </h1>
            <p className="text-center lead">
                Seleccione la cantidad y el producto a vender.
            </p>

            <div className="mb-4 d-flex align-items-center justify-content-center">
                <label htmlFor="saleQuantity" className="form-label me-3 mb-0">Cantidad a vender por unidad:</label>
                <input 
                    id="saleQuantity"
                    type="number" 
                    className="form-control" 
                    value={saleQuantity} 
                    onChange={(e) => setSaleQuantity(Math.max(1, Number(e.target.value) || 1))}
                    min="1"
                    style={{ width: '100px' }}
                />
            </div>
            
            <div className="table-responsive">
                <table className="table table-striped table-hover">
                    <thead className="table-dark">
                        <tr>
                            <th>Nombre</th>
                            <th>Tipo / Tamaño</th>
                            <th>Calorías</th>
                            <th>Precio Final</th>
                            <th>Acción</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="text-center">No hay productos disponibles para la venta.</td>
                            </tr>
                        ) : (
                            products.map((p) => (
                                <tr key={p.id}>
                                    <td>{p.nombre}</td>
                                    <td>{p.tipo} ({p.volumen_onzas} oz)</td>
                                    <td>{p.calorias}</td>
                                    <td className="fw-bold">{formatCurrency(p.precio_final)}</td>
                                    <td>
                                        <button 
                                            className="btn btn-sm btn-success" 
                                            onClick={() => handleSell(p.id, p.nombre, p.precio_final)}
                                            disabled={saleQuantity <= 0}
                                        >
                                            Vender ({saleQuantity})
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <p className="mt-4 text-center text-muted">
                Nota: El proceso de venta verifica el inventario de ingredientes y descuenta la cantidad usada.
            </p>
        </div>
    );
};

export default EmployeeSales;