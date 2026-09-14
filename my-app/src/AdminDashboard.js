import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { FaChartBar, FaChartLine, FaChartPie, FaUsers, FaMoneyBill, FaTicketAlt, FaClock, FaPlane, FaHotel, FaBus, FaCar } from 'react-icons/fa';
import AdminHeader from './AdminHeader';
import AdminSidebar from './AdminSidepanel';
import { useAuth } from './AuthContext';
import axios from 'axios';
import Wallet from './wallet';
import PayoutManagement from './PaymentManagement';
import './AdminDashboard.css';
import Notifications from './NotificationManagementPage';
import DataAnalysis from './DataAnalysis';
import ContentManagement from './ContentManagementPage';

const AdminDashboard = () => {
  const [sidebarsOpen, setSidebarOpen] = useState(true);
  const [activePage, setActivePage] = useState('dashboard');
  const [activeService, setActiveService] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const { currentUser } = useAuth();

  const COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12'];

  const serviceIcons = {
    flights: FaPlane,
    hotels: FaHotel,
    buses: FaBus,
    cars: FaCar
  };

  //   Set default active service on load
  useEffect(() => {
    if (currentUser?.adminServices?.length > 0) {
      if (currentUser.adminServices.includes('all')) {
        setActiveService('all');
      } else {
        setActiveService(currentUser.adminServices[0]);
      }
    }
  }, [currentUser]);

  //   Fetch stats when service changes
  useEffect(() => {
    if (activeService && activePage === 'dashboard') {
      fetchStats();
    }
  }, [activeService, activePage]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const endpoint = activeService === 'all' 
        ? '/api/admin/stats/all/combined'
        : `/api/admin/stats/${activeService}`;
      
    const baseURL = window.location.hostname === 'localhost' 
  ? 'http://localhost:5000' 
  : '';

const response = await axios.get(`${baseURL}${endpoint}`, {
  params: { email: currentUser.email }
});

      if (response.data.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('  Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarsOpen);
  };

  //   Render service tabs
  const renderServiceTabs = () => {
    if (!currentUser?.adminServices) return null;

    const services = currentUser.adminServices.includes('all')
      ? ['all', 'flights', 'hotels', 'buses', 'cars']
      : currentUser.adminServices;

    return (
      <div className="service-tabs">
        {services.map(service => {
          const Icon = serviceIcons[service] || FaChartBar;
          return (
            <button
              key={service}
              className={`service-tab ${activeService === service ? 'active' : ''}`}
              onClick={() => setActiveService(service)}
            >
              <Icon />
              <span>{service.charAt(0).toUpperCase() + service.slice(1)}</span>
            </button>
          );
        })}
      </div>
    );
  };

  //   Format monthly data for charts
  const getMonthlyRevenueData = () => {
    if (!stats?.monthlyRevenue) return [];
    
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    return stats.monthlyRevenue.map(item => ({
      name: monthNames[item._id.month - 1],
      revenue: item.revenue
    }));
  };

  //   Format weekly data
  const getWeeklyBookingsData = () => {
    if (!stats?.weeklyBookings) return [];
    
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    return stats.weeklyBookings.map(item => ({
      day: dayNames[item._id - 1],
      bookings: item.count
    }));
  };

  const renderContent = () => {
    switch(activePage) {
      case 'notifications':
        return <Notifications />;
      
      case 'reports':
        return <DataAnalysis />;
      
      case 'content':
        return <ContentManagement />;
      case 'wallet':
        return <Wallet/>;
      case 'PayoutManagement':
        return <PayoutManagement/>;
      
      default:
        return (
          <div className='dashboard-overview'>
            {/*   Service Tabs */}
            {renderServiceTabs()}

            {loading ? (
              <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading dashboard data...</p>
              </div>
            ) : stats ? (
              <>
                {/* Stats Cards */}
                <div className="stats-section">
                  <div className="stat-cards">
                    <div className="stat-icons"><FaTicketAlt /></div>
                    <div className="stats-info">
                      <h3>Total Bookings</h3>
                      <p>{stats.stats?.totalBookings || 0}</p>
                    </div>
                  </div>
                  
                  <div className="stat-cards">
                    <div className="stat-icons"><FaMoneyBill /></div>
                    <div className="stats-info">
                      <h3>Total Revenue</h3>
                      <p>Rs.{(stats.stats?.totalRevenue || 0).toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <div className="stat-cards">
                    <div className="stat-icons"><FaUsers /></div>
                    <div className="stats-info">
                      <h3>Active Users</h3>
                      <p>{stats.stats?.activeUsers || 0}</p>
                    </div>
                  </div>
                  
                  <div className="stat-cards">
                    <div className="stat-icons"><FaClock /></div>
                    <div className="stats-info">
                      <h3>Pending Requests</h3>
                      <p>{stats.stats?.pendingRequests || 0}</p>
                    </div>
                  </div>
                </div>

                {/* Charts Section */}
                <div className="charts-section">
                  {/* Revenue Chart */}
                  <div className="chart-container">
                    <h3><FaChartBar /> Revenue Overview</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={getMonthlyRevenueData()}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                        <YAxis 
                          tickFormatter={(value) => `Rs.${value/1000}k`}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip 
                          formatter={(value) => [`Rs.${value.toLocaleString()}`, 'Revenue']}
                          cursor={{ fill: 'rgba(52, 152, 219, 0.1)' }}
                        />
                        <Legend />
                        <Bar 
                          dataKey="revenue" 
                          fill="url(#colorRevenue)"
                          radius={[8, 8, 0, 0]}
                          name="Revenue" 
                        />
                        <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#3498db" stopOpacity={0.8}/>
                            <stop offset="100%" stopColor="#3498db" stopOpacity={0.2}/>
                          </linearGradient>
                        </defs>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Booking Stats Pie Chart */}
                  {activeService === 'all' && stats.bookingStats && (
                    <div className="chart-container">
                      <h3><FaChartPie /> Booking Distribution</h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={stats.bookingStats}
                            cx="55%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            innerRadius={45}
                            outerRadius={70}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {stats.bookingStats.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                {/* Weekly Bookings Line Chart */}
                {stats.weeklyBookings && (
                  <div className="charts-section">
                    <div className="chart-container full-width">
                      <h3><FaChartLine /> Weekly Booking Trend</h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={getWeeklyBookingsData()}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="day" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Line 
                            type="monotone" 
                            dataKey="bookings" 
                            stroke="#2ecc71" 
                            strokeWidth={3}
                            name="Daily Bookings"
                            dot={{ fill: '#2ecc71', r: 4 }}
                            activeDot={{ r: 6 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Recent Bookings Table */}
                {stats.recentBookings && (
                  <div className="table-section">
                    <h3>Recent Bookings</h3>
                    <div className="table-container">
                      <table className="bookings-table">
                        <thead>
                          <tr>
                            <th>Booking ID</th>
                            <th>Customer</th>
                            <th>Service</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.recentBookings.map(booking => (
                            <tr key={booking.id}>
                              <td>#{booking.id.slice(-8)}</td>
                              <td>{booking.customer}</td>
                              <td>{booking.service}</td>
                              <td>Rs.{booking.amount.toLocaleString()}</td>
                              <td>
                                <span className={`status ${booking.status.toLowerCase()}`}>
                                  {booking.status}
                                </span>
                              </td>
                              <td>{new Date(booking.date).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="no-data">
                <p>No data available</p>
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className='admin-body'> 
      <div className="admin-dashboard">
        <AdminSidebar 
          sidebarsOpen={sidebarsOpen}
          toggleSidebar={toggleSidebar}
          activePage={activePage}
          setActivePage={setActivePage}
        />

        <div className="main-contents">
         {toggleSidebar}
       
          {renderContent()}
     
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;