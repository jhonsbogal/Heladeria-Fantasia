import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="container text-center my-5">
      <h1 className="display-1 text-danger">404</h1>
      <h2 className="mb-4">Página No Encontrada</h2>
      <p className="lead">
        Lo sentimos, la dirección a la que intentas acceder no existe en la Heladería.
      </p>
      <Link to="/" className="btn btn-primary mt-3">
        Volver a la Página Principal (Menú)
      </Link>
    </div>
  );
};

export default NotFound;