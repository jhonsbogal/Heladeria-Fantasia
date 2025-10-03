import { useState, useEffect } from 'react';
import { createProduct, updateProduct } from '../api/productApi';
import { getAllIngredients } from '../api/ingredientApi'; 

const initialFormState = {
    nombre: '',
    descripcion: '',
    precio_base: 0,
    tipo: 'copa',
    vaso: '',
    volumen_onzas: 0,
    calorias: 0,
    es_vegetariano: 'false', 
    es_sano: 'false'
};

const ProductModal = ({ isOpen, onClose, product, onSave }) => {
    const [formData, setFormData] = useState(initialFormState);
    const [productIngredients, setProductIngredients] = useState([]); 
    const [availableIngredients, setAvailableIngredients] = useState([]); 
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [newIngredientId, setNewIngredientId] = useState('');
    const [newIngredientQuantity, setNewIngredientQuantity] = useState(1);
    
    useEffect(() => {
        const fetchAllIngredients = async () => {
            try {
                const data = await getAllIngredients();
                setAvailableIngredients(data);
                if (data.length > 0) {
                    setNewIngredientId(data[0].id);
                }
            } catch (err) {
                console.error("Error al cargar ingredientes disponibles:", err);
                setError("No se pudo cargar la lista de ingredientes disponibles.");
            }
        };
        fetchAllIngredients();
    }, []);

    useEffect(() => {
        if (product) {
            setFormData({
                nombre: product.nombre || '',
                descripcion: product.descripcion || '',
                precio_base: product.precio_base || 0,
                tipo: product.tipo || 'copa',
                vaso: product.vaso || '',
                volumen_onzas: product.volumen_onzas || 0,
                calorias: product.calorias || 0,
                es_vegetariano: String(product.es_vegetariano ?? false), 
                es_sano: String(product.es_sano ?? false) 
            });
            
            setProductIngredients(product.ingredientes.map(ing => ({
                ingrediente_id: ing.ingrediente_id,
                cantidad: ing.cantidad,
                nombre: ing.nombre 
            })));
        } else {
            setFormData(initialFormState);
            setProductIngredients([]);
        }
        setError(null);
    }, [product]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? Number(value) : value
        }));
    };

    const handleAddIngredient = () => {
        if (!newIngredientId || newIngredientQuantity <= 0) return;

        const isExisting = productIngredients.some(pi => pi.ingrediente_id === newIngredientId);
        if (isExisting) {
            alert('Este ingrediente ya fue agregado. Edite la cantidad existente.');
            return;
        }

        const selectedIngredient = availableIngredients.find(ing => ing.id === newIngredientId);
        
        setProductIngredients(prev => [
            ...prev,
            {
                ingrediente_id: newIngredientId,
                cantidad: newIngredientQuantity,
                nombre: selectedIngredient.nombre 
            }
        ]);
        
        setNewIngredientQuantity(1);
    };
    
    const handleRemoveIngredient = (idToRemove) => {
        setProductIngredients(prev => prev.filter(pi => pi.ingrediente_id !== idToRemove));
    };
    
    const handleQuantityChange = (id, newQty) => {
        setProductIngredients(prev => prev.map(pi => 
            pi.ingrediente_id === id ? { ...pi, cantidad: Number(newQty) } : pi
        ));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);
        
        if (productIngredients.length === 0) {
            setError("Debe agregar al menos un ingrediente al producto.");
            setIsSubmitting(false);
            return;
        }
        const ingredientsToSubmit = productIngredients.map(pi => ({
            ingrediente_id: pi.ingrediente_id,
            cantidad: pi.cantidad
        }));
        
        try {
            if (product) {
                await updateProduct(product.id, formData, ingredientsToSubmit);
                alert("Producto actualizado con éxito.");
            } else {
                await createProduct(formData, ingredientsToSubmit);
                alert("Producto creado con éxito.");
            }
            onSave();
            onClose();

        } catch (err) {
            console.error("Error al guardar producto:", err);
            setError(`Error al guardar: ${err.message}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const title = product ? 'Editar Producto' : 'Crear Nuevo Producto';

    return (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }} tabIndex="-1">
            <div className="modal-dialog modal-xl modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">{title}</h5>
                        <button type="button" className="btn-close" onClick={onClose}></button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="modal-body">
                            {error && <div className="alert alert-danger">{error}</div>}
                            <h4>1. Datos Generales</h4>
                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Nombre</label>
                                    <input type="text" className="form-control" name="nombre" value={formData.nombre} onChange={handleChange} required />
                                </div>
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Descripción</label>
                                    <input type="text" className="form-control" name="descripcion" value={formData.descripcion} onChange={handleChange} required />
                                </div>
                            </div>
                            <div className="row">
                                <div className="col-md-3 mb-3">
                                    <label className="form-label">Precio Base ($)</label>
                                    <input type="number" className="form-control" name="precio_base" value={formData.precio_base} onChange={handleChange} required min="0" step="0.01" />
                                </div>
                                <div className="col-md-3 mb-3">
                                    <label className="form-label">Tipo</label>
                                    <select className="form-select" name="tipo" value={formData.tipo} onChange={handleChange} required>
                                        <option value="copa">Copa</option>
                                        <option value="malteada">Malteada</option>
                                    </select>
                                </div>
                                <div className="col-md-3 mb-3">
                                    <label className="form-label">Vaso</label>
                                    <input type="text" className="form-control" name="vaso" value={formData.vaso} onChange={handleChange} />
                                </div>
                                <div className="col-md-3 mb-3">
                                    <label className="form-label">Volumen (onzas)</label>
                                    <input type="number" className="form-control" name="volumen_onzas" value={formData.volumen_onzas} onChange={handleChange} min="1" required />
                                </div>
                            </div>
                            
                            <div className="row">
                                <div className="col-md-4 mb-3">
                                    <label className="form-label">Calorías (kcal)</label>
                                    <input 
                                        type="number" 
                                        className="form-control" 
                                        name="calorias" 
                                        value={formData.calorias} 
                                        onChange={handleChange} 
                                        min="0"
                                    />
                                </div>

                                <div className="col-md-4 mb-3">
                                    <label className="form-label">¿Es Vegetariano?</label>
                                    <select 
                                        className="form-select" 
                                        name="es_vegetariano" 
                                        value={formData.es_vegetariano} 
                                        onChange={handleChange}
                                    >
                                        <option value={'false'}>No</option>
                                        <option value={'true'}>Sí</option>
                                    </select>
                                </div>

                                <div className="col-md-4 mb-3">
                                    <label className="form-label">¿Es Sano?</label>
                                    <select 
                                        className="form-select" 
                                        name="es_sano" 
                                        value={formData.es_sano} 
                                        onChange={handleChange}
                                    >
                                        <option value={'false'}>No</option>
                                        <option value={'true'}>Sí</option>
                                    </select>
                                </div>
                            </div>

                            <hr className="my-4" />

                            <h4>2. Ingredientes del Producto</h4>
                            <div className="row mb-4">
                                <div className="col-md-5">
                                    <label className="form-label">Ingrediente</label>
                                    <select 
                                        className="form-select" 
                                        value={newIngredientId} 
                                        onChange={(e) => setNewIngredientId(Number(e.target.value))}
                                    >
                                        {availableIngredients.map(ing => (
                                            <option key={ing.id} value={ing.id}>{ing.nombre} ({ing.tipo})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-3">
                                    <label className="form-label">Cantidad</label>
                                    <input 
                                        type="number" 
                                        className="form-control" 
                                        value={newIngredientQuantity} 
                                        onChange={(e) => setNewIngredientQuantity(Number(e.target.value))}
                                        min="1"
                                    />
                                </div>
                                <div className="col-md-4 d-flex align-items-end">
                                    <button 
                                        type="button" 
                                        className="btn btn-primary w-100" 
                                        onClick={handleAddIngredient}
                                    >
                                        Añadir Ingrediente
                                    </button>
                                </div>
                            </div>

                            {productIngredients.length > 0 ? (
                                <ul className="list-group">
                                    {productIngredients.map((pi) => (
                                        <li key={pi.ingrediente_id} className="list-group-item d-flex justify-content-between align-items-center">
                                            <span>
                                                <strong>{pi.nombre}</strong> </span>
                                            <div className="d-flex align-items-center gap-2">
                                                <input
                                                    type="number"
                                                    value={pi.cantidad}
                                                    onChange={(e) => handleQuantityChange(pi.ingrediente_id, e.target.value)}
                                                    min="1"
                                                    style={{ width: '60px' }}
                                                    className="form-control form-control-sm"
                                                />
                                                <small className="text-muted me-2">porción(es)</small>
                                                <button 
                                                    type="button" 
                                                    className="btn btn-sm btn-outline-danger" 
                                                    onClick={() => handleRemoveIngredient(pi.ingrediente_id)}
                                                >
                                                    Quitar
                                                </button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="alert alert-warning text-center">Este producto no tiene ingredientes asignados.</div>
                            )}

                        </div>
                        
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
                                Cancelar
                            </button>
                            <button type="submit" className={`btn ${product ? 'btn-info' : 'btn-success'}`} disabled={isSubmitting}>
                                {isSubmitting ? 'Guardando...' : 'Guardar Producto'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ProductModal;