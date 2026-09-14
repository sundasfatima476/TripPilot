import { useAuth } from './AuthContext';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav>
      <Link to="/">Home</Link>
      <Link to="/products">Products</Link>
      <Link to="/about">About</Link>
      
      {user && (
        <div className="user-menu">
          <span>Welcome, {user.name}</span>
          {user.role === 'admin' && (
            <Link to="/admindashboard" className="admin-link">
              Admin Panel
            </Link>
          )}
          <Link to="/dashboard">My Dashboard</Link>
          <button onClick={logout}>Logout</button>
        </div>
      )}
    </nav>
  );
};
