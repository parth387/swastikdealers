import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import './footer.css';

function Footer() {
  const currentYear = new Date().getFullYear();
  const { t } = useLanguage();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>{t('appName')}</h3>
            <p>{t('footerTagline')}</p>
          </div>

          <div className="footer-section">
            <h4>{t('footerQuickLinks')}</h4>
            <ul>
              <li><Link to="/">{t('home')}</Link></li>
              <li><Link to="/">{t('browseProperties')}</Link></li>
              <li><Link to="/about">{t('aboutUs')}</Link></li>
              <li><Link to="/contact">{t('contactUs')}</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>{t('footerPropertyTypes')}</h4>
            <ul>
              <li><Link to="/">{t('houses')}</Link></li>
              <li><Link to="/">{t('flats')}</Link></li>
              <li><Link to="/">{t('apartments')}</Link></li>
              <li><Link to="/">{t('rentals')}</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>{t('contactUs')}</h4>
            <ul className="contact-info">
              <li>
                <span>📧</span>
                <a href="mailto:info@swastikdealers.com">info@swastikdealers.com</a>
              </li>
              <li>
                <span>📞</span>
                <a href="tel:+911234567890">+91 123 456 7890</a>
              </li>
              <li>
                <span>📍</span>
                <span>123 Property Street, Real Estate City, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} {t('appName')}. {t('allRightsReserved')}.</p>
          <div className="footer-links">
            <Link to="/terms">{t('termsAndConditions')}</Link>
            <span>|</span>
            <Link to="/swastik-ai">{t('swastikAI')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
