# Clerk Authentication Setup Guide

## Steps to Set Up Clerk

1. **Create Clerk Account**
   - Go to https://clerk.com
   - Sign up for a free account
   - Create a new application

2. **Get Your API Keys**
   - In Clerk Dashboard, go to "API Keys"
   - Copy your **Publishable Key**
   - Copy your **Secret Key** (for backend if needed)

3. **Configure Environment Variables**
   - Open `.env.local` file in `swastik-dealers-frontend`
   - Add your Clerk Publishable Key:
     ```
     VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
     ```

4. **Configure OAuth Providers (Optional)**
   - In Clerk Dashboard, go to "User & Authentication" > "Social Connections"
   - Enable providers you want (Google, GitHub, etc.)

5. **Update Allowed URLs**
   - In Clerk Dashboard, go to "Paths"
   - Add your frontend URL (e.g., `http://localhost:5173`)
   - Add your sign-in path: `/sign-in`
   - Add your sign-up path: `/sign-up`

6. **Run Migrations**
   ```bash
   cd swastik-dealers-backend
   python manage.py makemigrations
   python manage.py migrate
   ```

## Features Implemented

- ✅ Sign In page (`/sign-in`)
- ✅ Sign Up page (`/sign-up`)
- ✅ Profile page (`/profile`) - Protected route
- ✅ Swastik AI - Protected route (requires login)
- ✅ Sidebar shows Profile when logged in
- ✅ Chat history stored per user
- ✅ User-specific chat messages

## Protected Routes

- `/swastik-ai` - Requires authentication
- `/profile` - Requires authentication

## Public Routes

- `/` - Home
- `/properties` - Properties list
- `/about` - About Us
- `/contact` - Contact Us
- `/terms` - Terms and Conditions
- `/sign-in` - Sign In
- `/sign-up` - Sign Up

## Chat Features

- Fullscreen chat interface
- User-specific chat history
- Property-related question filtering
- Non-property questions get redirected message
- Chat history sidebar (when logged in)
