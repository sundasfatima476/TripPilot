import './App.css';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext'; 
import { FaWhatsapp } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import Header from './header';
import Footer from './footer';
import Slider from './Slider';
import Booking from './Booking';
import AdminDashboard from './AdminDashboard';
import GroupBooking from './GroupBooking';
import Forgotpassword from './forgotpass';
import MyTrips from './MyTrips';
import ContactUs from './ContactUs';
import OfferDetails from './OfferDetails';
import Weather from './MapsWeather';
import PrivacyPolicy from './policy';
import TermsConditions from './terms';
import CancellationPolicy from './cancellation';
import RefundPolicy from './refund';
import Payment from './payment.js';
import Wallet from './wallet.js';
import Login from './Login';
import FAQs from './FAQs';
import TestimonialSection from './testimonial';
import ReviewsRatingsPage from './ReviewsRatingsPage';
import Recommendation from './Recommendation';
import BookingPage from './BookingPage';
import PackageDetail from './PackageDetail';
import ProductDelivery from './ProductDelivery';
import ProtectedRoute from './ProtectedRoute';
import PaymentCallback from './Paymentcallback.js';
import PaymentSuccess from './PaymentSuccess.js';
import pic1 from './images/icon3.jpg';
import pic2 from './images/karachi.jpg';
import pic3 from './images/icon4.jpeg';
import Destination from './Destination';
import Video from './images/vid2.mp4';
import UserNotifications from './UserNotificationPage.js';

//   Loading Component
const LoadingScreen = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#f5f5f5'
  }}>
    <div style={{ textAlign: 'center' }}>
      <div style={{
        border: '4px solid #f3f3f3',
        borderTop: '4px solid #056458',
        borderRadius: '50%',
        width: '50px',
        height: '50px',
        animation: 'spin 1s linear infinite',
        margin: '0 auto 20px'
      }}></div>
      <p style={{ color: '#056458', fontSize: '18px' }}>Loading...</p>
    </div>
  </div>
);

//   Public Route Component
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <LoadingScreen />;
  }
  
  return !isAuthenticated ? children : <Navigate to="/" replace />;
};

//   App Content Component (handles auth loading)
function AppContent() {
  const { loading } = useAuth();
  
  //   Show loading screen while checking authentication
  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <Routes>
      {/*   ADMIN DASHBOARD - Protected Route */}
      <Route path="/admindashboard" element={
        <ProtectedRoute requireAdmin={true}>
          <AdminDashboard />
        </ProtectedRoute>
      } />

      {/*   PUBLIC ROUTES */}
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />
      
      <Route path="/faqs" element={<FAQs />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/terms-conditions" element={<TermsConditions />} />
      <Route path="/cancellation-policy" element={<CancellationPolicy />} />
      <Route path="/refund-policy" element={<RefundPolicy />} />
      <Route path="/forgotpass" element={<Forgotpassword/>} />
      <Route path="/reviews" element={<ReviewsRatingsPage />} />

        <Route path="/paymentcallback" element={<PaymentCallback />} />
        <Route path="/paymentsuccess" element={<PaymentSuccess />} />
      
      {/*   HOME PAGE ROUTE */}
      <Route path="/" element={<HomeLayout />} />
      
      {/*   PROTECTED ROUTES */}
      <Route path="/recommendation" element={
        <ProtectedRoute>
          <MainLayout>
            <Recommendation />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/recommendations/:type/:id" element={<PackageDetail />} />
      <Route path="/bookingpage" element={<BookingPage />} />
      
      <Route path="/productdelivery" element={
        <ProtectedRoute>
          <MainLayout>
            <ProductDelivery />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/offerdetails" element={
        <MainLayout>
          <OfferDetails />
        </MainLayout>
      } />
      
      <Route path="/payment" element={
        <ProtectedRoute>
          <MainLayout>
            <Payment />
          </MainLayout>
        </ProtectedRoute>
      } />
       <Route path="/wallet" element={
        <ProtectedRoute>
          <MainLayout>
            <Wallet />
          </MainLayout>
        </ProtectedRoute>
      } />

      <Route path="/mytrips" element={
        <ProtectedRoute>
          <MyTrips />
        </ProtectedRoute>
      } /> 
      
      <Route path="/usernotification" element={
        <ProtectedRoute>
          <UserNotifications />
        </ProtectedRoute>
      } /> 
      
      
      <Route path="/mapsweather" element={
        <ProtectedRoute>
          <Weather/>
        </ProtectedRoute>
      } /> 
      
      <Route path="/booking" element={
        <ProtectedRoute>
          <MainLayout>
            <Booking />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/groupbooking" element={
        <ProtectedRoute>
          <MainLayout>
            <GroupBooking />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/contact" element={<ContactUs />} />

      {/*   404 Page */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <AppContent />
        </div>
      </Router>
    </AuthProvider>
  );
}

//   HOME LAYOUT COMPONENT
function HomeLayout() {
  const navigate = useNavigate();
  const destinations = [ 
    {
      image: pic2, 
      title: "Karachi", 
      description: "Beautiful places to visit around!",
      cityId: "karachi"
    },
    { 
      image: pic1, 
      title: "Islamabad", 
      description: "Visit an exciting place with us!",
      cityId: "islamabad"
    },
    {
      image: pic3, 
      title: "Lahore", 
      description: "The city of amazing night view!",
      cityId: "lahore"
    }
  ];

  const handleCityClick = (cityId) => {
    navigate('/offerdetails', { state: { selectedCity: cityId } });
  };

  return (
    <div>
      <Header />
      <main className='main'>
        <section className="hero">
          <video autoPlay muted loop playsInline className="hero-video">
            <source src={Video} type="video/mp4" />
          </video>
          
          <div className="hero-decoration decoration-1"></div>
          <div className="hero-decoration decoration-2"></div>
          
          <div className="hero-content">
            <h1>Discover Your Next Adventure!</h1>
            <p>Explore the world with our exclusive travel and packages.</p>
            <Link to='/booking' className="hero-btn1">Book Your Trip</Link>
          </div>
        </section>  
        
        <section id="destinations" className="destinations">
          <div className="section-header">
            <h2>Best Destination</h2>
            <p>Visit and Enjoy these awesome place with us!</p>
          </div>

          <div className="destinations-grid">
            {destinations.map((destination, index) => (
              <Destination key={index} {...destination} />
            ))}
          </div>
        </section>     
        
        <Slider/>
        <TestimonialSection />   
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

//   MAIN LAYOUT COMPONENT
function MainLayout({ children }) {
  return (
    <div>
      <Header />
      <main className='main'>
        {children}
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

//   NOT FOUND COMPONENT
function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '80px' }}>
      <h1>404 - Page Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <br/><br/>
      <Link to="/" className="hero-btn1">Go Home</Link>
    </div>
  );
}

//   WHATSAPP BUTTON COMPONENT
function WhatsAppButton() {
  return (
    <a 
      href="https://wa.me/1234567890" 
      className="whatsapp-btn" 
      target="_blank" 
      rel="noopener noreferrer"
      aria-label="Contact us on WhatsApp"
    >
      <FaWhatsapp />
    </a>
  );
}

export default App;