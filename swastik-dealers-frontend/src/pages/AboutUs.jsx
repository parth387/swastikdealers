import { Link } from 'react-router-dom';
import './aboutUs.css';

function AboutUs() {
  return (
    <div className="about-us-container">
      <div className="about-us-header">
        <h1>About Swastik</h1>
        <p className="subtitle">Your Trusted Partner in Real Estate</p>
      </div>

      <div className="about-us-content">
        {/* Mission Section */}
        <section className="about-section">
          <div className="section-icon">🎯</div>
          <h2>Our Mission</h2>
          <p>
            At Swastik, we are committed to making property buying and renting 
            a seamless and transparent experience. We connect buyers, sellers, and tenants 
            with the best real estate opportunities across India, ensuring every transaction 
            is smooth, secure, and satisfactory.
          </p>
        </section>

        {/* Vision Section */}
        <section className="about-section">
          <div className="section-icon">👁️</div>
          <h2>Our Vision</h2>
          <p>
            To become India's most trusted and customer-centric real estate platform, 
            revolutionizing the way people find, buy, and rent properties. We envision 
            a future where finding your dream home is just a click away.
          </p>
        </section>

        {/* What We Offer */}
        <section className="about-section">
          <div className="section-icon">🏠</div>
          <h2>What We Offer</h2>
          <div className="offerings-grid">
            <div className="offering-card">
              <h3>🏘️ Property Listings</h3>
              <p>Browse through thousands of verified properties including houses, flats, and apartments across multiple cities.</p>
            </div>
            <div className="offering-card">
              <h3>🔍 Smart Search</h3>
              <p>Find properties by location, BHK, price range, and property type with our advanced filtering system.</p>
            </div>
            <div className="offering-card">
              <h3>💰 Flexible Pricing</h3>
              <p>Multiple payment options including full payment, home loans, and credit card EMI plans.</p>
            </div>
            <div className="offering-card">
              <h3>🏠 Rental Solutions</h3>
              <p>PG accommodations, bachelor pads, and family rentals with transparent pricing and rules.</p>
            </div>
            <div className="offering-card">
              <h3>📄 Document Management</h3>
              <p>Secure document upload and verification system for seamless transactions.</p>
            </div>
            <div className="offering-card">
              <h3>⭐ Verified Reviews</h3>
              <p>Read authentic reviews from verified tenants and buyers to make informed decisions.</p>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="about-section">
          <div className="section-icon">✨</div>
          <h2>Why Choose Swastik?</h2>
          <div className="features-list">
            <div className="feature-item">
              <span className="feature-icon">✅</span>
              <div>
                <h4>Verified Properties</h4>
                <p>All properties are verified and checked for authenticity before listing.</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🔒</span>
              <div>
                <h4>Secure Transactions</h4>
                <p>Your documents and personal information are protected with industry-standard security.</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">💬</span>
              <div>
                <h4>24/7 Support</h4>
                <p>Our customer support team is always ready to assist you with any queries.</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📱</span>
              <div>
                <h4>Easy to Use</h4>
                <p>Intuitive interface designed for easy navigation and quick property search.</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🏆</span>
              <div>
                <h4>Trusted Platform</h4>
                <p>Thousands of satisfied customers trust us for their real estate needs.</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">💰</span>
              <div>
                <h4>Best Prices</h4>
                <p>Competitive pricing with multiple payment options to suit your budget.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Our Values */}
        <section className="about-section">
          <div className="section-icon">💎</div>
          <h2>Our Core Values</h2>
          <div className="values-grid">
            <div className="value-card">
              <h3>Transparency</h3>
              <p>We believe in complete transparency in all our dealings. No hidden charges, no surprises.</p>
            </div>
            <div className="value-card">
              <h3>Integrity</h3>
              <p>We conduct our business with the highest standards of integrity and ethics.</p>
            </div>
            <div className="value-card">
              <h3>Customer First</h3>
              <p>Your satisfaction is our priority. We go the extra mile to ensure you have the best experience.</p>
            </div>
            <div className="value-card">
              <h3>Innovation</h3>
              <p>We continuously innovate to make property search and transactions easier and faster.</p>
            </div>
          </div>
        </section>

        {/* Swastik AI Section */}
        <section className="ai-section">
          <div className="section-icon">🤖</div>
          <h2>Chat with Swastik AI</h2>
          <p>
            Get instant answers to your property queries. Our AI assistant can help you find properties, 
            understand pricing, learn about rental rules, and answer any questions about our services.
          </p>
          <div className="ai-features">
            <div className="ai-feature">
              <span className="feature-icon">🔍</span>
              <p>Find properties by location, BHK, type</p>
            </div>
            <div className="ai-feature">
              <span className="feature-icon">💰</span>
              <p>Understand pricing and payment options</p>
            </div>
            <div className="ai-feature">
              <span className="feature-icon">🏠</span>
              <p>Learn about rental rules and regulations</p>
            </div>
            <div className="ai-feature">
              <span className="feature-icon">📄</span>
              <p>Get help with document requirements</p>
            </div>
          </div>
          <Link to="/swastik-ai" className="ai-cta-button">
            💬 Start Chatting with Swastik AI →
          </Link>
        </section>

        {/* Call to Action */}
        <section className="cta-section">
          <h2>Ready to Find Your Dream Property?</h2>
          <p>Start your journey with Swastik today</p>
          <div className="cta-buttons">
            <Link to="/" className="cta-button primary">
              Browse Properties
            </Link>
            <Link to="/contact" className="cta-button secondary">
              Contact Us
            </Link>
         
          </div>
        </section>
      </div>
    </div>
  );
}

export default AboutUs;
