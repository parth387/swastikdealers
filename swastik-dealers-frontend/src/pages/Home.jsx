import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../store/services/api";
import "./home.css";

function Home() {
  const [stories, setStories] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedLifestyle, setSelectedLifestyle] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // FETCH FROM BACKEND
  useEffect(() => {
    const fetchStories = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/stories/`);
        
        if (!res.ok) {
          console.error("Stories API error:", res.status, res.statusText);
          setStories([]);
          setLoading(false);
          return;
        }
        
        const data = await res.json();
        console.log("Stories fetched:", data);

        if (Array.isArray(data)) {
          setStories(data);
        } else if (data && Array.isArray(data.results)) {
          setStories(data.results);
        } else {
          console.warn("Unexpected stories data format:", data);
          setStories([]);
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setStories([]);
      } finally {
        setLoading(false);
      }
    };

    fetchStories();
  }, []);

  // FILTERED STORIES
  const filteredStories = stories.filter((story) => {
    const searchText = search.toLowerCase();
    
    const matchesSearch =
      (story.area || "").toLowerCase().includes(searchText) ||
      (story.title || "").toLowerCase().includes(searchText) ||
      (story.description || "").toLowerCase().includes(searchText);

    const matchesLifestyle =
      !selectedLifestyle ||
      (story.lifestyle_tags || []).includes(selectedLifestyle);

    return matchesSearch && matchesLifestyle;
  });

  // 🔍 SUGGESTED STORIES (WHEN NO RESULT)
  const suggestedStories =
    filteredStories.length === 0 && search
      ? stories.filter((story) =>
          (story.area || "")
            .toLowerCase()
            .includes(search.split(" ")[0].toLowerCase())
        )
      : [];

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearch("");
    setSelectedLifestyle(null);
  };

  // HANDLE EXPLORE HOMES CLICK
  const handleExploreHomes = (story) => {
    navigate("/properties", {
      state: {
        areaName: story.area,
        areaId: story.area_id || null,
      },
    });
  };

  return (
    <div className="home-container">

      {/* ================= LIFESTYLE ================= */}
      <section className="lifestyle-section">
        <h2>What kind of life are you looking for?</h2>
        <p>Select a lifestyle and we’ll guide you.</p>

        <div className="lifestyle-options">
          {[
            ["peaceful", "🌿 Peaceful & Green"],
            ["city", "🏙 City Life"],
            ["family", "👨‍👩‍👧 Family Friendly"],
            ["investment", "📈 Investment Focused"],
          ].map(([key, label]) => (
            <button
              key={key}
              className={selectedLifestyle === key ? "active" : ""}
              onClick={() =>
                setSelectedLifestyle(
                  selectedLifestyle === key ? null : key
                )
              }
            >
              {label}
            </button>
          ))}

          {(selectedLifestyle || search) && (
            <button className="clear-filter" onClick={clearFilters}>
              ❌ Clear Filters
            </button>
          )}
        </div>
      </section>

      {/* ================= NEIGHBOURHOOD STORIES ================= */}
      <section className="neighbourhood-section">
        <div className="neighbourhood-header">
          <div>
            <h2>Neighbourhood Stories</h2>
            <p>Discover areas that match your way of living.</p>
          </div>

          <div className="search-wrapper">
            <input
              type="text"
              className="neighbourhood-search"
              placeholder="Search city, state or area..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <span className="search-icon">🔍</span>
          </div>
        </div>

        {loading ? (
          <p>Loading stories...</p>
        ) : filteredStories.length > 0 ? (
          <div className="neighbourhood-timeline">
            {filteredStories.map((story) => (
              <div key={story.id} className="neighbourhood-story">
                <span className="location-badge">{story.area}</span>
                <h3>{story.title}</h3>
                <p>{story.description}</p>
                <button onClick={() => handleExploreHomes(story)}>
                  Explore Homes
                </button>
              </div>
            ))}
          </div>
        ) : (
          <>
            <p className="no-result">
              Sorry, we are not available for this selection yet.
            </p>

            {suggestedStories.length > 0 && (
              <>
                <h4 className="suggested-title">
                  You may also like these areas:
                </h4>

                <div className="neighbourhood-timeline">
                  {suggestedStories.map((story) => (
                    <div key={story.id} className="neighbourhood-story faded">
                      <span className="location-badge">{story.area}</span>
                      <h3>{story.title}</h3>
                      <p>{story.description}</p>
                      <button onClick={() => handleExploreHomes(story)}>
                        Explore Homes
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default Home;
