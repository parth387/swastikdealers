/**
 * Example: PropertiesList component with Rental Filters
 * 
 * This shows how to use the PropertyFilters component
 */

import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchProperties,
  setFilters,
  clearFilters,
  selectFilteredProperties,
  selectPropertiesLoading,
  selectPropertiesError,
  selectPropertiesFilters,
} from "../store/slices/propertiesSlice";
import PropertyCard from "../component/PropertyCard";
import PropertyFilters from "../components/PropertyFilters";
import "./propertiesList.css";

function PropertiesList() {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  // Get state from Redux
  const properties = useAppSelector(selectFilteredProperties);
  const loading = useAppSelector(selectPropertiesLoading);
  const error = useAppSelector(selectPropertiesError);
  const filters = useAppSelector(selectPropertiesFilters);

  // Get area from location state or URL params
  const searchParams = new URLSearchParams(location.search);
  const areaName = location.state?.areaName || searchParams.get("area") || "";
  const areaId = location.state?.areaId || searchParams.get("area_id") || "";

  // Fetch properties when filters or area changes
  useEffect(() => {
    const fetchParams = {
      ...filters,
      areaName: areaName || filters.areaName,
      areaId: areaId || filters.areaId,
    };
    dispatch(fetchProperties(fetchParams));
  }, [dispatch, areaName, areaId, filters.bhk, filters.property_type, filters.is_rental, filters.rental_type]);

  if (loading) {
    return <div className="loading">Loading properties...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div className="properties-list-container">
      <h1>Properties</h1>
      
      {/* Property Filters Component */}
      <PropertyFilters />

      {/* Properties Grid */}
      <div className="properties-grid">
        {properties.length > 0 ? (
          properties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))
        ) : (
          <div className="no-properties">
            <p>No properties found matching your filters.</p>
            <button onClick={() => dispatch(clearFilters())}>
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default PropertiesList;
