import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { storiesAPI } from '../services/api';

/**
 * Async Thunks - API calls
 */

// Fetch all stories
export const fetchStories = createAsyncThunk(
  'stories/fetchStories',
  async (_, { rejectWithValue }) => {
    const { data, error } = await storiesAPI.fetchStories();
    if (error) {
      return rejectWithValue(error);
    }
    return data;
  }
);

// Fetch single story by ID
export const fetchStoryById = createAsyncThunk(
  'stories/fetchStoryById',
  async (id, { rejectWithValue }) => {
    const { data, error } = await storiesAPI.fetchStoryById(id);
    if (error) {
      return rejectWithValue(error);
    }
    return data;
  }
);

/**
 * Stories Slice - State Management
 */
const storiesSlice = createSlice({
  name: 'stories',
  initialState: {
    // List of all stories
    items: [],
    // Currently selected story
    selectedStory: null,
    // Search and filter state
    search: '',
    selectedLifestyle: null,
    // Loading states
    loading: false,
    loadingStory: false,
    // Error states
    error: null,
    errorStory: null,
  },
  reducers: {
    // Set search query
    setSearch: (state, action) => {
      state.search = action.payload;
    },
    // Set selected lifestyle filter
    setSelectedLifestyle: (state, action) => {
      state.selectedLifestyle = action.payload;
    },
    // Clear filters
    clearFilters: (state) => {
      state.search = '';
      state.selectedLifestyle = null;
    },
    // Set selected story
    setSelectedStory: (state, action) => {
      state.selectedStory = action.payload;
    },
    // Clear selected story
    clearSelectedStory: (state) => {
      state.selectedStory = null;
    },
    // Clear error
    clearError: (state) => {
      state.error = null;
      state.errorStory = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch stories
    builder
      .addCase(fetchStories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStories.fulfilled, (state, action) => {
        state.loading = false;
        // Handle both array and paginated response
        if (Array.isArray(action.payload)) {
          state.items = action.payload;
        } else if (Array.isArray(action.payload.results)) {
          state.items = action.payload.results;
        } else {
          state.items = [];
        }
      })
      .addCase(fetchStories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch stories';
        state.items = [];
      });

    // Fetch story by ID
    builder
      .addCase(fetchStoryById.pending, (state) => {
        state.loadingStory = true;
        state.errorStory = null;
      })
      .addCase(fetchStoryById.fulfilled, (state, action) => {
        state.loadingStory = false;
        state.selectedStory = action.payload;
      })
      .addCase(fetchStoryById.rejected, (state, action) => {
        state.loadingStory = false;
        state.errorStory = action.payload || 'Failed to fetch story';
        state.selectedStory = null;
      });
  },
});

// Export actions
export const {
  setSearch,
  setSelectedLifestyle,
  clearFilters,
  setSelectedStory,
  clearSelectedStory,
  clearError,
} = storiesSlice.actions;

// Export selectors
export const selectStories = (state) => state.stories.items;
export const selectSelectedStory = (state) => state.stories.selectedStory;
export const selectStoriesLoading = (state) => state.stories.loading;
export const selectStoryLoading = (state) => state.stories.loadingStory;
export const selectStoriesError = (state) => state.stories.error;
export const selectStoryError = (state) => state.stories.errorStory;
export const selectStoriesSearch = (state) => state.stories.search;
export const selectSelectedLifestyle = (state) => state.stories.selectedLifestyle;

// Filtered stories selector (computed)
export const selectFilteredStories = (state) => {
  const { items, search, selectedLifestyle } = state.stories;
  
  return items.filter((story) => {
    const searchText = search.toLowerCase();
    
    // Search filter
    const matchesSearch =
      (story.area || '').toLowerCase().includes(searchText) ||
      (story.title || '').toLowerCase().includes(searchText) ||
      (story.description || '').toLowerCase().includes(searchText);
    
    // Lifestyle filter
    const matchesLifestyle =
      !selectedLifestyle ||
      (story.lifestyle_tags || []).includes(selectedLifestyle);
    
    return matchesSearch && matchesLifestyle;
  });
};

// Suggested stories selector (when no results)
export const selectSuggestedStories = (state) => {
  const { items, search } = state.stories;
  const filtered = selectFilteredStories(state);
  
  if (filtered.length === 0 && search) {
    return items.filter((story) =>
      (story.area || '')
        .toLowerCase()
        .includes(search.split(' ')[0].toLowerCase())
    );
  }
  
  return [];
};

export default storiesSlice.reducer;
