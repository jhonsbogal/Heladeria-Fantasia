import { useState, useEffect } from 'react';
import IngredientModal from '../../components/IngredientModal';
import { useAuth } from '../../context/AuthContext';
import { 
    getAllIngredients, 
    deleteIngredient,
    restockIngredient, 
    renewInventory 
} from '../../api/ingredientApi'; 

const formatCurrency = (amount) => {
    const numericAmount = parseFloat(amount); 
    
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP', 
        minimumFractionDigits: 0, 
        maximumFractionDigits: 0, 
    }).format(numericAmount || 0); 
};

const AdminDashboard = () => {
    const { user, role } = useAuth();
    const [ingredients, setIngredients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingIngredient, setEditingIngredient] = useState(null);

    const fetchIngredients = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getAllIngredients();
            setIngredients(data);
        } catch (err) {
            console.error("Error al cargar ingredientes:", err);
            setError("No se pudieron cargar los ingredientes. Verifique la conexión a Supabase.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchIngredients();
    }, []);


    const handleCreateEdit = (ingredient = null) => {
        setEditingIngredient(ingredient); 
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("¿Está seguro de eliminar este ingrediente? Esta acción es irreversible.")) {
            try {
                await deleteIngredient(id);
                setIngredients(ingredients.filter(ing => ing.id !== id));
                alert("Ingrediente eliminado con éxito.");
            } catch (err) {
                console.error("Error al eliminar ingrediente:", err);
                alert("Error al eliminar el ingrediente. Intente de nuevo.");
            }
        }
    };

    const handleRestock = async (id, currentName) => {
        const newStock = prompt(`Ingrese el nuevo nivel de inventario para ${currentName}:`);
        
        if (newStock !== null && !isNaN(parseInt(newStock)) && parseInt(newStock) >= 0) {
            try {
                const updatedIngredient = await restockIngredient(id, parseInt(newStock));
                setIngredients(ingredients.map(ing => 
                    ing.id === id ? updatedIngredient : ing
                ));
                alert(`${currentName} reabastecido a ${newStock}.`);
            } catch (err) {
                console.error("Error al reabastecer:", err);
                alert("Error al reabastecer el inventario.");
            }
        } else if (newStock !== null) {
            alert("Entrada inválida. Por favor, ingrese un número positivo.");
        }
    };
    

    const handleRenewInventory = async (id, currentName) => {
        if (window.confirm(`¿Seguro que desea Renovar el Inventario de ${currentName}? Se pondrá a 0 si es complemento.`)) {
            try {
                const result = await renewInventory(id);
                
                if (result && result.inventario === 0) {
                    setIngredients(ingredients.map(ing => 
                        ing.id === id ? result : ing
                    ));
                    alert(`Inventario de ${currentName} renovado a 0.`);
                } else if (result && result.tipo === 'base') {
                    alert(`${currentName} es una BASE. No se modificó el inventario.`);
                }
                
            } catch (err) {
                console.error("Error al renovar inventario:", err);
                alert("Error al intentar renovar el inventario.");
            }
        }
    };


    if (loading) return <div className="text-center mt-5">Cargando ingredientes...</div>;
    if (error) return <div className="alert alert-danger mt-5">{error}</div>;

    return (
        <div className="container my-5">
            <h1 className="text-center text-primary mb-4">
                Administración de Ingredientes ({role.toUpperCase()})
            </h1>
            <p className="text-center lead">
                Bienvenido, {user?.email}. Desde aquí puede gestionar el CRUD completo de ingredientes.
            </p>
            
            <div className="d-flex justify-content-end mb-4">
                <button 
                    className="btn btn-success" 
                    onClick={() => handleCreateEdit()}
                >
                    + Nuevo Ingrediente
                </button>
            </div>

            <div className="table-responsive">
                <table className="table table-striped table-hover">
                    <thead className="table-dark">
                        <tr>
                            <th>ID</th>
                            <th>Nombre</th>
                            <th>Precio</th>
                            <th>Calorías</th>
                            <th>Inventario</th>
                            <th>Tipo</th>
                            <th>¿Sano?</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ingredients.map((ing) => (
                            <tr key={ing.id}>
                                <td>{ing.id}</td>
                                <td>{ing.nombre}</td>
                                <td>{formatCurrency(ing.precio)}</td>
                                <td>{ing.calorias}</td>
                                <td>{ing.inventario}</td>
                                <td>{ing.tipo}</td>
                                <td>{ing.es_sano ? 'Sí' : 'No'}</td>
                                <td className="d-flex flex-column flex-md-row gap-2">
                                    <button 
                                        className="btn btn-sm btn-info text-white" 
                                        onClick={() => handleCreateEdit(ing)}
                                    >
                                        Editar
                                    </button>
                                    <button 
                                        className="btn btn-sm btn-warning" 
                                        onClick={() => handleRestock(ing.id, ing.nombre)}
                                    >
                                        Reabastecer
                                    </button>
                                    <button 
                                        className="btn btn-sm btn-secondary" 
                                        onClick={() => handleRenewInventory(ing.id, ing.nombre)}
                                    >
                                        Renovar
                                    </button>
                                    <button 
                                        className="btn btn-sm btn-danger" 
                                        onClick={() => handleDelete(ing.id)}
                                    >
                                        Eliminar
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <IngredientModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                ingredient={editingIngredient} 
                onSave={fetchIngredients} 
            />

        </div>
    );
};

export default AdminDashboard;