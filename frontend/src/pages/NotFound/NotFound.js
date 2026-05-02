import { Link } from 'react-router-dom';
import './NotFound.css';

const NotFound = () => (
  <div className="notfound">
    <p className="notfound__code">404</p>
    <h1>Page Not Found</h1>
    <p className="notfound__msg">The page you're looking for doesn't exist or has been moved.</p>
    <Link to="/" className="btn-primary">Back to Home</Link>
  </div>
);

export default NotFound;
