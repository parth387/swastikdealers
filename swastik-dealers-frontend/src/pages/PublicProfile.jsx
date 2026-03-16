import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authAPI } from '../store/services/api';
import { FaUser, FaEnvelope, FaPhone, FaIdCard } from 'react-icons/fa';
import './profile.css';

function PublicProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchProfile() {
      try {
        const { data, error: err } = await authAPI.getPublicProfile(userId);
        if (cancelled) return;
        if (err) {
          setError(err?.data?.error || err?.detail || 'Failed to load profile');
          setUser(null);
          return;
        }
        setUser(data);
        setError(null);
      } catch (e) {
        if (!cancelled) {
          setError('Failed to load profile');
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    if (userId) fetchProfile();
    return () => { cancelled = true; };
  }, [userId]);

  const getRoleIcon = (role) => {
    switch (role) {
      case 'buyer': return '🏠';
      case 'seller': return '💰';
      case 'agent': return '🤝';
      case 'visitor': return '👀';
      default: return '👤';
    }
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="profile-loading">Loading profile...</div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="profile-container">
        <div className="not-signed-in">
          <h2>{error || 'User not found'}</h2>
          <button type="button" onClick={() => navigate(-1)}>Go back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <button type="button" className="back-button profile-back" onClick={() => navigate(-1)}>
        ← Back
      </button>
      <div className="profile-header">
        <div className="profile-avatar">
          {user.profile_pic_url ? (
            <img src={user.profile_pic_url} alt={user.name || user.username} className="profile-pic-img" />
          ) : (
            <div className="avatar-circle">
              {(user.name || user.username || 'U').charAt(0).toUpperCase()}
            </div>
          )}
          <div className="role-indicator">{getRoleIcon(user.role)}</div>
        </div>
        <h1>{user.name || user.username}</h1>
        <p className="profile-subtitle">{user.username}</p>
        <div className="profile-role-badge">
          {user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'User'}
        </div>
        {user.badges && user.badges.length > 0 && (
          <div className="profile-badges">
            {user.badges.map((b) => (
              <span key={b.id} className="profile-badge" title={b.label}>
                {b.icon} {b.label}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="profile-content">
        <div className="profile-section">
          <div className="section-header">
            <FaIdCard className="section-icon" />
            <h2>Contact Information</h2>
          </div>
          <div className="profile-info">
            <div className="info-item">
              <div className="info-icon"><FaUser /></div>
              <div className="info-content">
                <label>Username</label>
                <span>{user.username || 'N/A'}</span>
              </div>
            </div>
            {user.email && (
              <div className="info-item">
                <div className="info-icon"><FaEnvelope /></div>
                <div className="info-content">
                  <label>Email</label>
                  <span>{user.email}</span>
                </div>
              </div>
            )}
            {user.phone_number && (
              <div className="info-item">
                <div className="info-icon"><FaPhone /></div>
                <div className="info-content">
                  <label>Phone Number</label>
                  <span>{user.phone_number}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PublicProfile;
