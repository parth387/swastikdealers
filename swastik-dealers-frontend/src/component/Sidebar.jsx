import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { logout, selectIsAuthenticated, selectUser, selectUserRole } from "../store/slices/authSlice";
import { useLanguage } from "../context/LanguageContext";
import {
  FaHome,
  FaInfoCircle,
  FaPhoneAlt,
  FaCommentDots,
  FaFileContract,
  FaSignOutAlt,
  FaUser,
  FaGlobe,
} from "react-icons/fa";
import "./sidebar.css";

function Sidebar() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectUser);
  const userRole = useAppSelector(selectUserRole);
  const { t, lang, setLanguage, languageNames, supportedLanguages } = useLanguage();
  const [showLangPicker, setShowLangPicker] = useState(false);
  const canChat = userRole === 'buyer' || userRole === 'seller' || userRole === 'agent';

  const handleSignOut = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="sidebar">
      <NavLink to="/" className="icon" title="Home">
        <FaHome />
      </NavLink>

      <NavLink to="/about" className="icon" title="About Us">
        <FaInfoCircle />
      </NavLink>

      <NavLink to="/contact" className="icon" title="Contact Us">
        <FaPhoneAlt />
      </NavLink>

      {canChat && (
        <NavLink to="/swastik-ai" className="icon" title="Swastik AI (Chat with buyer/seller/agent)">
          <FaCommentDots />
        </NavLink>
      )}

      <NavLink to="/terms" className="icon" title={t('termsAndConditions')}>
        <FaFileContract />
      </NavLink>

      <div className="spacer"></div>

     
      {isAuthenticated ? (
        <>
          <NavLink to="/profile" className="icon" title={`Profile - ${user?.first_name || user?.username || 'User'}`}>
            <FaUser />
          </NavLink>
          <button onClick={handleSignOut} className="icon logout" title="Logout">
            <FaSignOutAlt />
          </button>
        </>
      ) : (
        <>
          <NavLink to="/login" className="icon" title="Sign In">
            <FaUser />
          </NavLink>
        </>
      )}
    </div>
  );
}

export default Sidebar;
