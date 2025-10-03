import { useNavigate } from 'react-router-dom';

function HomePage() {
    const navigate = useNavigate(); 

    const handleNavigateToMenu = () => {
        navigate('/menu'); 
    };

    return (
        <div className="text-center mt-5">
            
            <header className="py-5 rounded shadow-sm mb-5 header-fantasia-bg"> 
                <h1 className="display-4 text-primary">Heladería Fantasía</h1>
                <p className="lead text-secondary">
                    "Donde cada cucharada es un viaje al placer."
                </p>
            </header>

            <section className="row g-4 mb-5">
                <div className="col-md-6">
                    <div className="card h-100 border-0 shadow-lg">
                        <div className="card-body">
                            <h2 className="card-title">Sabores Únicos</h2>
                            <p className="card-text">
                                Utilizamos ingredientes frescos y naturales para crear combinaciones que no encontrarás en ningún otro lugar. Desde clásicos cremosos hasta exóticos sorbetes.
                            </p>
                        </div>
                    </div>
                </div>
                <div className="col-md-6">
                    <div className="card h-100 border-0 shadow-lg">
                        <div className="card-body">
                            <h2 className="card-title">¡Pruébalos Todos!</h2>
                            <p className="card-text">
                                ¿Listo para elegir tu postre perfecto? Haz clic en el menú y descubre nuestra variedad. ¡Te esperamos!
                            </p>
                            <button 
                                onClick={handleNavigateToMenu} 
                                className="btn btn-primary mt-3"
                            >
                                Ver Nuestro Menú
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <footer className="text-muted py-3 border-top">
                <p>Encuéntranos también en nuestras redes sociales | © 2025</p>
            </footer>
        </div>
    );
}

export default HomePage;
