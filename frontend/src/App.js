import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import axios from 'axios';
import { Toaster, toast } from 'sonner';
import { 
  Search, 
  User, 
  Menu, 
  X, 
  ChevronRight,
  Wind,
  Droplets,
  Zap,
  Shield,
  Award,
  Factory,
  Phone,
  Mail,
  MapPin,
  Check,
  ArrowRight,
  Star,
  Leaf
} from 'lucide-react';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || '';
const API = BACKEND_URL ? `${BACKEND_URL}/api` : '';
const hasBackend = Boolean(BACKEND_URL && BACKEND_URL !== 'undefined');
const SUPPORT_WEBHOOK_URL = 'https://services.leadconnectorhq.com/hooks/eAE21tVIbkFC6dUHwja9/webhook-trigger/1bc54a04-2e70-44ac-8c13-1f9fbe43bb2a';
const DEALER_WEBHOOK_URL = 'https://services.leadconnectorhq.com/hooks/eAE21tVIbkFC6dUHwja9/webhook-trigger/mBuW66MA1MShdmML5Hqr';

// Configure axios
axios.defaults.withCredentials = true;

// ==================== CONTEXTS ====================

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Auth Provider
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      if (hasBackend) {
        const response = await axios.get(`${API}/auth/me`);
        setUser(response.data);
      } else {
        setUser(null);
      }
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + '/auth/callback';
    window.location.href = `https://auth.Kazumaagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const logout = async () => {
    if (!hasBackend) {
      setUser(null);
      toast.success('Logged out successfully');
      return;
    }

    try {
      await axios.post(`${API}/auth/logout`);
      setUser(null);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

// ==================== COMPONENTS ====================

// Header Component
const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, login, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'About', path: '/about' },
    { name: 'Support', path: '/support' },
    { name: 'Dealer Enquiry', path: '/dealer' },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-shadow duration-300 ${scrolled ? 'glass-nav shadow-sm' : 'bg-white'}`}>
      <div className="section-container">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
            <img src="/products/Kazuma-logo.svg" alt="Kazuma™" className="h-4 lg:h-6" onError={(e) => {e.target.style.display='none'; e.target.nextSibling.style.display='block';}} />
            <span className="font-display text-xl font-bold text-slate-900" style={{display:'none'}}>KAZUMA™</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map(link => (
              <Link 
                key={link.path} 
                to={link.path} 
                className="text-sm font-medium uppercase tracking-wider text-slate-600 hover:text-[#ED3237] transition-colors duration-200"
                data-testid={`nav-${link.name.toLowerCase().replace(' ', '-')}`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2" 
              onClick={() => setMenuOpen(!menuOpen)}
              data-testid="mobile-menu-btn"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="lg:hidden py-4 border-t border-slate-100">
            <nav className="flex flex-col gap-4">
              {navLinks.map(link => (
                <Link 
                  key={link.path} 
                  to={link.path} 
                  className="text-base font-medium text-slate-700 hover:text-[#ED3237]"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

// Footer Component
const Footer = () => (
  <footer className="bg-slate-900 text-white pt-16 pb-8">
    <div className="section-container">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
        <div>
          <h3 className="font-display text-2xl font-bold mb-4">KAZUMA™</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Cooling Ka Big Daddy. Backed by 40+ years of manufacturing legacy by Vikas Spool Pvt. Ltd.
          </p>
        </div>
        <div>
          <h4 className="font-medium text-lg mb-4">Quick Links</h4>
          <nav className="flex flex-col gap-2">
            <Link to="/shop" className="text-slate-400 hover:text-white text-sm">Shop All Products</Link>
            <Link to="/about" className="text-slate-400 hover:text-white text-sm">About Us</Link>
            <Link to="/support" className="text-slate-400 hover:text-white text-sm">Support</Link>
            <Link to="/dealer" className="text-slate-400 hover:text-white text-sm">Dealer Enquiry</Link>
          </nav>
        </div>
        <div>
          <h4 className="font-medium text-lg mb-4">Contact</h4>
          <div className="flex flex-col gap-3 text-sm text-slate-400">
            <a href="tel:+919800001412" className="flex items-center gap-2 hover:text-white">
              <Phone size={16} /> +91 9800001412
            </a>
            <a href="mailto:connect@kazuma.in" className="flex items-center gap-2 hover:text-white">
              <Mail size={16} /> connect@kazuma.in
            </a>
            <span className="flex items-start gap-2">
              <MapPin size={16} className="flex-shrink-0 mt-0.5" />
              Patauda, Jhajjar, Haryana, India
            </span>
          </div>
        </div>
        <div>
          <h4 className="font-medium text-lg mb-4">Manufactured By</h4>
          <p className="text-slate-400 text-sm">
            Vikas Spool Private Limited<br />
            Integrated manufacturing campus<br />
            10+ acres in Jhajjar, Haryana
          </p>
        </div>
      </div>
      <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-slate-500 text-sm">© 2024 Kazuma™. All rights reserved.</p>
        <p className="text-slate-500 text-sm">Marketed by V & S Polyplast LLP</p>
      </div>
    </div>
  </footer>
);

// Product Card Component
const ProductCard = ({ product }) => {
  // Function to encode image paths for URLs
  const encodeImagePath = (path) => {
    return path.replace(/ /g, '%20');
  };

  return (
    <div className="product-card group" data-testid={`product-card-${product.product_id}`}>
      <Link to={`/product/${product.slug}`} className="block">
        <div className="aspect-[4/5] bg-slate-50 overflow-hidden">
          <img 
            src={encodeImagePath(product.images[0])} 
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              console.error('Image failed to load:', product.images[0]);
              e.target.src = '/products/Founder.jpg'; // Fallback image
            }}
          />
        </div>
      </Link>
      <div className="p-4">
        <Link to={`/product/${product.slug}`}>
          <h3 className="font-display text-lg font-semibold text-slate-900 mb-1">{product.name.replace('Kazuma ', '').replace(' - ', ' ')}</h3>
        </Link>
        <p className="text-slate-500 text-sm mb-2">{product.short_description}</p>
        <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
          <span className="flex items-center gap-1"><Droplets size={14} /> {product.tank_capacity}L</span>
          <span>•</span>
          <span className="flex items-center gap-1"><Wind size={14} /> {product.air_delivery} CMH</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
          <span>4 Color Options</span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xl font-bold text-slate-900">₹{product.price.toLocaleString()}</span>
            {product.original_price && (
              <span className="text-sm text-slate-400 line-through ml-2">₹{product.original_price.toLocaleString()}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== PAGES ====================

// Homepage
const HomePage = () => {
  const [products, setProducts] = useState([
    {
      product_id: 1,
      name: "Kazuma K Pro 130 - 1L",
      model_name: "K-PRO-130-1L",
      slug: "k-pro-130-1l",
      short_description: "Powerful cooling for large spaces",
      tank_capacity: 130,
      air_delivery: 9000,
      price: 18990,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO 130 1L/img2054.jpg"],
      category: "K Pro 130",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "1 ZenCool Pad",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "Two Years Warranty",
      in_stock: true
    },
    {
      product_id: 2,
      name: "Kazuma K Pro 150 - 3L",
      model_name: "K-PRO-150-3L",
      slug: "k-pro-150-3l",
      short_description: "Maximum cooling performance",
      tank_capacity: 150,
      air_delivery: 9000,
      price: 20990,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO 150 3L/img2799.jpg"],
      category: "K Pro 150",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true
    },
    {
      product_id: 3,
      name: "Kazuma K Pro Max 150 - 1G",
      model_name: "K-PRO-MAX-150-1G",
      slug: "k-pro-max-150-1g",
      short_description: "Ultimate commercial cooling power",
      tank_capacity: 150,
      air_delivery: 15000,
      price: 26990,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO MAX 1G/img2953.jpg"],
      category: "K Pro Max",
      featured: true,
      air_cooler_category: "Commercial and Industrial",
      power_consumption: "475 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "610 MM (24\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "1 ZenCool Pad",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true
    }
  ]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Only try to fetch from API if backend URL is configured
        if (BACKEND_URL && BACKEND_URL !== 'undefined') {
          await axios.post(`${API}/seed`);
          const response = await axios.get(`${API}/products/featured`);
          setProducts(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch products:', error);
        // Keep dummy products if API fails
      }
    };
    fetchProducts();
  }, []);

  return (
    <main className="pt-16 lg:pt-20">
      {/* Hero Section */}
      <section className="relative bg-white overflow-hidden">
        <div className="section-container py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in-up">
              <span className="inline-block bg-red-50 text-[#ED3237] text-sm font-medium px-4 py-1 rounded-full mb-6">
                40+ Years Manufacturing Legacy
              </span>
              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-900 leading-tight mb-6 uppercase tracking-tight">
                Cooling Ka<br />Big Daddy!
              </h1>
              <p className="text-lg text-slate-600 mb-8 max-w-lg">
                Powerful, dependable cooling for Indian summers. Built with precision, 
                backed by Vikas Spool's 40+ years of manufacturing excellence.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/shop" className="btn-primary flex items-center gap-2" data-testid="hero-shop-now">
                  Shop Now <ArrowRight size={18} />
                </Link>
                <Link to="/shop" className="btn-secondary" data-testid="hero-view-all">
                  View All Coolers
                </Link>
              </div>
            </div>
            <div className="animate-fade-in-up animation-delay-200">
              <img 
                src="/products/Home-Img.png" 
                alt="Kazuma K Pro Air Cooler"
                className="w-full max-w-lg mx-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="bg-slate-900 py-6">
        <div className="section-container">
          <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-16 text-white/90">
            <div className="flex items-center gap-2 text-sm">
              <Factory size={20} /> 100% In-house Manufacturing
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Award size={20} /> 2 Years Warranty
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Shield size={20} /> 8X Strength Body
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Leaf size={20} /> Sustainable Operations
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 lg:py-24 bg-slate-50">
        <div className="section-container">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-slate-900 uppercase tracking-tight">
                Featured Products
              </h2>
              <p className="text-slate-600 mt-2">Built for Indian summers</p>
            </div>
            <Link to="/shop" className="hidden md:flex items-center gap-2 text-[#ED3237] font-medium hover:gap-3 transition-all">
              View All <ChevronRight size={18} />
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map(product => (
              <ProductCard key={product.product_id} product={product} />
            ))}
          </div>
          <Link to="/shop" className="md:hidden flex items-center justify-center gap-2 text-[#ED3237] font-medium mt-8">
            View All Products <ChevronRight size={18} />
          </Link>
        </div>
      </section>

      {/* Why Kazuma - Bento Grid */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="section-container">
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-slate-900 mb-12 text-center uppercase tracking-tight">
            Why Kazuma?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-[#ED3237] text-white p-8 rounded-lg lg:col-span-2 noise-overlay">
              <Factory size={40} className="mb-4" />
              <h3 className="font-display text-2xl font-bold mb-2">100% In-house Manufacturing</h3>
              <p className="text-white/80">Every component designed and assembled in our 10+ acre facility in Jhajjar, Haryana. Complete quality control from start to finish.</p>
            </div>
            <div className="bg-slate-900 text-white p-8 rounded-lg">
              <Award size={40} className="mb-4" />
              <h3 className="font-display text-xl font-bold mb-2">40+ Years Legacy</h3>
              <p className="text-white/70">Backed by Vikas Spool Pvt Ltd's decades of manufacturing excellence.</p>
            </div>
            <div className="bg-red-50 p-8 rounded-lg">
              <Zap size={40} className="text-[#ED3237] mb-4" />
              <h3 className="font-display text-xl font-bold mb-2 text-slate-900">Energy Efficient</h3>
              <p className="text-slate-600">Maximum cooling with minimal power consumption. Designed for long hours.</p>
            </div>
            <div className="bg-slate-100 p-8 rounded-lg">
              <Shield size={40} className="text-slate-700 mb-4" />
              <h3 className="font-display text-xl font-bold mb-2 text-slate-900">8X Strength Body</h3>
              <p className="text-slate-600">100% virgin plastic body built to last through years of use.</p>
            </div>
            <div className="bg-slate-100 p-8 rounded-lg">
              <Star size={40} className="text-slate-700 mb-4" />
              <h3 className="font-display text-xl font-bold mb-2 text-slate-900">2 Year Warranty</h3>
              <p className="text-slate-600">Complete peace of mind with warranty coverage.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Founders Message */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-[#ED3237] font-medium mb-4 block">From the Founders</span>
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-slate-900 mb-6">
                Building Trust, Summer After Summer
              </h2>
              <p className="text-slate-600 mb-4 leading-relaxed">
                "We enter the air cooler category with clarity and purpose. Not because the market needed another brand, but because it needed a better approach."
              </p>
              <p className="text-slate-600 mb-6 leading-relaxed">
                "The name Kazuma, inspired by harmony and balance, reflects our approach. This brand is built on listening, shared growth, and creating experiences that feel balanced, reliable, and reassuring."
              </p>
              <Link to="/about" className="text-[#ED3237] font-medium flex items-center gap-2 hover:gap-3 transition-all">
                Read Full Story <ArrowRight size={18} />
              </Link>
            </div>
            <div className="bg-slate-100 rounded-lg p-8">
              <img 
                src="/products/front.jpg"
                alt="Manufacturing facility"
                className="rounded-lg w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Manufacturing Backbone */}
      <section className="py-16 lg:py-24 bg-slate-900 text-white">
        <div className="section-container">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl lg:text-4xl font-bold mb-4 uppercase tracking-tight">
              Manufacturing Backbone
            </h2>
            <p className="text-white/70 max-w-2xl mx-auto">
              Vikas Spool Private Limited - Where precision meets excellence
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { value: '10+', label: 'Acres Facility' },
              { value: '52', label: 'Injection Moulding Machines' },
              { value: '1100 kW', label: 'Rooftop Solar' },
              { value: '300+', label: 'Team Members' },
            ].map((stat, idx) => (
              <div key={idx} className="text-center">
                <div className="font-display text-4xl lg:text-5xl font-bold text-[#ED3237] mb-2">{stat.value}</div>
                <div className="text-white/70">{stat.label}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-8 mt-12 pt-12 border-t border-white/10">
            <div className="flex items-center gap-2 text-white/80">
              <Check size={20} className="text-green-400" /> Zero Liquid Discharge
            </div>
            <div className="flex items-center gap-2 text-white/80">
              <Check size={20} className="text-green-400" /> In-house Plastic Recycling
            </div>
            <div className="flex items-center gap-2 text-white/80">
              <Check size={20} className="text-green-400" /> Sustainable Operations
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-red-50">
        <div className="section-container text-center">
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-slate-900 mb-4 uppercase tracking-tight">
            Need Help Choosing?
          </h2>
          <p className="text-slate-600 mb-8 max-w-xl mx-auto">
            Our team is here to help you find the perfect cooling solution for your space.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/support" className="btn-primary" data-testid="cta-contact">
              Contact Us
            </Link>
            <a href="https://wa.me/919873031507" target="_blank" rel="noopener noreferrer" className="btn-secondary" data-testid="cta-whatsapp">
              WhatsApp Us
            </a>
            <Link to="/dealer" className="btn-ghost" data-testid="cta-dealer">
              Dealer Enquiry
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

// Shop Page
const ShopPage = () => {
  // Kazuma products data
  const dummyProducts = [
    {
      product_id: 1,
      name: "Kazuma K Pro 130 - 1G",
      model_name: "K-PRO-130-1G",
      slug: "k-pro-130-1g",
      short_description: "Powerful cooling for large spaces",
      tank_capacity: 130,
      air_delivery: 9000,
      price: 18990,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO 130 1G/img1573.jpg"],
      category: "K Pro 130",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "1 ZenCool Pad",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "Two Years Warranty",
      in_stock: true
    },
    {
      product_id: 2,
      name: "Kazuma K Pro 130 - 3G",
      model_name: "K-PRO-130-3G",
      slug: "k-pro-130-3g",
      short_description: "Enhanced cooling capacity",
      tank_capacity: 130,
      air_delivery: 9000,
      price: 19490,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO 130 3G/img1779.jpg"],
      category: "K Pro 130",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "Two Years Warranty",
      in_stock: true
    },
    {
      product_id: 3,
      name: "Kazuma K Pro 130 - 1L",
      model_name: "K-PRO-130-1L",
      slug: "k-pro-130-1l",
      short_description: "High-performance cooling",
      tank_capacity: 130,
      air_delivery: 9000,
      price: 19490,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO 130 1L/img2054.jpg"],
      category: "K Pro 130",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "1 ZenCool Pad",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "Two Years Warranty",
      in_stock: true
    },
    {
      product_id: 4,
      name: "Kazuma K Pro 130 - 3L",
      model_name: "K-PRO-130-3L",
      slug: "k-pro-130-3l",
      short_description: "Maximum cooling performance",
      tank_capacity: 130,
      air_delivery: 9000,
      price: 19990,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO 130 3L/img2119.jpg"],
      category: "K Pro 130",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      horizontal_louvers: "Manual",
      vertical_louver: "Auto Swing, Motorised",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "Two Years Warranty",
      in_stock: true
    },
    {
      product_id: 5,
      name: "Kazuma K Pro 150 - 1G",
      model_name: "K-PRO-150-1G",
      slug: "k-pro-150-1g",
      short_description: "Enhanced cooling capacity",
      tank_capacity: 150,
      air_delivery: 9000,
      price: 19990,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO 150 1G/img1573.jpg"],
      category: "K Pro 150",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "1 ZenCool Pad",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true
    },
    {
      product_id: 6,
      name: "Kazuma K Pro 150 - 3G",
      model_name: "K-PRO-150-3G",
      slug: "k-pro-150-3g",
      short_description: "Maximum cooling performance",
      tank_capacity: 150,
      air_delivery: 9000,
      price: 20490,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO 150 3G/img2459.jpg"],
      category: "K Pro 150",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true
    },
    {
      product_id: 7,
      name: "Kazuma K Pro 150 - 1L",
      model_name: "K-PRO-150-1L",
      slug: "k-pro-150-1l",
      short_description: "High-performance cooling",
      tank_capacity: 150,
      air_delivery: 9000,
      price: 20490,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO 150 1L/img2734.jpg"],
      category: "K Pro 150",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true
    },
    {
      product_id: 8,
      name: "Kazuma K Pro 150 - 3L",
      model_name: "K-PRO-150-3L",
      slug: "k-pro-150-3l",
      short_description: "Maximum cooling performance",
      tank_capacity: 150,
      air_delivery: 9000,
      price: 20990,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO 150 3L/img2799.jpg"],
      category: "K Pro 150",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true
    },
    {
      product_id: 9,
      name: "Kazuma K Pro Max 150 - 1G",
      model_name: "K-PRO-MAX-150-1G",
      slug: "k-pro-max-150-1g",
      short_description: "Ultimate commercial cooling power",
      tank_capacity: 150,
      air_delivery: 15000,
      price: 26990,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO MAX 1G/img2953.jpg"],
      category: "K Pro Max",
      featured: true,
      air_cooler_category: "Commercial and Industrial",
      power_consumption: "475 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "610 MM (24\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "1 ZenCool Pad",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true
    },
    {
      product_id: 10,
      name: "Kazuma K Pro Max 150 - 3G",
      model_name: "K-PRO-MAX-150-3G",
      slug: "k-pro-max-150-3g",
      short_description: "Maximum industrial cooling performance",
      tank_capacity: 150,
      air_delivery: 15000,
      price: 27990,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO MAX 3G/img3120.jpg"],
      category: "K Pro Max",
      featured: true,
      air_cooler_category: "Commercial and Industrial",
      power_consumption: "475 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "610 MM (24\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true
    },
    {
      product_id: 11,
      name: "Kazuma K Pro Max 150 - 1L",
      model_name: "K-PRO-MAX-150-1L",
      slug: "k-pro-max-150-1l",
      short_description: "Ultimate commercial cooling",
      tank_capacity: 150,
      air_delivery: 15000,
      price: 27990,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO MAX 1L/img3287.jpg"],
      category: "K Pro Max",
      featured: true,
      air_cooler_category: "Commercial and Industrial",
      power_consumption: "475 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "610 MM (24\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true
    },
    {
      product_id: 12,
      name: "Kazuma K Pro Max 150 - 3L",
      model_name: "K-PRO-MAX-150-3L",
      slug: "k-pro-max-150-3l",
      short_description: "Premium commercial solution",
      tank_capacity: 150,
      air_delivery: 15000,
      price: 28990,
      original_price: null,
      discount_percentage: 0,
      images: ["/products/K PRO MAX 3L/img3460.jpg"],
      category: "K Pro Max",
      featured: true,
      air_cooler_category: "Commercial and Industrial",
      power_consumption: "475 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "610 MM (24\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true
    }
  ];

  const [products, setProducts] = useState(dummyProducts);
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const [filters, setFilters] = useState({
    category: params.get('category') || '',
    sortBy: 'popularity'
  });

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        if (BACKEND_URL && BACKEND_URL !== 'undefined') {
          let url = `${API}/products`;
          const queryParams = [];
          if (filters.category) queryParams.push(`category=${filters.category}`);
          if (filters.sortBy) queryParams.push(`sort_by=${filters.sortBy}`);
          if (queryParams.length) url += `?${queryParams.join('&')}`;
          
          const response = await axios.get(url);
          setProducts(response.data);
        } else {
          // Filter dummy products based on category
          let filtered = [...dummyProducts];
          if (filters.category) {
            filtered = filtered.filter(p => p.category === filters.category);
          }
          // Sort products
          if (filters.sortBy === 'price_low') {
            filtered.sort((a, b) => a.price - b.price);
          } else if (filters.sortBy === 'price_high') {
            filtered.sort((a, b) => b.price - a.price);
          } else if (filters.sortBy === 'capacity') {
            filtered.sort((a, b) => b.tank_capacity - a.tank_capacity);
          } else if (filters.sortBy === 'air_delivery') {
            filtered.sort((a, b) => b.air_delivery - a.air_delivery);
          }
          setProducts(filtered);
        }
      } catch (error) {
        console.error('Failed to fetch products:', error);
        // Fallback to dummy products on error
        let filtered = [...dummyProducts];
        if (filters.category) {
          filtered = filtered.filter(p => p.category === filters.category);
        }
        setProducts(filtered);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [filters]);

  return (
    <main className="pt-20 lg:pt-24 pb-16">
      <div className="section-container">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-4xl font-bold text-slate-900 uppercase tracking-tight">Shop All Coolers</h1>
          <p className="text-slate-600 mt-2">Powerful, dependable cooling for Indian summers</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-8 p-4 bg-slate-50 rounded-lg">
          <select 
            value={filters.category}
            onChange={(e) => setFilters({...filters, category: e.target.value})}
            className="px-4 py-2 border border-slate-200 rounded-md bg-white text-sm"
            data-testid="filter-category"
          >
            <option value="">All Categories</option>
            <option value="K Pro 130">K PRO 130</option>
            <option value="K Pro 150">K PRO 150</option>
            <option value="K Pro Max">K PRO MAX</option>
          </select>
          <select 
            value={filters.sortBy}
            onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
            className="px-4 py-2 border border-slate-200 rounded-md bg-white text-sm"
            data-testid="filter-sort"
          >
            <option value="popularity">Popularity</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
            <option value="capacity">Tank Capacity</option>
            <option value="air_delivery">Air Delivery</option>
          </select>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1,2,3].map(i => (
              <div key={i} className="bg-slate-100 animate-pulse rounded-lg h-96" />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8" data-testid="products-grid">
            {products.map(product => (
              <ProductCard key={product.product_id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-slate-500">No products found</p>
          </div>
        )}
      </div>
    </main>
  );
};

// Product Detail Page
const ProductDetailPage = () => {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const navigate = useNavigate();

  // Function to encode image paths for URLs
  const encodeImagePath = (path) => {
    return path.replace(/ /g, '%20');
  };

  // Dummy products data for offline mode
  const dummyProducts = {
    'k-pro-130-1g': {
      product_id: 1,
      name: "Kazuma K Pro 130 - 1G",
      model_name: "K-PRO-130-1G",
      slug: "k-pro-130-1g",
      short_description: "Powerful cooling for large spaces",
      description: "The Kazuma K Pro 130 - 1G is our premium home and luxury commercial air cooler designed for maximum cooling performance. Features a massive 130L tank capacity, powerful 9000 CMH air delivery, and energy-efficient 375W motor. Built with high endurance metal blades and backed by our comprehensive warranty.",
      tank_capacity: 130,
      air_delivery: 9000,
      price: 18990,
      original_price: 19990,
      discount_percentage: 5,
      images: [
        "/products/K PRO 130 1G/img1573.jpg",
        "/products/K PRO 130 1G/img1576.jpg", 
        "/products/K PRO 130 1G/img1582.jpg",
        "/products/K PRO 130 1G/img1588.jpg"
      ],
      category: "K Pro 130",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "1 ZenCool Pad",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "Two Years Warranty",
      in_stock: true,
      color_variants: [
        {
          name: "Hero Color",
          price: 18990,
          original_price: 19990,
          images: [
            "/products/K PRO 130 1G/img1573.jpg",
            "/products/K PRO 130 1G/img1576.jpg", 
            "/products/K PRO 130 1G/img1582.jpg",
            "/products/K PRO 130 1G/img1588.jpg"
          ]
        },
        {
          name: "Premium Color", 
          price: 19990,
          original_price: 21990,
          images: [
            "/products/K PRO 130 1G/img1573.jpg",
            "/products/K PRO 130 1G/img1576.jpg", 
            "/products/K PRO 130 1G/img1582.jpg",
            "/products/K PRO 130 1G/img1588.jpg"
          ]
        }
      ],
      features: [
        "130L Large Tank Capacity",
        "9000 CMH Powerful Air Delivery", 
        "375W Energy Efficient Motor",
        "High Endurance Metal Blades",
        "Kazuma ZenCool Pads",
        "Auto Water Level Indicator",
        "5 Heavy Duty Industrial Castors",
        "Two Years Warranty"
      ],
      specs: {
        "Tank Capacity": "130 Liters",
        "Air Delivery": "9000 CMH",
        "Power Consumption": "375 Watts",
        "Fan Size": "465 MM (18.5\")",
        "Fan Type": "High Endurance Metal Blades",
        "Cooling Media": "Kazuma ZenCool Pads",
        "Cooling Pads": "1 ZenCool Pad",
        "Safety Feature": "Thermal Overload Protection",
        "Air Deflection": "8-Way Grill",
        "Speed Levels": "3 Speed (High, Medium, Low)",
        "Water Inlet": "Manual + Float Valve",
        "Water Level Indicator": "Inbuilt",
        "Portability": "5 Heavy Duty Industrial Castors",
        "Dimensions": "80 x 60 x 143 cm",
        "Warranty": "Two Years Warranty"
      }
    },
    'k-pro-130-3g': {
      product_id: 2,
      name: "Kazuma K Pro 130 - 3G",
      model_name: "K-PRO-130-3G",
      slug: "k-pro-130-3g",
      description: "The Kazuma K Pro 130 - 3G delivers enhanced cooling performance with 3 ZenCool pads for superior cooling efficiency. Perfect for large spaces requiring maximum air delivery and consistent cooling throughout the day.",
      tank_capacity: 130,
      air_delivery: 9000,
      price: 19490,
      original_price: 20490,
      discount_percentage: 5,
      images: [
        "/products/K PRO 130 3G/img1779.jpg",
        "/products/K PRO 130 3G/img1782.jpg", 
        "/products/K PRO 130 3G/img1785.jpg",
        "/products/K PRO 130 3G/img1788.jpg"
      ],
      category: "K Pro 130",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "Two Years Warranty",
      in_stock: true,
      color_variants: [
        {
          name: "Hero Color",
          price: 19490,
          original_price: 20490,
          images: [
            "/products/K PRO 130 3G/img1779.jpg",
            "/products/K PRO 130 3G/img1782.jpg", 
            "/products/K PRO 130 3G/img1785.jpg",
            "/products/K PRO 130 3G/img1788.jpg"
          ]
        },
        {
          name: "Premium Color", 
          price: 20490,
          original_price: 22490,
          images: [
            "/products/K PRO 130 3G/img1779.jpg",
            "/products/K PRO 130 3G/img1782.jpg", 
            "/products/K PRO 130 3G/img1785.jpg",
            "/products/K PRO 130 3G/img1788.jpg"
          ]
        }
      ],
      features: [
        "130L Large Tank Capacity",
        "9000 CMH Powerful Air Delivery", 
        "375W Energy Efficient Motor",
        "High Endurance Metal Blades",
        "3 ZenCool Pads for Enhanced Cooling",
        "Auto Water Level Indicator",
        "5 Heavy Duty Industrial Castors",
        "Two Years Warranty"
      ],
      specs: {
        "Tank Capacity": "130 Liters",
        "Air Delivery": "9000 CMH",
        "Power Consumption": "375 Watts",
        "Fan Size": "465 MM (18.5\")",
        "Fan Type": "High Endurance Metal Blades",
        "Cooling Media": "Kazuma ZenCool Pads",
        "Cooling Pads": "3 ZenCool Pads",
        "Safety Feature": "Thermal Overload Protection",
        "Air Deflection": "8-Way Grill",
        "Speed Levels": "3 Speed (High, Medium, Low)",
        "Water Inlet": "Manual + Float Valve",
        "Water Level Indicator": "Inbuilt",
        "Portability": "5 Heavy Duty Industrial Castors",
        "Dimensions": "80 x 60 x 143 cm",
        "Warranty": "Two Years Warranty"
      }
    },
    'k-pro-130-1l': {
      product_id: 3,
      name: "Kazuma K Pro 130 - 1L",
      model_name: "K-PRO-130-1L",
      slug: "k-pro-130-1l",
      short_description: "High-performance cooling",
      description: "The Kazuma K Pro 130 - 1L combines powerful cooling with luxury features. Designed for premium spaces that demand both performance and elegance, with advanced motorized vertical louvers for optimal air distribution.",
      tank_capacity: 130,
      air_delivery: 9000,
      price: 19490,
      original_price: null,
      discount_percentage: 0,
      images: [
        "/products/K PRO 130 1L/img2054.jpg",
        "/products/K PRO 130 1L/img2057.jpg", 
        "/products/K PRO 130 1L/img2060.jpg",
        "/products/K PRO 130 1L/img2063.jpg"
      ],
      category: "K Pro 130",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "1 ZenCool Pad",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "Two Years Warranty",
      in_stock: true,
      color_variants: [
        {
          name: "Hero Color",
          price: 18990,
          original_price: 19990,
          images: [
            "/products/K PRO 130 1L/img2054.jpg",
            "/products/K PRO 130 1L/img2057.jpg", 
            "/products/K PRO 130 1L/img2060.jpg",
            "/products/K PRO 130 1L/img2063.jpg"
          ]
        },
        {
          name: "Premium Color", 
          price: 19490,
          original_price: 20990,
          images: [
            "/products/K PRO 130 1L/img2054.jpg",
            "/products/K PRO 130 1L/img2057.jpg", 
            "/products/K PRO 130 1L/img2060.jpg",
            "/products/K PRO 130 1L/img2063.jpg"
          ]
        }
      ],
      features: [
        "130L Large Tank Capacity",
        "9000 CMH Powerful Air Delivery", 
        "375W Energy Efficient Motor",
        "High Endurance Metal Blades",
        "Motorized Vertical Louvers",
        "Auto Water Level Indicator",
        "5 Heavy Duty Industrial Castors",
        "Two Years Warranty"
      ],
      specs: {
        "Tank Capacity": "130 Liters",
        "Air Delivery": "9000 CMH",
        "Power Consumption": "375 Watts",
        "Fan Size": "465 MM (18.5\")",
        "Fan Type": "High Endurance Metal Blades",
        "Cooling Media": "Kazuma ZenCool Pads",
        "Cooling Pads": "1 ZenCool Pad",
        "Safety Feature": "Thermal Overload Protection",
        "Air Deflection": "8-Way Grill",
        "Horizontal Louvers": "Manual",
        "Vertical Louvers": "Auto Swing, Motorised",
        "Speed Levels": "3 Speed (High, Medium, Low)",
        "Water Inlet": "Manual + Float Valve",
        "Water Level Indicator": "Inbuilt",
        "Portability": "5 Heavy Duty Industrial Castors",
        "Dimensions": "80 x 60 x 143 cm",
        "Warranty": "Two Years Warranty"
      }
    },
    'k-pro-130-3l': {
      product_id: 4,
      name: "Kazuma K Pro 130 - 3L",
      model_name: "K-PRO-130-3L",
      slug: "k-pro-130-3l",
      description: "The Kazuma K Pro 130 - 3L represents the pinnacle of cooling performance with 3 ZenCool pads and motorized vertical louvers. Ultimate solution for large spaces requiring maximum cooling capacity and advanced air distribution control.",
      tank_capacity: 130,
      air_delivery: 9000,
      price: 19990,
      original_price: null,
      discount_percentage: 0,
      images: [
        "/products/K PRO 130 3L/img2119.jpg",
        "/products/K PRO 130 3L/img2122.jpg", 
        "/products/K PRO 130 3L/img2125.jpg",
        "/products/K PRO 130 3L/img2128.jpg"
      ],
      category: "K Pro 130",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      horizontal_louvers: "Manual",
      vertical_louver: "Auto Swing, Motorised",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "Two Years Warranty",
      in_stock: true,
      color_variants: [
        {
          name: "Hero Color",
          price: 19990,
          original_price: 20990,
          images: [
            "/products/K PRO 130 3L/img2119.jpg",
            "/products/K PRO 130 3L/img2122.jpg", 
            "/products/K PRO 130 3L/img2125.jpg",
            "/products/K PRO 130 3L/img2128.jpg"
          ]
        },
        {
          name: "Premium Color", 
          price: 20990,
          original_price: 21990,
          images: [
            "/products/K PRO 130 3L/img2119.jpg",
            "/products/K PRO 130 3L/img2122.jpg", 
            "/products/K PRO 130 3L/img2125.jpg",
            "/products/K PRO 130 3L/img2128.jpg"
          ]
        }
      ],
      features: [
        "130L Large Tank Capacity",
        "9000 CMH Powerful Air Delivery", 
        "375W Energy Efficient Motor",
        "High Endurance Metal Blades",
        "3 ZenCool Pads + Motorized Louvers",
        "Auto Water Level Indicator",
        "5 Heavy Duty Industrial Castors",
        "Two Years Warranty"
      ],
      specs: {
        "Tank Capacity": "130 Liters",
        "Air Delivery": "9000 CMH",
        "Power Consumption": "375 Watts",
        "Fan Size": "465 MM (18.5\")",
        "Fan Type": "High Endurance Metal Blades",
        "Cooling Media": "Kazuma ZenCool Pads",
        "Cooling Pads": "3 ZenCool Pads",
        "Safety Feature": "Thermal Overload Protection",
        "Air Deflection": "8-Way Grill",
        "Horizontal Louvers": "Manual",
        "Vertical Louvers": "Auto Swing, Motorised",
        "Speed Levels": "3 Speed (High, Medium, Low)",
        "Water Inlet": "Manual + Float Valve",
        "Water Level Indicator": "Inbuilt",
        "Portability": "5 Heavy Duty Industrial Castors",
        "Dimensions": "80 x 60 x 143 cm",
        "Warranty": "Two Years Warranty"
      }
    },
    'k-pro-150-1g': {
      product_id: 5,
      name: "Kazuma K Pro 150 - 1G",
      model_name: "K-PRO-150-1G",
      slug: "k-pro-150-1g",
      description: "The Kazuma K Pro 150 - 1G delivers enhanced cooling performance with a larger 150L tank capacity. Perfect for extended operation in large spaces requiring maximum air delivery.",
      tank_capacity: 150,
      air_delivery: 9000,
      price: 19990,
      original_price: 20990,
      discount_percentage: 5,
      images: [
        "/products/K PRO 150 1G/img1573.jpg",
        "/products/K PRO 150 1G/img1576.jpg", 
        "/products/K PRO 150 1G/img1582.jpg",
        "/products/K PRO 150 1G/img1588.jpg"
      ],
      category: "K Pro 150",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "1 ZenCool Pad",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true,
      color_variants: [
        {
          name: "Hero Color",
          price: 19990,
          original_price: 20990,
          images: [
            "/products/K PRO 150 1G/img1573.jpg",
            "/products/K PRO 150 1G/img1576.jpg", 
            "/products/K PRO 150 1G/img1582.jpg",
            "/products/K PRO 150 1G/img1588.jpg"
          ]
        },
        {
          name: "Premium Color", 
          price: 20990,
          original_price: 22990,
          images: [
            "/products/K PRO 150 1G/img1573.jpg",
            "/products/K PRO 150 1G/img1576.jpg", 
            "/products/K PRO 150 1G/img1582.jpg",
            "/products/K PRO 150 1G/img1588.jpg"
          ]
        }
      ],
      features: [
        "150L Extra Large Tank Capacity",
        "9000 CMH Powerful Air Delivery", 
        "375W Energy Efficient Motor",
        "High Endurance Metal Blades",
        "1 ZenCool Pad",
        "Auto Water Level Indicator",
        "5 Heavy Duty Industrial Castors",
        "2 Years Warranty"
      ],
      specs: {
        "Tank Capacity": "150 Liters",
        "Air Delivery": "9000 CMH",
        "Power Consumption": "375 Watts",
        "Fan Size": "465 MM (18.5\")",
        "Fan Type": "High Endurance Metal Blades",
        "Cooling Media": "Kazuma ZenCool Pads",
        "Cooling Pads": "1 ZenCool Pad",
        "Safety Feature": "Thermal Overload Protection",
        "Air Deflection": "8-Way Grill",
        "Speed Levels": "3 Speed (High, Medium, Low)",
        "Water Inlet": "Manual + Float Valve",
        "Water Level Indicator": "Inbuilt",
        "Portability": "5 Heavy Duty Industrial Castors",
        "Dimensions": "80 x 60 x 143 cm",
        "Warranty": "2 Years"
      }
    },
    'k-pro-150-3g': {
      product_id: 6,
      name: "Kazuma K Pro 150 - 3G",
      model_name: "K-PRO-150-3G",
      slug: "k-pro-150-3g",
      description: "The Kazuma K Pro 150 - 3G delivers maximum cooling performance with 3 ZenCool pads and larger 150L tank. Ultimate solution for demanding applications.",
      tank_capacity: 150,
      air_delivery: 9000,
      price: 20490,
      original_price: 21490,
      discount_percentage: 5,
      images: [
        "/products/K PRO 150 3G/img2459.jpg",
        "/products/K PRO 150 3G/img2564.jpg", 
        "/products/K PRO 150 3G/img2567.jpg",
        "/products/K PRO 150 3G/img2570.jpg"
      ],
      category: "K Pro 150",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true,
      color_variants: [
        {
          name: "Hero Color",
          price: 20490,
          original_price: 21490,
          images: [
            "/products/K PRO 150 3G/img2459.jpg",
            "/products/K PRO 150 3G/img2564.jpg", 
            "/products/K PRO 150 3G/img2567.jpg",
            "/products/K PRO 150 3G/img2570.jpg"
          ]
        },
        {
          name: "Premium Color", 
          price: 21490,
          original_price: 23490,
          images: [
            "/products/K PRO 150 3G/img2459.jpg",
            "/products/K PRO 150 3G/img2564.jpg", 
            "/products/K PRO 150 3G/img2567.jpg",
            "/products/K PRO 150 3G/img2570.jpg"
          ]
        }
      ],
      features: [
        "150L Extra Large Tank Capacity",
        "9000 CMH Powerful Air Delivery", 
        "375W Energy Efficient Motor",
        "High Endurance Metal Blades",
        "3 ZenCool Pads for Enhanced Cooling",
        "Auto Water Level Indicator",
        "5 Heavy Duty Industrial Castors",
        "2 Years Warranty"
      ],
      specs: {
        "Tank Capacity": "150 Liters",
        "Air Delivery": "9000 CMH",
        "Power Consumption": "375 Watts",
        "Fan Size": "465 MM (18.5\")",
        "Fan Type": "High Endurance Metal Blades",
        "Cooling Media": "Kazuma ZenCool Pads",
        "Cooling Pads": "3 ZenCool Pads",
        "Safety Feature": "Thermal Overload Protection",
        "Air Deflection": "8-Way Grill",
        "Speed Levels": "3 Speed (High, Medium, Low)",
        "Water Inlet": "Manual + Float Valve",
        "Water Level Indicator": "Inbuilt",
        "Portability": "5 Heavy Duty Industrial Castors",
        "Dimensions": "80 x 60 x 143 cm",
        "Warranty": "2 Years"
      }
    },
    'k-pro-150-1l': {
      product_id: 7,
      name: "Kazuma K Pro 150 - 1L",
      model_name: "K-PRO-150-1L",
      slug: "k-pro-150-1l",
      description: "The Kazuma K Pro 150 - 1L offers enhanced cooling capacity with a larger 150L tank. Perfect for extended operation in large commercial spaces where continuous cooling is required.",
      tank_capacity: 150,
      air_delivery: 9000,
      price: 20490,
      original_price: null,
      discount_percentage: 0,
      images: [
        "/products/K PRO 150 1L/img1573.jpg",
        "/products/K PRO 150 1L/img1576.jpg", 
        "/products/K PRO 150 1L/img1582.jpg",
        "/products/K PRO 150 1L/img1588.jpg"
      ],
      category: "K Pro 150",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true,
      features: [
        "150L Extra Large Tank Capacity",
        "9000 CMH Powerful Air Delivery", 
        "375W Energy Efficient Motor",
        "High Endurance Metal Blades",
        "3 ZenCool Pads",
        "Auto Water Level Indicator",
        "5 Heavy Duty Industrial Castors",
        "2 Years Warranty"
      ],
      specs: {
        "Tank Capacity": "150 Liters",
        "Air Delivery": "9000 CMH",
        "Power Consumption": "375 Watts",
        "Fan Size": "465 MM (18.5\")",
        "Fan Type": "High Endurance Metal Blades",
        "Cooling Media": "Kazuma ZenCool Pads",
        "Cooling Pads": "3 ZenCool Pads",
        "Safety Feature": "Thermal Overload Protection",
        "Air Deflection": "8-Way Grill",
        "Speed Levels": "3 Speed (High, Medium, Low)",
        "Water Inlet": "Manual + Float Valve",
        "Water Level Indicator": "Inbuilt",
        "Portability": "5 Heavy Duty Industrial Castors",
        "Dimensions": "80 x 60 x 143 cm",
        "Warranty": "2 Years"
      }
    },
    'k-pro-150-3l': {
      product_id: 8,
      name: "Kazuma K Pro 150 - 3L",
      model_name: "K-PRO-150-3L",
      slug: "k-pro-150-3l",
      description: "The Kazuma K Pro 150 - 3L delivers maximum cooling performance with enhanced 3-pad cooling system and larger 150L tank. Ultimate solution for demanding commercial applications.",
      tank_capacity: 150,
      air_delivery: 9000,
      price: 20990,
      original_price: null,
      discount_percentage: 0,
      images: [
        "/products/K PRO 150 3L/img1573.jpg",
        "/products/K PRO 150 3L/img1576.jpg", 
        "/products/K PRO 150 3L/img1582.jpg",
        "/products/K PRO 150 3L/img1588.jpg"
      ],
      category: "K Pro 150",
      featured: true,
      air_cooler_category: "Home and Luxury Commercial",
      power_consumption: "375 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "465 MM (18.5\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true,
      features: [
        "150L Extra Large Tank Capacity",
        "9000 CMH Powerful Air Delivery", 
        "375W Energy Efficient Motor",
        "High Endurance Metal Blades",
        "Enhanced 3 ZenCool Pads System",
        "Auto Water Level Indicator",
        "5 Heavy Duty Industrial Castors",
        "2 Years Warranty"
      ],
      specs: {
        "Tank Capacity": "150 Liters",
        "Air Delivery": "9000 CMH",
        "Power Consumption": "375 Watts",
        "Fan Size": "465 MM (18.5\")",
        "Fan Type": "High Endurance Metal Blades",
        "Cooling Media": "Kazuma ZenCool Pads",
        "Cooling Pads": "3 ZenCool Pads",
        "Safety Feature": "Thermal Overload Protection",
        "Air Deflection": "8-Way Grill",
        "Speed Levels": "3 Speed (High, Medium, Low)",
        "Water Inlet": "Manual + Float Valve",
        "Water Level Indicator": "Inbuilt",
        "Portability": "5 Heavy Duty Industrial Castors",
        "Dimensions": "80 x 60 x 143 cm",
        "Warranty": "2 Years"
      }
    },
    'k-pro-max-150-1g': {
      product_id: 9,
      name: "Kazuma K Pro Max 150 - 1G",
      model_name: "K-PRO-MAX-150-1G",
      slug: "k-pro-max-150-1g",
      description: "The Kazuma K Pro Max 150 - 1G is the ultimate commercial cooling solution with massive 15000 CMH air delivery and powerful 475W motor. Designed for large industrial spaces requiring maximum cooling performance.",
      tank_capacity: 150,
      air_delivery: 15000,
      price: 26990,
      original_price: 28990,
      discount_percentage: 7,
      images: [
        "/products/K PRO MAX 1G/img2953.jpg",
        "/products/K PRO MAX 1G/img2956.jpg", 
        "/products/K PRO MAX 1G/img2962.jpg",
        "/products/K PRO MAX 1G/img2968.jpg"
      ],
      category: "K Pro Max",
      featured: true,
      air_cooler_category: "Commercial and Industrial",
      power_consumption: "475 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "610 MM (24\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "1 ZenCool Pad",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true,
      color_variants: [
        {
          name: "Hero Color",
          price: 26990,
          original_price: 28990,
          images: [
            "/products/K PRO MAX 1G/img2953.jpg",
            "/products/K PRO MAX 1G/img2956.jpg", 
            "/products/K PRO MAX 1G/img2962.jpg",
            "/products/K PRO MAX 1G/img2968.jpg"
          ]
        },
        {
          name: "Premium Color", 
          price: 28990,
          original_price: 30990,
          images: [
            "/products/K PRO MAX 1G/img2953.jpg",
            "/products/K PRO MAX 1G/img2956.jpg", 
            "/products/K PRO MAX 1G/img2962.jpg",
            "/products/K PRO MAX 1G/img2968.jpg"
          ]
        }
      ],
      features: [
        "150L Large Tank Capacity",
        "15000 CMH Massive Air Delivery", 
        "475W High Power Motor",
        "610 MM (24\") Large Fan",
        "1 ZenCool Pad",
        "Auto Water Level Indicator",
        "5 Heavy Duty Industrial Castors",
        "2 Years Warranty"
      ],
      specs: {
        "Tank Capacity": "150 Liters",
        "Air Delivery": "15000 CMH",
        "Power Consumption": "475 Watts",
        "Fan Size": "610 MM (24\")",
        "Fan Type": "High Endurance Metal Blades",
        "Cooling Media": "Kazuma ZenCool Pads",
        "Cooling Pads": "1 ZenCool Pad",
        "Safety Feature": "Thermal Overload Protection",
        "Air Deflection": "8-Way Grill",
        "Speed Levels": "3 Speed (High, Medium, Low)",
        "Water Inlet": "Manual + Float Valve",
        "Water Level Indicator": "Inbuilt",
        "Portability": "5 Heavy Duty Industrial Castors",
        "Dimensions": "80 x 60 x 143 cm",
        "Warranty": "2 Years"
      }
    },
    'k-pro-max-150-3g': {
      product_id: 10,
      name: "Kazuma K Pro Max 150 - 3G",
      model_name: "K-PRO-MAX-150-3G",
      slug: "k-pro-max-150-3g",
      description: "The Kazuma K Pro Max 150 - 3G is the premium commercial cooling solution with enhanced 3-pad cooling system and massive 15000 CMH air delivery. The ultimate choice for demanding industrial applications.",
      tank_capacity: 150,
      air_delivery: 15000,
      price: 27990,
      original_price: 29990,
      discount_percentage: 7,
      images: [
        "/products/K PRO MAX 3G/img3120.jpg",
        "/products/K PRO MAX 3G/img3123.jpg", 
        "/products/K PRO MAX 3G/img3129.jpg",
        "/products/K PRO MAX 3G/img3135.jpg"
      ],
      category: "K Pro Max",
      featured: true,
      air_cooler_category: "Commercial and Industrial",
      power_consumption: "475 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "610 MM (24\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true,
      color_variants: [
        {
          name: "Hero Color",
          price: 27990,
          original_price: 29990,
          images: [
            "/products/K PRO MAX 3G/img3120.jpg",
            "/products/K PRO MAX 3G/img3123.jpg", 
            "/products/K PRO MAX 3G/img3129.jpg",
            "/products/K PRO MAX 3G/img3135.jpg"
          ]
        },
        {
          name: "Premium Color", 
          price: 29990,
          original_price: 31990,
          images: [
            "/products/K PRO MAX 3G/img3120.jpg",
            "/products/K PRO MAX 3G/img3123.jpg", 
            "/products/K PRO MAX 3G/img3129.jpg",
            "/products/K PRO MAX 3G/img3135.jpg"
          ]
        }
      ],
      features: [
        "150L Large Tank Capacity",
        "15000 CMH Massive Air Delivery", 
        "475W High Power Motor",
        "610 MM (24\") Large Fan",
        "3 ZenCool Pads for Enhanced Cooling",
        "Auto Water Level Indicator",
        "5 Heavy Duty Industrial Castors",
        "2 Years Warranty"
      ],
      specs: {
        "Tank Capacity": "150 Liters",
        "Air Delivery": "15000 CMH",
        "Power Consumption": "475 Watts",
        "Fan Size": "610 MM (24\")",
        "Fan Type": "High Endurance Metal Blades",
        "Cooling Media": "Kazuma ZenCool Pads",
        "Cooling Pads": "3 ZenCool Pads",
        "Safety Feature": "Thermal Overload Protection",
        "Air Deflection": "8-Way Grill",
        "Speed Levels": "3 Speed (High, Medium, Low)",
        "Water Inlet": "Manual + Float Valve",
        "Water Level Indicator": "Inbuilt",
        "Portability": "5 Heavy Duty Industrial Castors",
        "Dimensions": "80 x 60 x 143 cm",
        "Warranty": "2 Years"
      }
    },
    'k-pro-max-150-1l': {
      product_id: 11,
      name: "Kazuma K Pro Max 150 - 1L",
      model_name: "K-PRO-MAX-150-1L",
      slug: "k-pro-max-150-1l",
      description: "The Kazuma K Pro Max 150 - 1L is the ultimate commercial cooling solution with massive 15000 CMH air delivery and powerful 475W motor. Designed for large industrial spaces requiring maximum cooling performance.",
      tank_capacity: 150,
      air_delivery: 15000,
      price: 27990,
      original_price: 29990,
      discount_percentage: 7,
      images: [
        "/products/K PRO MAX 1L/img3287.jpg",
        "/products/K PRO MAX 1L/img3290.jpg", 
        "/products/K PRO MAX 1L/img3296.jpg",
        "/products/K PRO MAX 1L/img3302.jpg"
      ],
      category: "K Pro Max",
      featured: true,
      air_cooler_category: "Commercial and Industrial",
      power_consumption: "475 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "610 MM (24\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true,
      features: [
        "150L Large Tank Capacity",
        "15000 CMH Massive Air Delivery", 
        "475W Heavy Duty Motor",
        "610 MM Large Fan Size",
        "High Endurance Metal Blades",
        "3 ZenCool Pads",
        "5 Heavy Duty Industrial Castors",
        "2 Years Warranty"
      ],
      specs: {
        "Tank Capacity": "150 Liters",
        "Air Delivery": "15000 CMH",
        "Power Consumption": "475 Watts",
        "Fan Size": "610 MM (24\")",
        "Fan Type": "High Endurance Metal Blades",
        "Cooling Media": "Kazuma ZenCool Pads",
        "Cooling Pads": "3 ZenCool Pads",
        "Safety Feature": "Thermal Overload Protection",
        "Air Deflection": "8-Way Grill",
        "Speed Levels": "3 Speed (High, Medium, Low)",
        "Water Inlet": "Manual + Float Valve",
        "Water Level Indicator": "Inbuilt",
        "Portability": "5 Heavy Duty Industrial Castors",
        "Dimensions": "80 x 60 x 143 cm",
        "Warranty": "2 Years"
      }
    },
    'k-pro-max-150-3l': {
      product_id: 10,
      name: "Kazuma K Pro Max 150 - 3L",
      model_name: "K-PRO-MAX-150-3L",
      slug: "k-pro-max-150-3l",
      description: "The Kazuma K Pro Max 150 - 3L is the premium commercial cooling solution with enhanced 3-pad cooling system and massive 15000 CMH air delivery. The ultimate choice for demanding industrial applications.",
      tank_capacity: 150,
      air_delivery: 15000,
      price: 28990,
      original_price: 30990,
      discount_percentage: 7,
      images: [
        "/products/K PRO MAX 3L/img3460.jpg",
        "/products/K PRO MAX 3L/img3463.jpg", 
        "/products/K PRO MAX 3L/img3469.jpg",
        "/products/K PRO MAX 3L/img3475.jpg"
      ],
      category: "K Pro Max",
      featured: true,
      air_cooler_category: "Commercial and Industrial",
      power_consumption: "475 W",
      fan_type: "High Endurance Metal Blades",
      fan_size: "610 MM (24\")",
      no_of_leaf: 4,
      cooling_media: "Kazuma ZenCool Pads",
      power_cord: "3 Pin Power Cord With Earthing",
      safety_feature: "Thermal Overload Protection",
      air_deflection: "8-Way Grill",
      speed_levels: "3 Speed (High, Medium, Low)",
      water_inlet_provision: "Yes (Manual + Float Valve)",
      water_level_indicator: "Inbuilt",
      cooling_pads: "3 ZenCool Pads",
      portability: "5 Heavy Duty Industrial Castors",
      product_dimension: "80 x 60 x 143 cm",
      motor_warranty: "2 Years",
      pump_warranty: "2 Years",
      overall_warranty: "2 Years",
      in_stock: true,
      color_variants: [
        {
          name: "Hero Color",
          price: 28990,
          original_price: 30990,
          images: [
            "/products/K PRO MAX 3L/img3460.jpg",
            "/products/K PRO MAX 3L/img3463.jpg", 
            "/products/K PRO MAX 3L/img3469.jpg",
            "/products/K PRO MAX 3L/img3475.jpg"
          ]
        },
        {
          name: "Premium Color", 
          price: 30990,
          original_price: 32990,
          images: [
            "/products/K PRO MAX 3L/img3460.jpg",
            "/products/K PRO MAX 3L/img3463.jpg", 
            "/products/K PRO MAX 3L/img3469.jpg",
            "/products/K PRO MAX 3L/img3475.jpg"
          ]
        }
      ],
      features: [
        "150L Large Tank Capacity",
        "15000 CMH Massive Air Delivery", 
        "475W Heavy Duty Motor",
        "610 MM Large Fan Size",
        "High Endurance Metal Blades",
        "Enhanced 3 ZenCool Pads System",
        "5 Heavy Duty Industrial Castors",
        "2 Years Warranty"
      ],
      specs: {
        "Tank Capacity": "150 Liters",
        "Air Delivery": "15000 CMH",
        "Power Consumption": "475 Watts",
        "Fan Size": "610 MM (24\")",
        "Fan Type": "High Endurance Metal Blades",
        "Cooling Media": "Kazuma ZenCool Pads",
        "Cooling Pads": "3 ZenCool Pads",
        "Safety Feature": "Thermal Overload Protection",
        "Air Deflection": "8-Way Grill",
        "Speed Levels": "3 Speed (High, Medium, Low)",
        "Water Inlet": "Manual + Float Valve",
        "Water Level Indicator": "Inbuilt",
        "Portability": "5 Heavy Duty Industrial Castors",
        "Dimensions": "80 x 60 x 143 cm",
        "Warranty": "2 Years"
      }
    }
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        
        // Try to fetch from API first
        if (BACKEND_URL && BACKEND_URL !== 'undefined') {
          const response = await axios.get(`${API}/products/${slug}`);
          setProduct(response.data);
        } else {
          // Use dummy data for offline mode
          const productData = dummyProducts[slug];
          if (productData) {
            setProduct(productData);
          } else {
            console.error('Product not found:', slug);
            navigate('/shop');
          }
        }
      } catch (error) {
        console.error('Error fetching product:', error);
        // Fallback to dummy data
        const productData = dummyProducts[slug];
        if (productData) {
          setProduct(productData);
        } else {
          console.error('Product not found:', slug);
          navigate('/shop');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug, navigate]);

  const handleBuyNow = () => {
    navigate('/dealer');
  };

  if (loading) {
    return (
      <main className="pt-24 pb-16">
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-12">
            <div className="bg-slate-100 animate-pulse rounded-lg h-[500px]" />
            <div className="space-y-4">
              <div className="bg-slate-100 animate-pulse h-8 w-1/2 rounded" />
              <div className="bg-slate-100 animate-pulse h-12 w-3/4 rounded" />
              <div className="bg-slate-100 animate-pulse h-24 rounded" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!product) return null;

  return (
    <main className="pt-20 lg:pt-24 pb-16" data-testid="product-detail-page">
      <div className="section-container">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-slate-500 mb-8">
          <Link to="/"
          className="hover:text-[#ED3237]">Home</Link>
          <ChevronRight size={14} />
          <Link to="/shop" className="hover:text-[#ED3237]">Shop</Link>
          <ChevronRight size={14} />
          <span className="text-slate-900">{product.name.replace('Kazuma ', '').replace(' - ', ' ')}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Gallery */}
          <div>
            <div className="bg-slate-50 rounded-lg mb-4">
              <img 
                src={encodeImagePath(product.images[selectedImage])} 
                alt={product.name}
                className="w-full h-[600px] object-cover"
                data-testid="product-main-image"
                onError={(e) => {
                  console.error('Main image failed to load:', product.images[selectedImage]);
                  console.error('Trying fallback...');
                  e.target.src = '/products/Founder.jpg';
                }}
              />
            </div>
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-20 rounded-md overflow-hidden border-2 ${selectedImage === idx ? 'border-[#ED3237]' : 'border-transparent'}`}
                  data-testid={`product-thumbnail-${idx}`}
                >
                  <img 
                    src={encodeImagePath(img)} 
                    alt="" 
                    className="w-full h-full object-contain bg-slate-50"
                    onError={(e) => {
                      console.error('Thumbnail failed to load:', img);
                      e.target.src = '/products/Founder.jpg';
                    }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Buy Box */}
          <div>
            <h1 className="font-display text-4xl font-bold text-slate-900 mb-2 uppercase" data-testid="product-name">
              {product.name.replace('Kazuma ', '').replace(' - ', ' ')}
            </h1>
            <p className="text-xl text-slate-600 mb-4">{product.short_description}</p>
            
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-4xl font-bold text-slate-900" data-testid="product-price">
                ₹{product.color_variants ? product.color_variants[selectedVariant].price.toLocaleString() : product.price.toLocaleString()}
              </span>
              {product.color_variants && product.color_variants[selectedVariant].original_price && (
                <span className="text-xl text-slate-400 line-through">
                  ₹{product.color_variants[selectedVariant].original_price.toLocaleString()}
                </span>
              )}
              {!product.color_variants && product.original_price && (
                <span className="text-xl text-slate-400 line-through">₹{product.original_price.toLocaleString()}</span>
              )}
            </div>

            <p className="text-slate-600 mb-6">{product.description}</p>

            {/* Color Variants */}
            {product.color_variants && product.color_variants.length > 0 && (
              <div className="mb-8">
                <h3 className="font-display text-lg font-bold text-slate-900 mb-4">Color & Price Options</h3>
                <div className="flex gap-4">
                  {product.color_variants.map((variant, idx) => (
                    <div 
                      key={idx}
                      onClick={() => setSelectedVariant(idx)}
                      className={`flex-1 flex items-center justify-between p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                        selectedVariant === idx 
                          ? 'border-[#ED3237] bg-red-50 shadow-md' 
                          : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                          selectedVariant === idx 
                            ? 'border-[#ED3237] bg-[#ED3237]' 
                            : 'border-slate-300 hover:border-slate-400'
                        }`}>
                          {selectedVariant === idx && (
                            <div className="w-2 h-2 rounded-full bg-white" />
                          )}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-900">{variant.name}</span>
                          {variant.name.includes('Premium') && (
                            <div className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded mt-1 inline-block">
                              Virgin Polymer - 8X Strength
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right ml-2">
                        <div className="font-bold text-slate-900">₹{variant.price.toLocaleString()}</div>
                        {variant.original_price && (
                          <div className="text-xs text-slate-400 line-through">₹{variant.original_price.toLocaleString()}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key Specs */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-slate-50 p-4 rounded-lg text-center">
                <Droplets size={24} className="text-[#ED3237] mx-auto mb-2" />
                <div className="font-bold text-slate-900">{product.tank_capacity}L</div>
                <div className="text-xs text-slate-500">Tank</div>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg text-center">
                <Wind size={24} className="text-[#ED3237] mx-auto mb-2" />
                <div className="font-bold text-slate-900">{product.air_delivery}</div>
                <div className="text-xs text-slate-500">CMH</div>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg text-center">
                <Zap size={24} className="text-[#ED3237] mx-auto mb-2" />
                <div className="font-bold text-slate-900">{product.power_consumption}W</div>
                <div className="text-xs text-slate-500">Power</div>
              </div>
            </div>

            {/* Stock Status */}
            <div className="mb-6">
              <span className={`text-sm ${product.in_stock ? 'text-green-600' : 'text-red-600'}`}>
                {product.in_stock ? '✓ In Stock' : 'Out of Stock'}
              </span>
            </div>

            <div className="flex gap-4 mb-8">
              <button 
                onClick={handleBuyNow}
                disabled={!product.in_stock}
                className="btn-primary flex-1"
                data-testid="buy-now-btn"
              >
                Enquire Now
              </button>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap gap-4 text-sm text-slate-600 border-t border-slate-100 pt-6">
              <span className="flex items-center gap-2"><Award size={18} className="text-[#ED3237]" /> {product.warranty}</span>
              <span className="flex items-center gap-2"><Factory size={18} className="text-[#ED3237]" /> 100% In-house Manufacturing</span>
            </div>
          </div>
        </div>

        {/* Features */}
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-6 uppercase">Key Features</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {product.features ? product.features.map((feature, idx) => (
              <div key={idx} className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg">
                <Check size={20} className="text-[#ED3237] flex-shrink-0 mt-0.5" />
                <span className="text-slate-700">{feature}</span>
              </div>
            )) : (
              <div className="col-span-full text-center text-slate-500 py-8">
                Features information not available
              </div>
            )}
          </div>
        </section>

        {/* Specifications */}
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-6 uppercase">Technical Specifications</h2>
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full">
              <tbody className="divide-y divide-slate-100">
                {product.specs ? Object.entries(product.specs).map(([key, value], idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-4 px-6 font-medium text-slate-700 w-1/3">{key}</td>
                    <td className="py-4 px-6 text-slate-600">{value}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="2" className="py-8 text-center text-slate-500">
                      Specifications information not available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Use Cases */}
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-6 uppercase">Ideal For</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { title: 'Home Use', desc: 'Living rooms, bedrooms, and common areas', icon: '🏠' },
              { title: 'Commercial Spaces', desc: 'Offices, shops, restaurants, and showrooms', icon: '🏢' },
              { title: 'Large Gatherings', desc: 'Events, functions, and community spaces', icon: '👥' },
            ].map((use, idx) => (
              <div key={idx} className="p-6 bg-slate-50 rounded-lg">
                <div className="text-3xl mb-3">{use.icon}</div>
                <h3 className="font-display text-lg font-bold text-slate-900 mb-2">{use.title}</h3>
                <p className="text-slate-600 text-sm">{use.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

// Cart Page
const CartPage = () => {
  const { cart, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  return (
    <main className="pt-20 lg:pt-24 pb-16" data-testid="cart-page">
      <div className="section-container">
        <h1 className="font-display text-4xl font-bold text-slate-900 mb-8 uppercase tracking-tight">Your Cart</h1>

        {cart.items.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingCart size={64} className="text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-medium text-slate-700 mb-2">Your cart is empty</h2>
            <p className="text-slate-500 mb-6">Add some cooling power to your cart!</p>
            <Link to="/shop" className="btn-primary inline-flex items-center gap-2">
              Continue Shopping <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map(item => (
                <div key={item.product_id} className="flex gap-4 p-4 bg-white border border-slate-100 rounded-lg" data-testid={`cart-item-${item.product_id}`}>
                  <img src={item.image} alt={item.name} className="w-24 h-24 object-contain bg-slate-50 rounded" />
                  <div className="flex-1">
                    <h3 className="font-display font-bold text-slate-900">{item.name}</h3>
                    <p className="text-sm text-slate-500">{item.color_variant}</p>
                    <p className="text-lg font-semibold text-slate-900 mt-1">₹{item.price.toLocaleString()}</p>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <button onClick={() => removeFromCart(item.product_id)} className="text-slate-400 hover:text-red-500" data-testid={`remove-item-${item.product_id}`}>
                      <Trash2 size={18} />
                    </button>
                    <div className="flex items-center border border-slate-200 rounded">
                      <button onClick={() => updateQuantity(item.product_id, item.quantity - 1)} className="p-2 hover:bg-slate-50">
                        <Minus size={14} />
                      </button>
                      <span className="px-3 text-sm font-medium">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product_id, item.quantity + 1)} className="p-2 hover:bg-slate-50">
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <Link to="/shop" className="inline-flex items-center gap-2 text-[#ED3237] font-medium mt-4">
                <ChevronRight size={18} className="rotate-180" /> Continue Shopping
              </Link>
            </div>

            <div className="bg-slate-50 p-6 rounded-lg h-fit">
              <h2 className="font-display text-xl font-bold text-slate-900 mb-4">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="font-medium">₹{cart.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Shipping</span>
                  <span className="font-medium text-green-600">Free</span>
                </div>
                <div className="border-t border-slate-200 pt-3 flex justify-between">
                  <span className="font-bold text-slate-900">Total</span>
                  <span className="font-bold text-xl" data-testid="cart-total">₹{cart.total.toLocaleString()}</span>
                </div>
              </div>
              <button 
                onClick={() => navigate('/checkout')}
                className="btn-primary w-full mt-6"
                data-testid="proceed-to-checkout"
              >
                Proceed to Checkout
              </button>
              <p className="text-xs text-slate-500 text-center mt-4">
                Free shipping on all orders
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

// Checkout Page
const CheckoutPage = () => {
  const { cart, fetchCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    customer_name: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    payment_method: 'cod'
  });

  useEffect(() => {
    if (user) {
      setForm(f => ({ ...f, customer_name: user.name || '', email: user.email || '' }));
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!hasBackend) {
        toast.error('Checkout is unavailable in frontend-only mode.');
        return;
      }
      const cartId = document.cookie.split('; ').find(row => row.startsWith('cart_id='))?.split('=')[1];
      const response = await axios.post(`${API}/checkout`, { ...form, cart_id: cartId });
      toast.success('Order placed successfully!');
      fetchCart();
      navigate(`/order-confirmation/${response.data.order_id}`);
    } catch (error) {
      toast.error('Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <main className="pt-24 pb-16">
        <div className="section-container text-center">
          <h1 className="font-display text-4xl font-bold text-slate-900 mb-4">Your cart is empty</h1>
          <Link to="/shop" className="btn-primary">Continue Shopping</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-20 lg:pt-24 pb-16" data-testid="checkout-page">
      <div className="section-container">
        <h1 className="font-display text-4xl font-bold text-slate-900 mb-8 uppercase tracking-tight">Checkout</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Contact Info */}
              <div className="bg-white border border-slate-100 rounded-lg p-6">
                <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Contact Information</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <input 
                    type="text" 
                    placeholder="Full Name *" 
                    required
                    value={form.customer_name}
                    onChange={(e) => setForm({...form, customer_name: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-md"
                    data-testid="input-name"
                  />
                  <input 
                    type="email" 
                    placeholder="Email *" 
                    required
                    value={form.email}
                    onChange={(e) => setForm({...form, email: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-md"
                    data-testid="input-email"
                  />
                  <input 
                    type="tel" 
                    placeholder="Phone Number *" 
                    required
                    value={form.phone}
                    onChange={(e) => setForm({...form, phone: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-md md:col-span-2"
                    data-testid="input-phone"
                  />
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-white border border-slate-100 rounded-lg p-6">
                <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Shipping Address</h2>
                <div className="space-y-4">
                  <textarea 
                    placeholder="Full Address *" 
                    required
                    rows={3}
                    value={form.address}
                    onChange={(e) => setForm({...form, address: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-md"
                    data-testid="input-address"
                  />
                  <div className="grid md:grid-cols-3 gap-4">
                    <input 
                      type="text" 
                      placeholder="City *" 
                      required
                      value={form.city}
                      onChange={(e) => setForm({...form, city: e.target.value})}
                      className="w-full px-4 py-3 border border-slate-200 rounded-md"
                      data-testid="input-city"
                    />
                    <input 
                      type="text" 
                      placeholder="State *" 
                      required
                      value={form.state}
                      onChange={(e) => setForm({...form, state: e.target.value})}
                      className="w-full px-4 py-3 border border-slate-200 rounded-md"
                      data-testid="input-state"
                    />
                    <input 
                      type="text" 
                      placeholder="Pincode *" 
                      required
                      value={form.pincode}
                      onChange={(e) => setForm({...form, pincode: e.target.value})}
                      className="w-full px-4 py-3 border border-slate-200 rounded-md"
                      data-testid="input-pincode"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white border border-slate-100 rounded-lg p-6">
                <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Payment Method</h2>
                <div className="space-y-3">
                  {[
                    { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when you receive' },
                    { id: 'upi', label: 'UPI / Net Banking', desc: 'Razorpay (Coming Soon)' },
                    { id: 'card', label: 'Credit / Debit Card', desc: 'Razorpay (Coming Soon)' },
                  ].map(method => (
                    <label 
                      key={method.id} 
                      className={`flex items-center gap-4 p-4 border rounded-md cursor-pointer ${form.payment_method === method.id ? 'border-[#ED3237] bg-red-50' : 'border-slate-200'} ${method.id !== 'cod' ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <input 
                        type="radio" 
                        name="payment" 
                        value={method.id}
                        checked={form.payment_method === method.id}
                        onChange={(e) => method.id === 'cod' && setForm({...form, payment_method: e.target.value})}
                        disabled={method.id !== 'cod'}
                        className="w-4 h-4 text-[#ED3237]"
                        data-testid={`payment-${method.id}`}
                      />
                      <div>
                        <div className="font-medium text-slate-900">{method.label}</div>
                        <div className="text-sm text-slate-500">{method.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-slate-50 p-6 rounded-lg h-fit">
              <h2 className="font-display text-xl font-bold text-slate-900 mb-4">Order Summary</h2>
              <div className="space-y-4 mb-6">
                {cart.items.map(item => (
                  <div key={item.product_id} className="flex gap-3">
                    <img src={item.image} alt={item.name} className="w-16 h-16 object-contain bg-white rounded" />
                    <div className="flex-1">
                      <p className="font-medium text-slate-900 text-sm">{item.name}</p>
                      <p className="text-slate-500 text-xs">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-medium text-sm">₹{(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-3 text-sm border-t border-slate-200 pt-4">
                <div className="flex justify-between">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="font-medium">₹{cart.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Shipping</span>
                  <span className="font-medium text-green-600">Free</span>
                </div>
                <div className="border-t border-slate-200 pt-3 flex justify-between">
                  <span className="font-bold text-slate-900">Total</span>
                  <span className="font-bold text-xl">₹{cart.total.toLocaleString()}</span>
                </div>
              </div>
              <button 
                type="submit"
                disabled={loading}
                className="btn-primary w-full mt-6 disabled:opacity-50"
                data-testid="place-order-btn"
              >
                {loading ? 'Processing...' : 'Place Order'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
};

// Order Confirmation Page
const OrderConfirmationPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        if (!hasBackend) {
          setOrder(null);
          return;
        }
        const response = await axios.get(`${API}/orders/${orderId}`);
        setOrder(response.data);
      } catch (error) {
        console.error('Failed to fetch order:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <main className="pt-24 pb-16">
        <div className="section-container text-center">
          <div className="animate-pulse">Loading...</div>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-20 lg:pt-24 pb-16" data-testid="order-confirmation-page">
      <div className="section-container max-w-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check size={32} className="text-green-600" />
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-900 mb-2">Order Confirmed!</h1>
          <p className="text-slate-600">Thank you for your order. We've sent a confirmation email.</p>
        </div>

        {order && (
          <div className="bg-white border border-slate-100 rounded-lg p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-sm text-slate-500">Order ID</p>
                <p className="font-bold text-slate-900" data-testid="order-id">{order.order_id}</p>
              </div>
              <span className="bg-green-100 text-green-700 text-sm px-3 py-1 rounded-full">
                {order.order_status}
              </span>
            </div>

            <div className="border-t border-slate-100 pt-6 space-y-4">
              {order.items.map(item => (
                <div key={item.product_id} className="flex gap-4">
                  <img src={item.image} alt={item.name} className="w-16 h-16 object-contain bg-slate-50 rounded" />
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{item.name}</p>
                    <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-medium">₹{(item.price * item.quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-6 mt-6">
              <div className="flex justify-between mb-2">
                <span className="text-slate-600">Total</span>
                <span className="font-bold text-xl">₹{order.total.toLocaleString()}</span>
              </div>
              <p className="text-sm text-slate-500">Payment: {order.payment_method.toUpperCase()}</p>
            </div>

            <div className="border-t border-slate-100 pt-6 mt-6">
              <h3 className="font-medium text-slate-900 mb-2">Shipping Address</h3>
              <p className="text-slate-600 text-sm">
                {order.customer_name}<br />
                {order.address}<br />
                {order.city}, {order.state} - {order.pincode}<br />
                Phone: {order.phone}
              </p>
            </div>
          </div>
        )}

        <div className="text-center mt-8">
          <Link to="/shop" className="btn-primary inline-flex items-center gap-2">
            Continue Shopping <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </main>
  );
};

// About Page
const AboutPage = () => (
  <main className="pt-20 lg:pt-24 pb-16" data-testid="about-page">
    {/* Hero */}
    <section className="bg-slate-900 text-white py-16 lg:py-24">
      <div className="section-container">
        <h1 className="font-display text-4xl lg:text-6xl font-bold mb-6 uppercase tracking-tight">Our Story</h1>
        <p className="text-xl text-white/80 max-w-2xl">
          Kazuma is an honest attempt to change how the cooling category works. Built on decades of manufacturing excellence.
        </p>
      </div>
    </section>

    {/* Founders Message */}
    <section className="py-16 lg:py-24 bg-white">
      <div className="section-container">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-[#ED3237] font-medium mb-4 block">From the Founders</span>
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-slate-900 mb-6">
              A Better Approach to Cooling
            </h2>
            <div className="space-y-4 text-slate-600 leading-relaxed">
              <p>
                We enter the air cooler category with clarity and purpose. Not because the market needed another brand, but because it needed a better approach.
              </p>
              <p>
                At Vikas Spool, we have a legacy of building trusted, durable, and honest products for decades. With Kazuma, we bring that same integrity to cooling.
              </p>
              <p>
                The name Kazuma, inspired by harmony and balance, reflects our approach. This brand is built on listening, shared growth, and creating experiences that feel balanced, reliable, and reassuring – summer after summer.
              </p>
              <p>
                We believe cooling in India is not a luxury. It is a daily need that demands strength, consistency, and respect for customer trust. That's exactly what Kazuma delivers.
              </p>
            </div>
          </div>
          <div className="bg-slate-100 rounded-lg overflow-hidden"  style={{"height": "80%", "background-color":"transparent"}}>
            <img 
              src="/products/Founder.jpg"
              alt="Founder"
              className="w-full h-full object-cover"
              style={{"objectFit": "contain"}}
            />
          </div>
        </div>
      </div>
    </section>

    {/* Manufacturing Legacy */}
    <section className="py-16 lg:py-24 bg-slate-50">
      <div className="section-container">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-slate-900 mb-4 uppercase tracking-tight">
            Manufacturing Legacy
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Vikas Spool Private Limited – 40+ years of precision engineering and quality manufacturing
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { value: '40+', label: 'Years of Excellence' },
            { value: '10+', label: 'Acres Campus' },
            { value: '52', label: 'Moulding Machines' },
            { value: '300+', label: 'Team Members' },
          ].map((stat, idx) => (
            <div key={idx} className="bg-white p-8 rounded-lg text-center">
              <div className="font-display text-4xl font-bold text-[#ED3237] mb-2">{stat.value}</div>
              <div className="text-slate-600">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="bg-slate-900 text-white p-8 lg:p-12 rounded-lg">
          <h3 className="font-display text-2xl font-bold mb-6">Sustainability Commitment</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <Leaf size={32} className="text-green-400 mb-3" />
              <h4 className="font-medium mb-2">Zero Liquid Discharge</h4>
              <p className="text-white/70 text-sm">Complete water recycling in our manufacturing process</p>
            </div>
            <div>
              <Zap size={32} className="text-yellow-400 mb-3" />
              <h4 className="font-medium mb-2">1100 kW Rooftop Solar</h4>
              <p className="text-white/70 text-sm">Clean energy powering our operations</p>
            </div>
            <div>
              <Factory size={32} className="text-blue-400 mb-3" />
              <h4 className="font-medium mb-2">In-house Plastic Recycling</h4>
              <p className="text-white/70 text-sm">Responsible waste management and recycling</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* Brand Philosophy */}
    <section className="py-16 lg:py-24 bg-white">
      <div className="section-container max-w-3xl">
        <h2 className="font-display text-3xl lg:text-4xl font-bold text-slate-900 mb-8 text-center uppercase tracking-tight">
          Our Philosophy
        </h2>
        <div className="space-y-6 text-lg text-slate-600 leading-relaxed">
          <p>
            Kazuma aims to change how cooling is experienced – through intent, responsibly chosen materials, disciplined manufacturing, strong air delivery, and consistent quality – all shaped by long-term thinking.
          </p>
          <p>
            We believe innovation must be felt. Quality must be delivered. And service must extend beyond the sale.
          </p>
          <p>
            Strong brands are built with their partners, not on them. That's why every Kazuma product carries our commitment to excellence and our promise of reliability.
          </p>
        </div>
      </div>
    </section>
  </main>
);

// Support Page
const SupportPage = () => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', subject: '', message: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = new URLSearchParams({
        name: form.name,
        email: form.email,
        phone: form.phone,
        subject: form.subject,
        message: form.message,
      });
      await fetch(SUPPORT_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: payload.toString(),
      });
      toast.success('Enquiry submitted successfully! We will contact you soon.');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (error) {
      toast.error('Failed to submit enquiry');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="pt-20 lg:pt-24 pb-16" data-testid="support-page">
      <div className="section-container">
        <div className="text-center mb-12">
          <h1 className="font-display text-4xl lg:text-5xl font-bold text-slate-900 mb-4 uppercase tracking-tight">
            Support & Contact
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Have questions? We're here to help you with product queries, service requests, or general information.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contact Info */}
          <div className="space-y-6">
            <div className="bg-slate-50 p-6 rounded-lg">
              <Phone size={24} className="text-[#ED3237] mb-3" />
              <h3 className="font-display font-bold text-slate-900 mb-2">Phone</h3>
              <a href="tel:+919800001412" className="text-[#ED3237] font-medium">+91 9800001412</a>
              <p className="text-slate-500 text-sm mt-1">Mon-Sat, 9 AM - 6 PM</p>
            </div>
            <div className="bg-slate-50 p-6 rounded-lg">
              <Mail size={24} className="text-[#ED3237] mb-3" />
              <h3 className="font-display font-bold text-slate-900 mb-2">Email</h3>
              <a href="mailto:connect@kazuma.in" className="text-[#ED3237] font-medium">connect@kazuma.in</a>
              <p className="text-slate-500 text-sm mt-1">We respond within 24 hours</p>
            </div>
            <div className="bg-slate-50 p-6 rounded-lg">
              <MapPin size={24} className="text-[#ED3237] mb-3" />
              <h3 className="font-display font-bold text-slate-900 mb-2">Location</h3>
              <p className="text-slate-600">Vikas Spool Pvt Ltd<br />Patauda, Jhajjar<br />Haryana, India</p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-lg p-8">
            <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">Send us a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <input 
                  type="text" 
                  placeholder="Your Name *" 
                  required
                  value={form.name}
                  onChange={(e) => setForm({...form, name: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-md"
                  data-testid="contact-name"
                />
                <input 
                  type="email" 
                  placeholder="Email Address *" 
                  required
                  value={form.email}
                  onChange={(e) => setForm({...form, email: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-md"
                  data-testid="contact-email"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <input 
                  type="tel" 
                  placeholder="Phone Number *" 
                  required
                  value={form.phone}
                  onChange={(e) => setForm({...form, phone: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-md"
                  data-testid="contact-phone"
                />
                <input 
                  type="text" 
                  placeholder="Subject *" 
                  required
                  value={form.subject}
                  onChange={(e) => setForm({...form, subject: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-md"
                  data-testid="contact-subject"
                />
              </div>
              <textarea 
                placeholder="Your Message *" 
                required
                rows={5}
                value={form.message}
                onChange={(e) => setForm({...form, message: e.target.value})}
                className="w-full px-4 py-3 border border-slate-200 rounded-md"
                data-testid="contact-message"
              />
              <button 
                type="submit" 
                disabled={loading}
                className="btn-primary disabled:opacity-50"
                data-testid="contact-submit"
              >
                {loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>

        {/* Service Assurance */}
        <div className="mt-16 bg-slate-900 text-white p-8 lg:p-12 rounded-lg">
          <h2 className="font-display text-2xl font-bold mb-6 text-center">Service Assurance</h2>
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <Award size={32} className="mx-auto mb-3 text-[#ED3237]" />
              <h3 className="font-medium mb-2">2 Year Warranty</h3>
              <p className="text-white/70 text-sm">Warranty on motor and pump</p>
            </div>
            <div>
              <Shield size={32} className="mx-auto mb-3 text-[#ED3237]" />
              <h3 className="font-medium mb-2">Genuine Parts</h3>
              <p className="text-white/70 text-sm">Only authentic replacement parts used</p>
            </div>
            <div>
              <Phone size={32} className="mx-auto mb-3 text-[#ED3237]" />
              <h3 className="font-medium mb-2">Dedicated Support</h3>
              <p className="text-white/70 text-sm">Quick response to all service requests</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

// Dealer Enquiry Page
const DealerPage = () => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    business_name: '', contact_person: '', email: '', phone: '',
    city: '', state: '', business_type: '', message: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = new URLSearchParams({
        business_name: form.business_name,
        contact_person: form.contact_person,
        email: form.email,
        phone: form.phone,
        city: form.city,
        state: form.state,
        business_type: form.business_type,
        message: form.message,
      });

      await fetch(DEALER_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: payload.toString(),
      });

      toast.success('Dealer enquiry submitted successfully! Our team will contact you soon.');
      setForm({ business_name: '', contact_person: '', email: '', phone: '', city: '', state: '', business_type: '', message: '' });
    } catch (error) {
      toast.error('Failed to submit enquiry');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="pt-20 lg:pt-24 pb-16" data-testid="dealer-page">
      <div className="section-container">
        <div className="text-center mb-12">
          <span className="inline-block bg-red-50 text-[#ED3237] text-sm font-medium px-4 py-1 rounded-full mb-4">
            Partner With Us
          </span>
          <h1 className="font-display text-4xl lg:text-5xl font-bold text-slate-900 mb-4 uppercase tracking-tight">
            Become a Dealer
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Join the Kazuma network. Partner with a brand built on 40+ years of manufacturing excellence.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Benefits */}
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-slate-900">Why Partner With Kazuma?</h2>
            <div className="space-y-4">
              {[
                { title: 'Premium Brand Positioning', desc: 'Associate with a premium manufacturer-led brand, not a marketplace' },
                { title: 'Strong Margins', desc: 'Attractive dealer margins and bulk purchase benefits' },
                { title: 'Marketing Support', desc: 'POS materials, digital assets, and promotional support' },
                { title: 'Training & Support', desc: 'Product training and dedicated account management' },
                { title: 'Quality Assurance', desc: '100% in-house manufacturing ensures consistent quality' },
                { title: 'Warranty Support', desc: '2-year warranty with hassle-free claim process' },
              ].map((benefit, idx) => (
                <div key={idx} className="flex gap-4 p-4 bg-slate-50 rounded-lg">
                  <Check size={24} className="text-[#ED3237] flex-shrink-0" />
                  <div>
                    <h3 className="font-medium text-slate-900">{benefit.title}</h3>
                    <p className="text-slate-600 text-sm">{benefit.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="bg-white border border-slate-100 rounded-lg p-8">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-6">Submit Your Enquiry</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input 
                type="text" 
                placeholder="Business Name *" 
                required
                value={form.business_name}
                onChange={(e) => setForm({...form, business_name: e.target.value})}
                className="w-full px-4 py-3 border border-slate-200 rounded-md"
                data-testid="dealer-business-name"
              />
              <input 
                type="text" 
                placeholder="Contact Person *" 
                required
                value={form.contact_person}
                onChange={(e) => setForm({...form, contact_person: e.target.value})}
                className="w-full px-4 py-3 border border-slate-200 rounded-md"
                data-testid="dealer-contact-person"
              />
              <div className="grid md:grid-cols-2 gap-4">
                <input 
                  type="email" 
                  placeholder="Email *" 
                  required
                  value={form.email}
                  onChange={(e) => setForm({...form, email: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-md"
                  data-testid="dealer-email"
                />
                <input 
                  type="tel" 
                  placeholder="Phone *" 
                  required
                  value={form.phone}
                  onChange={(e) => setForm({...form, phone: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-md"
                  data-testid="dealer-phone"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <input 
                  type="text" 
                  placeholder="City *" 
                  required
                  value={form.city}
                  onChange={(e) => setForm({...form, city: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-md"
                  data-testid="dealer-city"
                />
                <input 
                  type="text" 
                  placeholder="State *" 
                  required
                  value={form.state}
                  onChange={(e) => setForm({...form, state: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-md"
                  data-testid="dealer-state"
                />
              </div>
              <select 
                required
                value={form.business_type}
                onChange={(e) => setForm({...form, business_type: e.target.value})}
                className="w-full px-4 py-3 border border-slate-200 rounded-md text-slate-600"
                data-testid="dealer-business-type"
              >
                <option value="">Select Business Type *</option>
                <option value="retailer">Retailer</option>
                <option value="distributor">Distributor</option>
                <option value="institutional">Institutional Buyer</option>
                <option value="other">Other</option>
              </select>
              <textarea 
                placeholder="Tell us about your business and expected volumes" 
                rows={4}
                value={form.message}
                onChange={(e) => setForm({...form, message: e.target.value})}
                className="w-full px-4 py-3 border border-slate-200 rounded-md"
                data-testid="dealer-message"
              />
              <button 
                type="submit" 
                disabled={loading}
                className="btn-primary w-full disabled:opacity-50"
                data-testid="dealer-submit"
              >
                {loading ? 'Submitting...' : 'Submit Enquiry'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
};

// Account Page
const AccountPage = () => {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    
    const fetchOrders = async () => {
      try {
        if (!hasBackend) {
          setOrders([]);
          return;
        }
        const response = await axios.get(`${API}/orders`);
        setOrders(response.data);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user, navigate]);

  if (!user) return null;

  return (
    <main className="pt-20 lg:pt-24 pb-16" data-testid="account-page">
      <div className="section-container">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="font-display text-4xl font-bold text-slate-900 uppercase tracking-tight">My Account</h1>
            <p className="text-slate-600 mt-2">Welcome back, {user.name}</p>
          </div>
          <button onClick={logout} className="btn-secondary" data-testid="account-logout">
            Logout
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile */}
          <div className="bg-white border border-slate-100 rounded-lg p-6">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Profile</h2>
            <div className="flex items-center gap-4 mb-4">
              {user.picture ? (
                <img src={user.picture} alt={user.name} className="w-16 h-16 rounded-full" />
              ) : (
                <div className="w-16 h-16 bg-[#ED3237] rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {user.name?.charAt(0)}
                </div>
              )}
              <div>
                <p className="font-medium text-slate-900">{user.name}</p>
                <p className="text-slate-500 text-sm">{user.email}</p>
              </div>
            </div>
          </div>

          {/* Orders */}
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-lg p-6">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-4">My Orders</h2>
            {loading ? (
              <div className="animate-pulse space-y-4">
                {[1,2].map(i => <div key={i} className="h-20 bg-slate-100 rounded" />)}
              </div>
            ) : orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map(order => (
                  <Link 
                    key={order.order_id} 
                    to={`/order-confirmation/${order.order_id}`}
                    className="block p-4 border border-slate-100 rounded-lg hover:bg-slate-50"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-slate-900">{order.order_id}</p>
                        <p className="text-sm text-slate-500">{order.items.length} item(s) • ₹{order.total.toLocaleString()}</p>
                      </div>
                      <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                        {order.order_status}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <ShoppingCart size={48} className="text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">No orders yet</p>
                <Link to="/shop" className="text-[#ED3237] font-medium">Start Shopping</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

// Auth Callback Component
const AuthCallback = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processAuth = async () => {
      const hash = location.hash;
      const sessionId = new URLSearchParams(hash.replace('#', '?')).get('session_id');
      
      if (!sessionId) {
        navigate('/');
        return;
      }

      try {
        if (!hasBackend) {
          toast.info('Authentication is unavailable in frontend-only mode.');
          navigate('/');
          return;
        }
        const response = await axios.post(`${API}/auth/session`, { session_id: sessionId });
        navigate('/', { state: { user: response.data } });
        toast.success(`Welcome, ${response.data.name}!`);
      } catch (error) {
        console.error('Auth error:', error);
        toast.error('Authentication failed');
        navigate('/');
      }
    };

    processAuth();
  }, [location, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin w-8 h-8 border-4 border-[#ED3237] border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-slate-600">Signing you in...</p>
      </div>
    </div>
  );
};

// 404 Not Found Page
const NotFoundPage = () => (
  <main className="pt-20 lg:pt-24 pb-16 min-h-screen flex items-center">
    <div className="section-container text-center">
      <h1 className="font-display text-6xl lg:text-8xl font-bold text-slate-900 mb-4">404</h1>
      <h2 className="font-display text-2xl lg:text-3xl font-bold text-slate-900 mb-4">Page Not Found</h2>
      <p className="text-slate-600 mb-8 max-w-lg mx-auto">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="btn-primary inline-flex items-center gap-2">
        Back to Home <ArrowRight size={18} />
      </Link>
    </div>
  </main>
);

// App Router
const AppRouter = () => {
  const location = useLocation();
  
  // Handle auth callback
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/dealer" element={<DealerPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
};

// Main App Component
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <Header />
          <div className="flex-1">
            <AppRouter />
          </div>
        </div>
        <Toaster position="top-right" richColors />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
