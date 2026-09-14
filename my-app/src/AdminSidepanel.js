import React from 'react';
import { useAuth } from './AuthContext';
import { 
  FaTachometerAlt, 
  FaEdit, 
  FaBell, 
  FaChartBar, 
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaWallet,
  FaMoneyBill
} from 'react-icons/fa';

const AdminSidebar = ({ sidebarsOpen, toggleSidebar, activePage, setActivePage }) => {
  const { logout, currentUser } = useAuth();
  
  const menuItems = [
    { id: 'dashboard', icon: FaTachometerAlt, label: 'Dashboard' },
    { id: 'content', icon: FaEdit, label: 'Content Management' },
    { id: 'notifications', icon: FaBell, label: 'Notifications' },
    { id: 'reports', icon: FaChartBar, label: 'Data Analysis' },
    {id :'wallet', icon :FaWallet, label :'Wallet'},
      {id :'PayoutManagement', icon :FaMoneyBill, label :'Payout Management'}
  ];

  const handleItemClick = (itemId) => {
    if (itemId === 'logout') {
      logout();
    } else {
      setActivePage(itemId);
    }
  };

  return (
    <div className={`sidebars ${sidebarsOpen ? 'open' : 'closed'}`}>
      <div className="sidebars-header">
        {sidebarsOpen && <h2></h2>}
        <button className="hamburger-toggle" onClick={toggleSidebar}>
          <div className={`hamburger ${sidebarsOpen ? 'open' : ''}`}>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </button>
      </div>
      
      {/*   Admin Info */}
      {sidebarsOpen && (
        <div className="admin-info">
          <div className="admin-avatar">
            {currentUser?.email?.charAt(0).toUpperCase()}
          </div>
          <p className="admin-email">{currentUser?.email}</p>
          <div className="admin-services">
            {currentUser?.adminServices?.includes('all') ? (
              <span className="service-badge all">All Services</span>
            ) : (
              currentUser?.adminServices?.map(service => (
                <span key={service} className="service-badge">
                  {service}
                </span>
              ))
            )}
          </div>
        </div>
      )}
      
      <nav className="sidebars-nav">
        {menuItems.map(item => {
          const IconComponent = item.icon;
          return (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
              onClick={() => handleItemClick(item.id)}
              title={!sidebarsOpen ? item.label : ''}
            >
              <span className="nav-icon">
                <IconComponent />
              </span>
              {sidebarsOpen && <span className="nav-label">{item.label}</span>}
            </button>
          );
        })}
        
        {/*   Logout Button */}
        <button
          className="nav-item logout-item"
          onClick={() => handleItemClick('logout')}
          title={!sidebarsOpen ? 'Logout' : ''}
        >
          <span className="nav-icon">
            <FaSignOutAlt />
          </span>
          {sidebarsOpen && <span className="nav-label">Logout</span>}
        </button>
      </nav>
    </div>
  );
};

export default AdminSidebar;