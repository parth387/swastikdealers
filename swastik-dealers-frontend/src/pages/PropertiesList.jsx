import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../store/services/api";
import PropertyCard from "../component/PropertyCard";
import "./propertiesList.css";

function PropertiesList() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    bhk: "",
    property_type: "",
  });
  
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get area name from location state or URL params
  const searchParams = new URLSearchParams(location.search);
  const areaName = location.state?.areaName || searchParams.get("area") || "";
  const areaId = location.state?.areaId || searchParams.get("area_id") || "";

  useEffect(() => {
    fetchProperties();
  }, [areaName, areaId, filters.bhk, filters.property_type]);

  const fetchProperties = async () => {
    setLoading(true);
    setError(null);
    
    try {
      let url = `${API_BASE_URL}/properties/`;
      const params = new URLSearchParams();
      
      if (areaId) {
        params.append("area_id", areaId);
      } else if (areaName) {
        params.append("area", areaName);
      }
      
      if (filters.bhk) {
        params.append("bhk", filters.bhk);
      }
      
      if (filters.property_type) {
        params.append("property_type", filters.property_type);
      }
      
      if (params.toString()) {
        url += "?" + params.toString();
      }
      
      console.log("Fetching properties from:", url);
      
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!res.ok) {
        const errorText = await res.text();
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText || `HTTP ${res.status}: ${res.statusText}` };
        }
        throw new Error(errorData.error || errorData.detail || "Failed to fetch properties");
      }
      
      const data = await res.json();
      console.log("Properties fetched:", data.length || 0, "items");
      setProperties(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch error:", err);
      // Check if it's a network error
      if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        setError(`Unable to connect to server. Please ensure the backend is running on ${API_BASE_URL.replace(/\/api\/?$/, '')}`);
      } else {
        setError(err.message || "Failed to load properties. Please try again later.");
      }
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: prev[filterType] === value ? "" : value,
    }));
  };

  return (
    <div className="properties-list-container">
      <div className="properties-header">
        <button className="back-button" onClick={() => navigate("/")}>
          ← Back to Home
        </button>
        <div>
          <h2>Explore Homes</h2>
          {areaName && (
            <p className="location-info">
              Showing properties in <strong>{areaName}</strong>
            </p>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="properties-filters">
        <div className="filter-group">
          <label>BHK Type:</label>
          <div className="filter-buttons">
            {["1BHK", "2BHK", "3BHK", "4BHK", "5BHK"].map((bhk) => (
              <button
                key={bhk}
                className={filters.bhk === bhk ? "active" : ""}
                onClick={() => handleFilterChange("bhk", bhk)}
              >
                {bhk}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <label>Property Type:</label>
          <div className="filter-buttons">
            {["flat", "house", "apartment"].map((type) => (
              <button
                key={type}
                className={filters.property_type === type ? "active" : ""}
                onClick={() => handleFilterChange("property_type", type)}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {(filters.bhk || filters.property_type) && (
          <button
            className="clear-filters-btn"
            onClick={() => setFilters({ bhk: "", property_type: "" })}
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Properties Grid */}
      {loading ? (
        <div className="loading-state">
          <p>Loading properties...</p>
        </div>
      ) : error ? (
        <div className="error-state">
          <p>{error}</p>
          <button onClick={fetchProperties}>Retry</button>
        </div>
      ) : properties.length > 0 ? (
        <div className="properties-grid">
          {properties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="no-properties">
          <p>No properties found for the selected criteria.</p>
          <button onClick={() => setFilters({ bhk: "", property_type: "" })}>
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}

export default PropertiesList;
