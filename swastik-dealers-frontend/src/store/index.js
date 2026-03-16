import { configureStore } from '@reduxjs/toolkit';
import propertiesReducer from './slices/propertiesSlice';
import storiesReducer from './slices/storiesSlice';
import uiReducer from './slices/uiSlice';
import authReducer from './slices/authSlice';

/**
 * Main Redux Store Configuration
 * 
 * This store manages all application state:
 * - properties: Property listings, details, filters
 * - stories: Neighborhood stories and data
 * - ui: UI state (loading, modals, notifications, etc.)
 */
export const store = configureStore({
  reducer: {
    properties: propertiesReducer,
    stories: storiesReducer,
    ui: uiReducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['properties/fetchProperties/fulfilled'],
        // Ignore these field paths in all actions
        ignoredActionPaths: ['meta.arg', 'payload.timestamp'],
        // Ignore these paths in the state
        ignoredPaths: ['properties.items', 'stories.items'],
      },
    }),
});

// Note: If you migrate to TypeScript later, you can add:
// export type RootState = ReturnType<typeof store.getState>;
// export type AppDispatch = typeof store.dispatch;
