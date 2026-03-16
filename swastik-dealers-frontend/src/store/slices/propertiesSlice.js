import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { propertiesAPI } from '../services/api';

/**
 * Async Thunks - API calls
 */

// Fetch all properties with filters
export const fetchProperties = createAsyncThunk(
  'properties/fetchProperties',
  async (filters = {}, { rejectWithValue }) => {
    const { data, error } = await propertiesAPI.fetchProperties(filters);
    if (error) {
      return rejectWithValue(error);
    }
    return data;
  }
);

// Fetch single property by ID
export const fetchPropertyById = createAsyncThunk(
  'properties/fetchPropertyById',
  async (id, { rejectWithValue }) => {
    const { data, error } = await propertiesAPI.fetchPropertyById(id);
    if (error) {
      return rejectWithValue(error);
    }
    return data;
  }
);

/**
 * Properties Slice - State Management
 */
const propertiesSlice = createSlice({
  name: 'properties',
  initialState: {
    // List of all properties
    items: [],
    // Currently selected property (for detail page)
    selectedProperty: null,
    // Filters applied
    filters: {
      bhk: '',
      property_type: '',
      areaName: '',
      areaId: null,
      search: '',
      minPrice: null,
      maxPrice: null,
      is_rental: null, // null = all, true = rental only, false = sale only
      rental_type: '', // 'boys_pg', 'girls_pg', 'family', 'bachelor', 'unisex'
      price_tier: '', // 'budget', 'mid', 'premium'
      minRent: null,
      maxRent: null,
    },
    // Loading states
    loading: false,
    loadingProperty: false,
    // Error states
    error: null,
    errorProperty: null,
    // Pagination (if needed)
    pagination: {
      count: 0,
      next: null,
      previous: null,
    },
  },
  reducers: {
    // Set filters
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    // Clear filters
    clearFilters: (state) => {
      state.filters = {
        bhk: '',
        property_type: '',
        areaName: '',
        areaId: null,
        search: '',
        minPrice: null,
        maxPrice: null,
        is_rental: null,
        rental_type: '',
        price_tier: '',
        minRent: null,
        maxRent: null,
      };
    },
    // Set selected property
    setSelectedProperty: (state, action) => {
      state.selectedProperty = action.payload;
    },
    // Clear selected property
    clearSelectedProperty: (state) => {
      state.selectedProperty = null;
    },
    // Update property in list (e.g., after like/rating)
    updateProperty: (state, action) => {
      const { id, updates } = action.payload;
      const index = state.items.findIndex((p) => p.id === id);
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...updates };
      }
      // Also update selected property if it matches
      if (state.selectedProperty?.id === id) {
        state.selectedProperty = { ...state.selectedProperty, ...updates };
      }
    },
    // Add property to admires (like)
    addAdmire: (state, action) => {
      const propertyId = action.payload;
      const property = state.items.find((p) => p.id === propertyId);
      if (property) {
        property.admires = (property.admires || 0) + 1;
      }
      if (state.selectedProperty?.id === propertyId) {
        state.selectedProperty.admires = (state.selectedProperty.admires || 0) + 1;
      }
    },
    // Clear error
    clearError: (state) => {
      state.error = null;
      state.errorProperty = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch properties
    builder
      .addCase(fetchProperties.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProperties.fulfilled, (state, action) => {
        state.loading = false;
        // Handle both array and paginated response
        if (Array.isArray(action.payload)) {
          state.items = action.payload;
        } else if (Array.isArray(action.payload.results)) {
          state.items = action.payload.results;
          state.pagination = {
            count: action.payload.count || 0,
            next: action.payload.next || null,
            previous: action.payload.previous || null,
          };
        } else {
          state.items = [];
        }
      })
      .addCase(fetchProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch properties';
        state.items = [];
      });

    // Fetch property by ID
    builder
      .addCase(fetchPropertyById.pending, (state) => {
        state.loadingProperty = true;
        state.errorProperty = null;
      })
      .addCase(fetchPropertyById.fulfilled, (state, action) => {
        state.loadingProperty = false;
        state.selectedProperty = action.payload;
      })
      .addCase(fetchPropertyById.rejected, (state, action) => {
        state.loadingProperty = false;
        state.errorProperty = action.payload || 'Failed to fetch property';
        state.selectedProperty = null;
      });
  },
});

// Export actions
export const {
  setFilters,
  clearFilters,
  setSelectedProperty,
  clearSelectedProperty,
  updateProperty,
  addAdmire,
  clearError,
} = propertiesSlice.actions;

// Export selectors
export const selectProperties = (state) => state.properties.items;
export const selectSelectedProperty = (state) => state.properties.selectedProperty;
export const selectPropertiesLoading = (state) => state.properties.loading;
export const selectPropertyLoading = (state) => state.properties.loadingProperty;
export const selectPropertiesError = (state) => state.properties.error;
export const selectPropertyError = (state) => state.properties.errorProperty;
export const selectPropertiesFilters = (state) => state.properties.filters;
export const selectPropertiesPagination = (state) => state.properties.pagination;

// Filtered properties selector (computed)
export const selectFilteredProperties = (state) => {
  const { items, filters } = state.properties;
  
  return items.filter((property) => {
    // BHK filter
    if (filters.bhk && property.bhk !== filters.bhk) {
      return false;
    }
    
    // Property type filter
    if (filters.property_type && property.property_type !== filters.property_type) {
      return false;
    }
    
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch =
        (property.title || '').toLowerCase().includes(searchLower) ||
        (property.area || '').toLowerCase().includes(searchLower) ||
        (property.description || '').toLowerCase().includes(searchLower);
      if (!matchesSearch) return false;
    }
    
    // Price filters (for sale properties)
    if (!property.is_rental) {
      if (filters.minPrice && property.price < filters.minPrice) {
        return false;
      }
      if (filters.maxPrice && property.price > filters.maxPrice) {
        return false;
      }
    }
    
    // Rental filters
    if (filters.is_rental !== null) {
      if (filters.is_rental && !property.is_rental) {
        return false;
      }
      if (!filters.is_rental && property.is_rental) {
        return false;
      }
    }
    
    // Rental type filter
    if (filters.rental_type && property.rental_type !== filters.rental_type) {
      return false;
    }

    // Price tier (affordability) filter
    if (filters.price_tier && property.price_tier !== filters.price_tier) {
      return false;
    }
    
    // Rent amount filters (for rental properties)
    if (property.is_rental && property.monthly_rent) {
      if (filters.minRent && property.monthly_rent < filters.minRent) {
        return false;
      }
      if (filters.maxRent && property.monthly_rent > filters.maxRent) {
        return false;
      }
    }
    
    return true;
  });
};

export default propertiesSlice.reducer;
