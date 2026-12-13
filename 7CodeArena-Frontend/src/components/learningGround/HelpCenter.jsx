import { useEffect, useState } from "react";
import { fetchPromotedArticles, searchArticles } from "../../utils/helpApi"; // Updated to match your helpService path
import { Link } from "react-router";
import Header2 from "./Header";
import Footer2 from "./Footer";

const categories = [
  "Account",
  "Authentication",
  "Problems",
  "Courses",
  "Battle Arena",
  "Explore & Stats",
  "Billing",
  "Technical Issues",
];

export default function HelpCenter() {
  const [promoted, setPromoted] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [query, setQuery] = useState("");
  const [loadingPromoted, setLoadingPromoted] = useState(true);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    fetchPromotedArticles()
      .then((res) => {
        // Handle array response whether returned directly or nested under data property
        const list = res?.data || res || [];
        setPromoted(list);
      })
      .catch((err) => console.error("Failed to fetch promoted articles:", err))
      .finally(() => setLoadingPromoted(false));
  }, []);

  useEffect(() => {
    const delay = setTimeout(() => {
      if (query.trim()) {
        setIsSearching(true);
        searchArticles(query)
          .then((res) => {
            const list = res?.data || res || [];
            setSearchResults(list);
          })
          .catch((err) => console.error("Search failed:", err))
          .finally(() => setIsSearching(false));
      } else {
        setSearchResults([]);
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(delay);
  }, [query]);

  return (
    <div className="min-h-screen flex flex-col bg-white">

      {/* =====================================================
          HEADER
          ===================================================== */}
      <div className="relative z-[10000]">
        <Header2 />
      </div>

      {/* =====================================================
          MAIN HELP CENTER AREA
          ===================================================== */}
      <main className="relative flex-1">

        <section className="min-h-screen flex flex-col justify-center px-4 bg-gradient-to-br from-blue-50 via-white to-pink-50 py-16">

          <div className="max-w-5xl w-full mx-auto text-center">

            {/* TITLE */}
            <h1 className="text-5xl font-bold mb-6 text-gray-800">
              Help Center
            </h1>

            {/* SEARCH */}
            <div className="relative max-w-2xl mx-auto mb-8">
              <input
                type="text"
                placeholder="Search help articles..."
                className="border p-3.5 w-full rounded-xl shadow-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {isSearching && (
                <span className="absolute right-4 top-4 text-xs text-gray-400">Searching...</span>
              )}
            </div>

            {/* SEARCH RESULTS */}
            {query && (
              <div className="mb-10 bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-gray-100 max-w-2xl mx-auto text-left">
                <h2 className="text-xl font-semibold mb-3 text-gray-800 border-b pb-2">
                  Search Results ({searchResults.length})
                </h2>

                {searchResults.length === 0 ? (
                  <p className="text-gray-500 text-sm">No articles matched your query.</p>
                ) : (
                  <ul className="space-y-2">
                    {searchResults.map((a) => (
                      <li key={a._id}>
                        <Link
                          to={`/help/${a.slug}`}
                          className="text-blue-600 hover:underline font-medium text-sm block py-1"
                        >
                          {a.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* CATEGORIES */}
            <div className="mb-10">

              <h2 className="text-xl font-semibold mb-4 text-gray-800">
                Categories
              </h2>

              <div className="flex flex-wrap gap-3 justify-center">

                {categories.map((cat) => (
                  <Link
                    key={cat}
                    to={`/help/category/${cat}`}
                    className="px-5 py-2.5 bg-white border border-gray-200 rounded-xl shadow-2xs hover:bg-gray-50 hover:border-blue-300 transition font-medium text-sm text-gray-700"
                  >
                    {cat}
                  </Link>
                ))}

              </div>
            </div>

            {/* PROMOTED ARTICLES */}
            <div className="max-w-2xl mx-auto bg-white/60 backdrop-blur-sm p-6 rounded-2xl border border-gray-100 text-left">

              <h2 className="text-xl font-semibold mb-3 text-gray-800 border-b pb-2">
                Promoted Articles
              </h2>

              {loadingPromoted ? (
                <p className="text-gray-400 text-sm py-2">Loading promoted guides...</p>
              ) : promoted.length === 0 ? (
                <p className="text-gray-400 text-sm py-2">No promoted articles available right now.</p>
              ) : (
                <ul className="space-y-2.5">
                  {promoted.map((a) => (
                    <li key={a._id}>
                      <Link
                        to={`/help/${a.slug}`}
                        className="text-blue-600 hover:underline font-medium text-sm block py-0.5"
                      >
                        ⭐ {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

            </div>

          </div>

        </section>

      </main>

      {/* =====================================================
          FOOTER
          ===================================================== */}
      <div className="relative z-[10000]">
        <Footer2 />
      </div>

    </div>
  );
}