import "./headers.css";
import swastikLogo from "../assets/swastik.png";

function Header() {
  return (
    <header className="header">
      
    <div className="logo-wrapper">
      <span className="ring ring-outer"></span>
      <span className="ring ring-inner"></span>

      <img
        src={swastikLogo}
        alt="Swastik"
        className="logo"
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24"%3E%3Ctext x="12" y="16" text-anchor="middle" font-size="14"%3E🕉%3C/text%3E%3C/svg%3E';
        }}
        
      />
      
    </div>
      <h1 className="title">Swastik</h1>
      {/* Right side tagline */}
      <div className="tagline">
      </div>

    </header>
  );
}
export default Header;