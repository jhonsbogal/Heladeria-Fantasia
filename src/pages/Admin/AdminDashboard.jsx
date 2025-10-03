import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import IngredientDashboardContent from './IngredientDashboardContent'; 
import ProductDashboard from './ProductDashboard'; 

const AdminDashboard = () => {
    const { user, role } = useAuth();
    const [activeTab, setActiveTab] = useState('ingredients');

    const renderContent = () => {
        if (activeTab === 'ingredients') {
            return <IngredientDashboardContent />; 
        } else if (activeTab === 'products') {
            return <ProductDashboard />;
        }
    };
    
    return (
        <div className="container my-5">
            <h1 className="text-center text-primary mb-4">
                Panel de Administración Central ({role.toUpperCase()})
            </h1>
            <p className="text-center lead">
                Bienvenido, {user?.email}. Seleccione la sección a gestionar.
            </p>

            <ul className="nav nav-tabs justify-content-center mb-4">
                <li className="nav-item">
                    <button 
                        className={`nav-link ${activeTab === 'ingredients' ? 'active' : ''}`}
                        onClick={() => setActiveTab('ingredients')}
                    >
                        Gestión de Ingredientes
                    </button>
                </li>
                <li className="nav-item">
                    <button 
                        className={`nav-link ${activeTab === 'products' ? 'active' : ''}`}
                        onClick={() => setActiveTab('products')}
                    >
                        Gestión de Productos
                    </button>
                </li>
            </ul>

            {renderContent()}

        </div>
    );
};

export default AdminDashboard;