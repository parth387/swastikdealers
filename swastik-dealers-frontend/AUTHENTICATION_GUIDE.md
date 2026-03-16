# Authentication System - Frontend Guide

## Features Implemented

### 1. Login Page (`/login`)
- Username and password login
- Redirects to home after successful login
- Shows error messages for failed attempts

### 2. Sign Up Page (`/signup`)
- Role selection (Buyer/Seller/Visitor)
- User registration form
- Password confirmation
- Auto-redirects after successful signup

### 3. First Visit Detection
- New users (first time visiting) are redirected to login
- After login/signup, they can access the site
- Uses localStorage to track visits

### 4. Protected Routes
- `/profile` - Requires authentication
- `/swastik-ai` - Requires authentication
- Other routes can be protected by wrapping with `<ProtectedRoute>`

### 5. Sidebar Updates
- Shows "Sign In" when not authenticated
- Shows "Profile" and "Logout" when authenticated
- Logout clears session and redirects to login

## Redux State

The authentication state is managed in `store/slices/authSlice.js`:

```javascript
// Access auth state
const isAuthenticated = useAppSelector(selectIsAuthenticated);
const user = useAppSelector(selectUser);
const userRole = useAppSelector(selectUserRole);

// Dispatch actions
dispatch(login({ username, password }));
dispatch(signUp(userData));
dispatch(logout());
```

## Usage Examples

### Check if user is authenticated:
```javascript
import { useAppSelector } from '../store/hooks';
import { selectIsAuthenticated } from '../store/slices/authSlice';

function MyComponent() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  
  if (!isAuthenticated) {
    return <div>Please login to continue</div>;
  }
  
  return <div>Welcome!</div>;
}
```

### Get user role:
```javascript
import { useAppSelector } from '../store/hooks';
import { selectUserRole } from '../store/slices/authSlice';

function MyComponent() {
  const userRole = useAppSelector(selectUserRole);
  
  if (userRole === 'seller') {
    return <SellerDashboard />;
  } else if (userRole === 'buyer') {
    return <BuyerDashboard />;
  }
  
  return <VisitorView />;
}
```

### Protect a route:
```javascript
import ProtectedRoute from '../components/ProtectedRoute';

<Route 
  path="/my-protected-page" 
  element={
    <ProtectedRoute>
      <MyProtectedComponent />
    </ProtectedRoute>
  } 
/>
```

### Protect with specific role:
```javascript
<Route 
  path="/seller-only" 
  element={
    <ProtectedRoute requiredRole="seller">
      <SellerOnlyComponent />
    </ProtectedRoute>
  } 
/>
```

## API Integration

All API calls automatically include the auth token if the user is logged in. The token is stored in localStorage and sent with each request.

## Logout

Users can logout from:
- Sidebar logout button
- Profile page (if you add logout there)

Logout clears:
- Redux auth state
- localStorage token and user data
- Redirects to login page
