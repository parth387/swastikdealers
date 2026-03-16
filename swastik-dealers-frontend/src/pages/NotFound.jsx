import { Link } from 'react-router-dom';
import './notFound.css';

function NotFound() {
  return (
    <div className="not-found-container">
      <div className="not-found-content">
        <div className="error-code">404</div>
        <h1 className="error-title">Page Not Found</h1>
        <p className="error-message">
          Oops! The page you're looking for doesn't exist or you don't have permission to access it.
        </p>
        <div className="error-actions">
          <Link to="/" className="home-button">
            Go to Home
          </Link>
          <button onClick={() => window.history.back()} className="back-button">
            Go Back
          </button>
        </div>
        <div className="error-suggestions">
          <p>You might be looking for:</p>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/properties">Properties</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
