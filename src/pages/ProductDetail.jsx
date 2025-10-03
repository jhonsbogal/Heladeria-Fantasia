import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext'; 

const PLACEHOLDER_IMAGE = "https://placehold.co/400x300/40C4FF/000?text=🍦%20Helado";

const mockProducts = [
    { id: 1, nombre: "Copa Vainilla Deluxe", tipo: "copa (oz)", precio: "5000", descripcion: "Helado cremoso de vainilla con topping de caramelo salado y nueces.", calorias: 450, vegetariano: true, sano: false, imagen: "https://us-mia-1.linodeobjects.com/crepes-main/product/1116abe219834b69bea2cedddf9621e4/copa-vainilla-hot-chocolate.jpg" },
    { id: 2, nombre: "Copa ChocoFresa", tipo: "copa (oz)", precio: "6000", descripcion: "Combinación clásica de helado de chocolate y fresa fresca, con crema batida.", calorias: 550, vegetariano: true, sano: false, imagen: "https://www.bakelschile.cl/wp-content/uploads/sites/25/2022/07/IMG_6778-560x370.jpg" },
    { id: 3, nombre: "Malteada de Fresa", tipo: "malteada (16 oz)", precio: "7000", descripcion: "Malteada cremosa de fresa natural con leche, ideal para refrescar.", calorias: 680, vegetariano: true, sano: false, imagen: "https://www.recetasnestle.com.mx/sites/default/files/srh_recipes/af8295a8b0178e51fb645fb517e9c284.jpg" },
    { id: 4, nombre: "Malteada Oreo", tipo: "malteada (20 oz)", precio: "7500", descripcion: "Malteada de vainilla con trozos de galleta Oreo y crema batida.", calorias: 750, vegetariano: true, sano: false, imagen: "https://www.naturaldealimentos.com/wp-content/uploads/2025/05/MG_3119-1024x709.jpg" },
    { id: 30, nombre: "Copa de brownie y fresa", tipo: "copa (10 oz)", precio: "15000", descripcion: "Malteada de vainilla con trozos de galleta Oreo y crema batida.", calorias: 100, vegetariano: true, sano: false, imagen: "https://www.recetasnestle.com.mx/sites/default/files/styles/recipe_detail_desktop_new/public/srh_recipes/e42d052577e708adb8c92798aff356b8.jpg?itok=RL2SwoUV" },
];

const formatCurrency = (amount) => {
    const numericAmount = parseFloat(amount); 
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP', 
        minimumFractionDigits: 0, 
        maximumFractionDigits: 0, 
    }).format(numericAmount || 0);
};


function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth(); 
    
    useEffect(() => {
        const fetchProduct = () => {
            const productId = parseInt(id);
            const foundProduct = mockProducts.find(p => p.id === productId);

            if (foundProduct) {
                setProduct(foundProduct);
            }
            setLoading(false);
        };

        fetchProduct();
    }, [id]);

    const handleDirectPurchase = () => {
        if (!user) {
            toast.warn("🔒 Debes iniciar sesión para poder comprar.", {
                position: "top-center",
            });
            navigate('/login'); 
            return; 
        }
        console.log(`Comprando el producto: ${product.nombre}`);
        toast.success(`🎉 ¡Compra Exitosa! El producto "${product.nombre}" se ha añadido a tu orden.`);
    };

    if (loading) return <div className="text-center mt-5">Cargando detalles del producto...</div>;
    
    if (!product) {
        return (
            <div className="text-center mt-5">
                <h1 className="text-danger">Producto no encontrado</h1>
                <button onClick={() => navigate('/menu')} className="btn btn-secondary mt-3">Volver al Menú</button>
            </div>
        );
    }

    return (
        <div className="container my-5">
            <button onClick={() => navigate('/menu')} className="btn btn-outline-secondary mb-4">
                &larr; Volver al Menú
            </button>
            
            <div className="card shadow-lg border-0">
                <div className="card-body">
                    <div className="row">
                        
                        <div className="col-md-5 text-center mb-4 mb-md-0">
                            <img 
                                src={product.imagen|| PLACEHOLDER_IMAGE}
                                alt={product.nombre} 
                                className="img-fluid rounded shadow-sm border border-secondary"
                                style={{ maxHeight: '400px', width: '100%', objectFit: 'cover' }}
                            />
                        </div>
                        
                        <div className="col-md-7">
                            <h1 className="display-5 name-product">{product.nombre}</h1>
                            
                            <span className={`badge me-2 ${product.vegetariano ? 'bg-success' : 'bg-secondary'}`}>
                                {product.vegetariano ? 'Vegetariano' : 'Opción Estándar'}
                            </span>
                            <span className={`badge ${product.sano ? 'bg-info' : 'bg-warning'}`}>
                                {product.sano ? 'Opción Saludable' : 'Opción Indulgente'}
                            </span>

                            <hr className="my-4" />
                            
                            <h3>Descripción</h3>
                            <p className="lead">{product.descripcion}</p>
                            
                            <hr />

                            <h3>Detalles</h3>
                            <ul className="list-group list-group-flush">
                                <li className="list-group-item d-flex justify-content-between">
                                    <strong>Precio:</strong> 
                                    <span className="text-success fw-bold display-6">{formatCurrency(product.precio)}</span>
                                </li>
                                <li className="list-group-item d-flex justify-content-between">
                                    <strong>Tipo/Tamaño:</strong> 
                                    <span>{product.tipo}</span>
                                </li>
                                <li className="list-group-item d-flex justify-content-between">
                                    <strong>Calorías Estimadas:</strong> 
                                    <span>{product.calorias || 'N/A'} kcal</span>
                                </li>
                            </ul>
                            
                            <div className="d-grid gap-2 mt-5">
                                <button 
                                    className="btn btn-success btn-lg" 
                                    onClick={handleDirectPurchase}
                                >
                                    Comprar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductDetail;
