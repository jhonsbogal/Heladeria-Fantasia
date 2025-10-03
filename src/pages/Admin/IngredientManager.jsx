import { useState, useEffect } from 'react';
import { getIngredients, createIngredient, updateIngredient, deleteIngredient, restockIngredient, resetComplementInventory } from '../../services/ingredientApi';
import { useAuth } from '../../context/AuthContext';

const IngredientManager = () => {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { role } = useAuth();

  const [formData, setFormData] = useState({ 
    nombre: '', 
    precio: 0, 
    calorias: 0, 
    inventario: 0, 
    es_vegetariano: false, 
    es_sano: true, 
    tipo: 'base', 
    sabor: '' 
  });
  const [editingId, setEditingId] = useState(null);
  const [restockAmount, setRestockAmount] = useState({}); 

  useEffect(() => {
    fetchIngredients();
  }, []);

  const fetchIngredients = async () => {
    try {
      setLoading(true);
      const data = await getIngredients();
      setIngredients(data);
      const initialRestock = data.reduce((acc, ing) => {
          acc[ing.id] = 10; 
          return acc;
      }, {});
      setRestockAmount(initialRestock);
      setError(null);
    } catch (err) {
      setError('Error al cargar ingredientes: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateIngredient(editingId, formData);
      } else {
        await createIngredient(formData);
      }
      setFormData({ nombre: '', precio: 0, calorias: 0, inventario: 0, es_vegetariano: false, es_sano: true, tipo: 'base', sabor: '' });
      setEditingId(null);
      await fetchIngredients(); 
    } catch (err) {
      setError('Error en la operación: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este ingrediente?')) {
      try {
        await deleteIngredient(id);
        await fetchIngredients();
      } catch (err) {
        setError('Error al eliminar: ' + err.message);
      }
    }
  };

  const handleRestock = async (id) => {
    const amount = restockAmount[id];
    if (amount <= 0) return;
    try {
      await restockIngredient(id, amount);
      await fetchIngredients();
    } catch (err) {
      setError('Error al reabastecer: ' + err.message);
    }
  };

  const handleResetComplement = async () => {
    if (window.confirm('¿Seguro que deseas poner el inventario de TODOS los COMPLEMENTOS a 0?')) {
      try {
        await resetComplementInventory();
        await fetchIngredients();
        alert('Inventario de complementos renovado a 0.');
      } catch (err) {
        setError('Error al renovar inventario: ' + err.message);
      }
    }
  };


  if (loading) return <div className="text-center">Cargando ingredientes...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div className="container my-5">
      <h2 className="mb-4 text-primary">Gestión de Inventario ({role.toUpperCase()})</h2>
      {(role === 'admin' || role === 'empleado') && (
        <button 
          onClick={handleResetComplement} 
          className="btn btn-warning mb-4"
        >
          Renovar Complementos (Poner a 0)
        </button>
      )}

      <div className="card shadow mb-5">
        <div className="card-header bg-success text-white">
          {editingId ? 'Editar Ingrediente' : 'Crear Nuevo Ingrediente'}
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Nombre</label>
              <input type="text" className="form-control" value={formData.nombre} onChange={(e) => setFormData({...formData, nombre: e.target.value})} required />
            </div>
            <div className="col-md-3">
              <label className="form-label">Precio ($)</label>
              <input type="number" step="0.01" className="form-control" value={formData.precio} onChange={(e) => setFormData({...formData, precio: parseFloat(e.target.value)})} required />
            </div>
            <div className="col-md-3">
              <label className="form-label">Calorías</label>
              <input type="number" className="form-control" value={formData.calorias} onChange={(e) => setFormData({...formData, calorias: parseInt(e.target.value)})} required />
            </div>
            <div className="col-md-3">
              <label className="form-label">Tipo</label>
              <select className="form-select" value={formData.tipo} onChange={(e) => setFormData({...formData, tipo: e.target.value})} required>
                <option value="base">Base</option>
                <option value="complemento">Complemento</option>
              </select>
            </div>
            <div className="col-12">
              <button type="submit" className={`btn ${editingId ? 'btn-warning' : 'btn-success'}`}>
                {editingId ? 'Guardar Cambios' : 'Crear Ingrediente'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-secondary ms-2" onClick={() => setEditingId(null)}>
                  Cancelar Edición
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
      
      <h3 className="mb-3">Inventario Actual</h3>
      <table className="table table-striped table-hover">
        <thead className="table-dark">
          <tr>
            <th>Nombre</th>
            <th>Tipo</th>
            <th>Precio</th>
            <th>Calorías</th>
            <th>Inventario</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {ingredients.map((ing) => (
            <tr key={ing.id}>
              <td>{ing.nombre}</td>
              <td>{ing.tipo}</td>
              <td>${ing.precio.toFixed(2)}</td>
              <td>{ing.calorias}</td>
              <td>
                <span className={`badge ${ing.inventario > 10 ? 'bg-success' : 'bg-danger'}`}>
                  {ing.inventario}
                </span>
              </td>
              <td>
                <button 
                  className="btn btn-sm btn-info me-2" 
                  onClick={() => {
                    setFormData(ing);
                    setEditingId(ing.id);
                  }}
                >
                  Editar
                </button>
                <button 
                  className="btn btn-sm btn-danger" 
                  onClick={() => handleDelete(ing.id)}
                >
                  Eliminar
                </button>
                {(role === 'admin' || role === 'empleado') && (
                  <div className="input-group input-group-sm mt-2">
                    <input 
                      type="number" 
                      className="form-control" 
                      style={{ maxWidth: '70px' }}
                      value={restockAmount[ing.id] || ''}
                      onChange={(e) => setRestockAmount({ ...restockAmount, [ing.id]: parseInt(e.target.value) || 0 })}
                      min="1"
                    />
                    <button 
                      className="btn btn-outline-primary" 
                      type="button" 
                      onClick={() => handleRestock(ing.id)}
                    >
                      +
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default IngredientManager;