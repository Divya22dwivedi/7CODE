import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { fetchArticlesByCategory } from "../../utils/helpApi"; // Updated import path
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

export default function HelpCategory() {
  const { category } = useParams();

  const [articles, setArticles] = useState(null); // 🔥 IMPORTANT (null, not [])
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    fetchArticlesByCategory(category)
      .then((res) => {
        // Handle array response whether returned directly or nested under data property
        const list = res?.data || res || [];
        setArticles(list);
      })
      .catch((err) => {
        console.error("Category fetch error:", err);
        setArticles([]);
      })
      .finally(() => setLoading(false));
  }, [category]);

  // ✅ SAME as HelpArticle
  if (loading) {
    return <p className="text-center mt-10">Loading...</p>;
  }

  return (
    <div className="flex flex-col">

      <Header2 />

      <section className="min-h-screen flex bg-gradient-to-br from-blue-50 via-white to-pink-50">

        {/* Sidebar */}
        <aside className="w-64 hidden md:block border-r bg-white">
          <div className="p-4 sticky top-0">
            <h2 className="font-semibold mb-3 text-gray-700">
              Categories
            </h2>

            <ul className="space-y-2 text-sm">
              {categories.map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/help/category/${cat}`}
                    className={`block hover:text-blue-600 ${
                      cat === category
                        ? "text-blue-600 font-medium"
                        : ""
                    }`}
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 px-4 py-10">
          <div className="max-w-4xl mx-auto">

            {/* Breadcrumb */}
            <div className="text-sm text-gray-500 mb-4 flex items-center gap-1">
              <Link to="/help" className="hover:text-blue-600">
                Help Center
              </Link>
              <span>›</span>
              <span className="text-gray-800 font-medium">
                {category}
              </span>
            </div>

            <h1 className="text-4xl font-bold mb-6 text-gray-800">
              {category} Articles
            </h1>

            {/* Articles */}
            {articles && articles.length > 0 ? (
              <ul className="space-y-4">
                {articles.map((a) => (
                  <li
                    key={a._id}
                    className="p-4 border rounded-lg hover:bg-gray-50 bg-white shadow-2xs"
                  >
                    <Link
                      to={`/help/${a.slug}`}
                      className="text-blue-600 font-medium hover:underline text-lg"
                    >
                      {a.title}
                    </Link>

                    <p className="text-xs text-gray-500 mt-1">
                      👍 {a.helpful || 0} helpful • 👎 {a.notHelpful || 0}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">
                No articles found in this category.
              </p>
            )}

            {/* Related */}
            {articles && articles.length > 1 && (
              <div className="mt-10 border-t pt-6">
                <h3 className="text-lg font-semibold mb-3">
                  Related Articles
                </h3>

                <ul className="space-y-2">
                  {articles.slice(0, 5).map((a) => (
                    <li key={a._id}>
                      <Link
                        to={`/help/${a.slug}`}
                        className="text-blue-600 hover:underline"
                      >
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

          </div>
        </div>

      </section>

      <Footer2 />
    </div>
  );
}