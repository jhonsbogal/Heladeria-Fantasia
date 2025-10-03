import { useAuth } from '../context/AuthContext';

const ProductDetailModal = ({ isOpen, onClose, product }) => {
    const { role } = useAuth();
    if (!isOpen || !product) return null;
    const showCalorias = role !== 'publico';

    const productIngs = product.ingredientes || [];

    return (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }} tabIndex="-1">
            <div className="modal-dialog modal-lg modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header bg-primary text-white">
                        <h5 className="modal-title">Detalles del Producto: {product.nombre}</h5>
                        <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                    </div>
                    <div className="modal-body">
                        
                        <div className="row mb-3">
                            <div className="col-md-6">
                                <p><strong>Descripción:</strong> {product.descripcion}</p>
                                <p><strong>Tipo:</strong> {product.tipo} ({product.volumen_onzas} oz)</p>
                                <p><strong>Precio:</strong> **${product.precio_final ? product.precio_final.toFixed(2) : product.precio_base.toFixed(2)}**</p>
                            </div>
                            <div className="col-md-6">
                                {showCalorias && (
                                    <p className="alert alert-info py-2">
                                        <strong>Calorías Totales:</strong> {product.calorias || 'N/A'} kcal 
                                        {role === 'cliente' && <small className="d-block">(Disponible solo para clientes)</small>}
                                    </p>
                                )}
                                {role === 'publico' && (
                                    <p className="alert alert-secondary py-2">
                                        Información nutricional oculta. Inicie sesión como Cliente para ver calorías.
                                    </p>
                                )}
                            </div>
                        </div>

                        <hr />
                        
                        <h5>Ingredientes Utilizados ({productIngs.length})</h5>
                        {productIngs.length > 0 ? (
                            <ul className="list-group">
                                {productIngs.map((ing) => (
                                    <li key={ing.ingrediente_id} className="list-group-item d-flex justify-content-between align-items-center">
                                        {ing.nombre}
                                        <span className="badge bg-secondary rounded-pill">{ing.cantidad} porción(es)</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="alert alert-warning">Este producto no tiene ingredientes visibles.</div>
                        )}

                    </div>
                    
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cerrar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailModal;