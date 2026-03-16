/**
 * Example: Home component using Redux
 * 
 * This is an example showing how to migrate Home.jsx to use Redux.
 * Replace the existing Home.jsx with this pattern.
 */

import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchStories,
  setSearch,
  setSelectedLifestyle,
  clearFilters,
  selectFilteredStories,
  selectSuggestedStories,
  selectStoriesLoading,
  selectStoriesError,
} from "../store/slices/storiesSlice";
import "./home.css";

function Home() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  // Get state from Redux
  const filteredStories = useAppSelector(selectFilteredStories);
  const suggestedStories = useAppSelector(selectSuggestedStories);
  const loading = useAppSelector(selectStoriesLoading);
  const error = useAppSelector(selectStoriesError);
  const search = useAppSelector((state) => state.stories.search);
  const selectedLifestyle = useAppSelector((state) => state.stories.selectedLifestyle);

  // Fetch stories on mount
  useEffect(() => {
    dispatch(fetchStories());
  }, [dispatch]);

  // Handle search change
  const handleSearchChange = (e) => {
    dispatch(setSearch(e.target.value));
  };

  // Handle lifestyle filter
  const handleLifestyleChange = (lifestyle) => {
    dispatch(setSelectedLifestyle(lifestyle));
  };

  // Clear filters
  const handleClearFilters = () => {
    dispatch(clearFilters());
  };

  // Handle explore homes click
  const handleExploreHomes = (story) => {
    navigate("/properties", {
      state: {
        areaName: story.area,
        areaId: story.area_id || null,
      },
    });
  };

  if (loading) {
    return <div>Loading stories...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div className="home-container">
      {/* Search and filters */}
      <div className="search-filters">
        <input
          type="text"
          placeholder="Search areas..."
          value={search}
          onChange={handleSearchChange}
        />
        {/* Lifestyle filters */}
        {/* ... */}
      </div>

      {/* Stories list */}
      <div className="stories-list">
        {filteredStories.length > 0 ? (
          filteredStories.map((story) => (
            <div key={story.id} className="story-card">
              {/* Story content */}
              <button onClick={() => handleExploreHomes(story)}>
                Explore Homes
              </button>
            </div>
          ))
        ) : suggestedStories.length > 0 ? (
          <div>
            <p>No exact matches. Did you mean:</p>
            {suggestedStories.map((story) => (
              <div key={story.id}>{story.area}</div>
            ))}
          </div>
        ) : (
          <div>No stories found</div>
        )}
      </div>
    </div>
  );
}

export default Home;
