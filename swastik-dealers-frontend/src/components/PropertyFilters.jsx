import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setFilters, clearFilters, selectPropertiesFilters } from '../store/slices/propertiesSlice';
import './PropertyFilters.css';

/**
 * Property Filters Component
 * 
 * Comprehensive filter component for properties including:
 * - BHK (1BHK to 5BHK)
 * - Property Type (House, Flat, Apartment)
 * - Rental/Sale toggle
 * - Rental Type (Boys PG, Girls PG, Family, etc.)
 * - Price/Rent range
 */
function PropertyFilters() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectPropertiesFilters);

  const handleFilterChange = (filterType, value) => {
    dispatch(setFilters({ [filterType]: value }));
  };

  const handleClearFilters = () => {
    dispatch(clearFilters());
  };

  return (
    <div className="property-filters">
      <div className="filters-header">
        <h3>Filter Properties</h3>
        <button onClick={handleClearFilters} className="clear-filters-btn">
          Clear All
        </button>
      </div>

      <div className="filters-grid">
        {/* BHK Filter */}
        <div className="filter-group">
          <label>BHK Type</label>
          <select
            value={filters.bhk}
            onChange={(e) => handleFilterChange('bhk', e.target.value)}
          >
            <option value="">All BHK</option>
            <option value="1BHK">1 BHK</option>
            <option value="2BHK">2 BHK</option>
            <option value="3BHK">3 BHK</option>
            <option value="4BHK">4 BHK</option>
            <option value="5BHK">5 BHK</option>
          </select>
        </div>

        {/* Property Type Filter */}
        <div className="filter-group">
          <label>Property Type</label>
          <select
            value={filters.property_type}
            onChange={(e) => handleFilterChange('property_type', e.target.value)}
          >
            <option value="">All Types</option>
            <option value="house">House</option>
            <option value="flat">Flat</option>
            <option value="apartment">Apartment</option>
          </select>
        </div>

        {/* Sale/Rental Toggle */}
        <div className="filter-group">
          <label>Property For</label>
          <select
            value={filters.is_rental === null ? '' : filters.is_rental ? 'rental' : 'sale'}
            onChange={(e) => {
              const value = e.target.value;
              if (value === '') {
                handleFilterChange('is_rental', null);
              } else {
                handleFilterChange('is_rental', value === 'rental');
              }
            }}
          >
            <option value="">All (Sale & Rental)</option>
            <option value="sale">For Sale</option>
            <option value="rental">For Rent</option>
          </select>
        </div>

        {/* Rental Type Filter (only show if rental is selected) */}
        {filters.is_rental === true && (
          <div className="filter-group">
            <label>Rental Type</label>
            <select
              value={filters.rental_type}
              onChange={(e) => handleFilterChange('rental_type', e.target.value)}
            >
              <option value="">All Rental Types</option>
              <option value="boys_pg">Boys PG</option>
              <option value="girls_pg">Girls PG</option>
              <option value="family">Family</option>
              <option value="bachelor">Bachelor</option>
              <option value="unisex">Unisex</option>
            </select>
          </div>
        )}

        {/* Price Tier / Affordability */}
        <div className="filter-group">
          <label>Affordability</label>
          <select
            value={filters.price_tier}
            onChange={(e) => handleFilterChange('price_tier', e.target.value)}
          >
            <option value="">All</option>
            <option value="budget">Budget (affordable)</option>
            <option value="mid">Middle class</option>
            <option value="premium">Premium</option>
          </select>
        </div>

        {/* Price Range (for sale properties) */}
        {filters.is_rental !== true && (
          <>
            <div className="filter-group">
              <label>Min Price (₹)</label>
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice || ''}
                onChange={(e) => handleFilterChange('minPrice', e.target.value ? parseFloat(e.target.value) : null)}
              />
            </div>
            <div className="filter-group">
              <label>Max Price (₹)</label>
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice || ''}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value ? parseFloat(e.target.value) : null)}
              />
            </div>
          </>
        )}

        {/* Rent Range (for rental properties) */}
        {filters.is_rental === true && (
          <>
            <div className="filter-group">
              <label>Min Rent (₹/month)</label>
              <input
                type="number"
                placeholder="Min"
                value={filters.minRent || ''}
                onChange={(e) => handleFilterChange('minRent', e.target.value ? parseFloat(e.target.value) : null)}
              />
            </div>
            <div className="filter-group">
              <label>Max Rent (₹/month)</label>
              <input
                type="number"
                placeholder="Max"
                value={filters.maxRent || ''}
                onChange={(e) => handleFilterChange('maxRent', e.target.value ? parseFloat(e.target.value) : null)}
              />
            </div>
          </>
        )}

        {/* Search */}
        <div className="filter-group filter-group-full">
          <label>Search</label>
          <input
            type="text"
            placeholder="Search by name, area, description..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

export default PropertyFilters;
