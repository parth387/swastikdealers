# State Management Documentation

This folder contains all Redux state management for the Swastik Dealers application.

## Folder Structure

```
store/
├── index.js              # Main store configuration
├── hooks.js              # Custom Redux hooks
├── services/
│   └── api.js            # API service layer
├── slices/
│   ├── propertiesSlice.js   # Properties state management
│   ├── storiesSlice.js      # Stories/Neighborhood state
│   └── uiSlice.js           # UI state (modals, theme, etc.)
└── README.md             # This file
```

## Usage

### 1. Using Redux in Components

```javascript
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchProperties, setFilters } from '../store/slices/propertiesSlice';
import { selectProperties, selectPropertiesLoading } from '../store/slices/propertiesSlice';

function MyComponent() {
  const dispatch = useAppDispatch();
  const properties = useAppSelector(selectProperties);
  const loading = useAppSelector(selectPropertiesLoading);

  useEffect(() => {
    dispatch(fetchProperties({ bhk: '2BHK' }));
  }, [dispatch]);

  return (
    // Your component JSX
  );
}
```

### 2. Available Slices

#### Properties Slice
- **Actions**: `fetchProperties`, `fetchPropertyById`, `setFilters`, `clearFilters`, `addAdmire`, etc.
- **Selectors**: `selectProperties`, `selectFilteredProperties`, `selectPropertiesLoading`, etc.
- **State**: Properties list, selected property, filters, loading states, errors

#### Stories Slice
- **Actions**: `fetchStories`, `setSearch`, `setSelectedLifestyle`, `clearFilters`, etc.
- **Selectors**: `selectStories`, `selectFilteredStories`, `selectSuggestedStories`, etc.
- **State**: Stories list, search query, lifestyle filter, loading states

#### UI Slice
- **Actions**: `toggleSidebar`, `openModal`, `closeModal`, `addNotification`, `setTheme`, etc.
- **Selectors**: `selectSidebarOpen`, `selectModals`, `selectNotifications`, `selectTheme`, etc.
- **State**: Sidebar, modals, notifications, theme, image carousel, pricing options

### 3. API Service Layer

All API calls should go through the service layer in `services/api.js`:

```javascript
import { propertiesAPI } from '../store/services/api';

// In your component or thunk
const { data, error } = await propertiesAPI.fetchProperties({ bhk: '2BHK' });
```

### 4. Async Actions (Thunks)

Async actions are created using `createAsyncThunk`:

```javascript
// In slice file
export const fetchProperties = createAsyncThunk(
  'properties/fetchProperties',
  async (filters, { rejectWithValue }) => {
    const { data, error } = await propertiesAPI.fetchProperties(filters);
    if (error) return rejectWithValue(error);
    return data;
  }
);

// In component
dispatch(fetchProperties({ bhk: '2BHK' }));
```

### 5. Selectors

Selectors are used to access state:

```javascript
// Simple selector
const properties = useAppSelector(selectProperties);

// Computed selector (with filtering)
const filteredProperties = useAppSelector(selectFilteredProperties);

// Multiple selectors
const { items, loading, error } = useAppSelector((state) => ({
  items: state.properties.items,
  loading: state.properties.loading,
  error: state.properties.error,
}));
```

## Best Practices

1. **Always use selectors** - Don't access state directly
2. **Use async thunks** - For all API calls
3. **Keep slices focused** - One slice per feature/domain
4. **Use computed selectors** - For derived state (filtering, sorting, etc.)
5. **Handle errors** - Always check error state in components
6. **Loading states** - Show loading indicators using loading selectors

## Migration Guide

To migrate existing components:

1. Replace `useState` with Redux state
2. Replace `useEffect` API calls with `dispatch(fetchX())`
3. Use selectors instead of local state
4. Move filters to Redux state
5. Use Redux actions instead of local handlers

Example migration:

**Before:**
```javascript
const [properties, setProperties] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  fetch('/api/properties').then(res => res.json()).then(data => {
    setProperties(data);
    setLoading(false);
  });
}, []);
```

**After:**
```javascript
const dispatch = useAppDispatch();
const properties = useAppSelector(selectProperties);
const loading = useAppSelector(selectPropertiesLoading);

useEffect(() => {
  dispatch(fetchProperties());
}, [dispatch]);
```
