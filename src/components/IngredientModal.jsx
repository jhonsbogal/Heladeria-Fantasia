import { useState, useEffect } from 'react';
import { createIngredient, updateIngredient } from '../api/ingredientApi';

const initialFormState = {
    nombre: '',
    precio: 0,
    calorias: 0,
    inventario: 0,
    es_vegetariano: false,
    es_sano: false,
    tipo: 'base',
    sabor: ''
};

    const IngredientModal = ({ isOpen, onClose, ingredient, onSave }) => {
    const [formData, setFormData] = useState(initialFormState);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (ingredient) {
            setFormData({
                nombre: ingredient.nombre || '',
                precio: ingredient.precio || 0,
                calorias: ingredient.calorias || 0,
                inventario: ingredient.inventario || 0,
                es_vegetariano: ingredient.es_vegetariano || false,
                es_sano: ingredient.es_sano || false,
                tipo: ingredient.tipo || 'base',
                sabor: ingredient.sabor || ''
            });
        } else {
            setFormData(initialFormState);
        }
        setError(null);
    }, [ingredient]);
    if (!isOpen) return null;
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : (name === 'precio' || name === 'calorias' || name === 'inventario' ? Number(value) : value)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);
        
        try {
            if (ingredient) {
                await updateIngredient(ingredient.id, formData);
                alert("Ingrediente actualizado con éxito.");
            } else {
                await createIngredient(formData);
                alert("Ingrediente creado con éxito.");
            }
            onSave();
            onClose();

        } catch (err) {
            console.error("Error al guardar ingrediente:", err);
            setError(`Error al guardar: ${err.message}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const title = ingredient ? 'Editar Ingrediente' : 'Crear Nuevo Ingrediente';
    return (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }} tabIndex="-1">
            <div className="modal-dialog modal-lg modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">{title}</h5>
                        <button type="button" className="btn-close" onClick={onClose}></button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="modal-body">
                            {error && <div className="alert alert-danger">{error}</div>}

                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Nombre</label>
                                    <input type="text" className="form-control" name="nombre" value={formData.nombre} onChange={handleChange} required />
                                </div>
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Precio</label>
                                    <input type="number" className="form-control" name="precio" value={formData.precio} onChange={handleChange} required min="0" step="0.01" />
                                </div>
                            </div>

                            <div className="row">
                                <div className="col-md-4 mb-3">
                                    <label className="form-label">Calorías</label>
                                    <input type="number" className="form-control" name="calorias" value={formData.calorias} onChange={handleChange} required min="0" />
                                </div>
                                <div className="col-md-4 mb-3">
                                    <label className="form-label">Inventario</label>
                                    <input type="number" className="form-control" name="inventario" value={formData.inventario} onChange={handleChange} required min="0" />
                                </div>
                                <div className="col-md-4 mb-3">
                                    <label className="form-label">Tipo</label>
                                    <select className="form-select" name="tipo" value={formData.tipo} onChange={handleChange} required>
                                        <option value="base">Base</option>
                                        <option value="complemento">Complemento</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">Sabor (Base)</label>
                                    <input 
                                        type="text" 
                                        className="form-control" 
                                        name="sabor" 
                                        value={formData.sabor} 
                                        onChange={handleChange} 
                                        disabled={formData.tipo !== 'base'} 
                                    />
                                </div>
                                <div className="col-md-3 mb-3 d-flex align-items-center">
                                    <div className="form-check pt-4">
                                        <input className="form-check-input" type="checkbox" name="es_vegetariano" checked={formData.es_vegetariano} onChange={handleChange} />
                                        <label className="form-check-label">Es Vegetariano</label>
                                    </div>
                                </div> 
                                <div className="col-md-3 mb-3 d-flex align-items-center">
                                    <div className="form-check pt-4">
                                        <input className="form-check-input" type="checkbox" name="es_sano"a checked={formData.es_sano} onChange={handleChange} />
                                        <label className="form-check-label">Es Sano</label>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
                                Cancelar
                            </button>
                            <button type="submit" className={`btn ${ingredient ? 'btn-info' : 'btn-success'}`} disabled={isSubmitting}>
                                {isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default IngredientModal;