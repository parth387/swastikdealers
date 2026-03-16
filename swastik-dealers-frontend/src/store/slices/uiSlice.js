import { createSlice } from '@reduxjs/toolkit';

/**
 * UI Slice - Manages UI state like modals, notifications, theme, etc.
 */
const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    // Sidebar state
    sidebarOpen: false,
    // Modal states
    modals: {
      propertyDetail: false,
      filter: false,
      login: false,
      // Add more modals as needed
    },
    // Notifications
    notifications: [],
    // Theme
    theme: 'light', // 'light' or 'dark'
    // Current page/view
    currentView: 'home',
    // Image carousel state (for property detail)
    imageCarousel: {
      currentIndex: 0,
      autoPlay: true,
      interval: 4000, // 4 seconds
    },
    // Pricing option selection (for property detail)
    selectedPricingOption: 'full_payment',
  },
  reducers: {
    // Sidebar
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload;
    },
    
    // Modals
    openModal: (state, action) => {
      const modalName = action.payload;
      if (state.modals[modalName] !== undefined) {
        state.modals[modalName] = true;
      }
    },
    closeModal: (state, action) => {
      const modalName = action.payload;
      if (state.modals[modalName] !== undefined) {
        state.modals[modalName] = false;
      }
    },
    closeAllModals: (state) => {
      Object.keys(state.modals).forEach((key) => {
        state.modals[key] = false;
      });
    },
    
    // Notifications
    addNotification: (state, action) => {
      const notification = {
        id: Date.now(),
        type: 'info', // 'success', 'error', 'warning', 'info'
        message: '',
        duration: 3000,
        ...action.payload,
      };
      state.notifications.push(notification);
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(
        (n) => n.id !== action.payload
      );
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },
    
    // Theme
    setTheme: (state, action) => {
      state.theme = action.payload;
      // Save to localStorage
      localStorage.setItem('theme', action.payload);
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', state.theme);
    },
    
    // Current view
    setCurrentView: (state, action) => {
      state.currentView = action.payload;
    },
    
    // Image carousel
    setImageIndex: (state, action) => {
      state.imageCarousel.currentIndex = action.payload;
    },
    nextImage: (state, action) => {
      const maxIndex = action.payload || 0;
      state.imageCarousel.currentIndex =
        (state.imageCarousel.currentIndex + 1) % (maxIndex + 1);
    },
    prevImage: (state, action) => {
      const maxIndex = action.payload || 0;
      state.imageCarousel.currentIndex =
        (state.imageCarousel.currentIndex - 1 + maxIndex + 1) % (maxIndex + 1);
    },
    setAutoPlay: (state, action) => {
      state.imageCarousel.autoPlay = action.payload;
    },
    setCarouselInterval: (state, action) => {
      state.imageCarousel.interval = action.payload;
    },
    
    // Pricing option
    setSelectedPricingOption: (state, action) => {
      state.selectedPricingOption = action.payload;
    },
  },
});

// Export actions
export const {
  toggleSidebar,
  setSidebarOpen,
  openModal,
  closeModal,
  closeAllModals,
  addNotification,
  removeNotification,
  clearNotifications,
  setTheme,
  toggleTheme,  
  setCurrentView,
  setImageIndex,
  nextImage,
  prevImage,
  setAutoPlay,
  setCarouselInterval,
  setSelectedPricingOption,
} = uiSlice.actions;

// Export selectors
export const selectSidebarOpen = (state) => state.ui.sidebarOpen;
export const selectModals = (state) => state.ui.modals;
export const selectModal = (name) => (state) => state.ui.modals[name];
export const selectNotifications = (state) => state.ui.notifications;
export const selectTheme = (state) => state.ui.theme;
export const selectCurrentView = (state) => state.ui.currentView;
export const selectImageCarousel = (state) => state.ui.imageCarousel;
export const selectSelectedPricingOption = (state) => state.ui.selectedPricingOption;

export default uiSlice.reducer;
