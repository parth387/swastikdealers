# Authentication System Setup Guide

## Overview

A custom authentication system has been implemented with:
- **User Registration** with role selection (Buyer/Seller/Visitor)
- **Login/Logout** functionality
- **Token-based authentication**
- **First-visit login requirement** for new users
- **Role-based access control**

## Backend Setup

### 1. Migration Issue Resolution

If you encounter migration errors, you have two options:

**Option A: Fresh Database (Recommended for Development)**
```bash
cd swastik-dealers-backend/swastikdealers
# Delete the database file
rm db.sqlite3
# Remove migration files (optional, if you want clean start)
# Then run:
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
```

**Option B: Fix Existing Database**
```bash
cd swastik-dealers-backend/swastikdealers
# Mark the accounts migration as applied
python manage.py migrate accounts 0001 --fake
# Then run remaining migrations
python manage.py migrate
```

### 2. Create Superuser

After migrations:
```bash
python manage.py createsuperuser
```

## API Endpoints

- `POST /api/auth/signup/` - User registration
- `POST /api/auth/login/` - User login
- `POST /api/auth/logout/` - User logout (requires auth)
- `GET /api/auth/profile/` - Get user profile (requires auth)
- `GET /api/auth/check-auth/` - Check authentication status

## User Roles

- **buyer**: Looking to buy properties
- **seller**: Want to sell properties
- **visitor**: Just browsing (default)

## Frontend Features

1. **First Visit Detection**: New users are redirected to login page
2. **Role Selection**: During signup, users choose their role
3. **Protected Routes**: Some routes require authentication
4. **Persistent Sessions**: Login state persists across page reloads

## Testing

1. Start backend:
   ```bash
   cd swastik-dealers-backend/swastikdealers
   python manage.py runserver
   ```

2. Start frontend:
   ```bash
   cd swastik-dealers-frontend
   npm run dev
   ```

3. Test signup:
   - Visit `http://localhost:5173`
   - You'll be redirected to login
   - Click "Sign Up"
   - Select a role (Buyer/Seller/Visitor)
   - Fill in the form and submit

4. Test login:
   - Use your credentials to login
   - You'll be redirected to home page

## Role-Based Functionality (Future)

You can extend functionality based on roles:
- **Buyer**: Show property favorites, saved searches, inquiry history
- **Seller**: Show property listings, analytics, payment requests
- **Visitor**: Limited access, encourage signup for full features
