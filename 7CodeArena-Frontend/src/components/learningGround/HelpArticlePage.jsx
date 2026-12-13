import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import {
  fetchArticleBySlug,
  fetchArticlesByCategory,
  markHelpful,
} from "../../utils/helpApi"; // Updated to match your helpService path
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

export default function HelpArticle() {
  const { slug } = useParams();

  const [article, setArticle] = useState(null);
  const [categoryArticles, setCategoryArticles] = useState([]);

  // feedback state
  const [feedbackGiven, setFeedbackGiven] = useState(false);

  // fetch article
  useEffect(() => {
    fetchArticleBySlug(slug)
      .then((res) => {
        const data = res?.data || res;
        setArticle(data);
      })
      .catch((err) => console.error("Failed to fetch article:", err));
  }, [slug]);

  // fetch sidebar + related
  useEffect(() => {
    if (article?.category) {
      fetchArticlesByCategory(article.category)
        .then((res) => {
          const list = res?.data || res || [];
          setCategoryArticles(list);
        })
        .catch((err) => console.error("Failed to fetch category articles:", err));
    }
  }, [article]);

  // prevent multiple feedback
  useEffect(() => {
    const already = localStorage.getItem(`helped_${slug}`);
    if (already) setFeedbackGiven(true);
  }, [slug]);

  const handleFeedback = async (isHelpful) => {
    if (feedbackGiven) return;

    try {
      await markHelpful(article.slug, isHelpful);
      localStorage.setItem(`helped_${slug}`, "true");
      setFeedbackGiven(true);
    } catch (err) {
      console.error("Failed to submit feedback:", err);
    }
  };

  if (!article) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="flex flex-col">

      <Header2 />

      <section className="min-h-screen flex bg-gradient-to-br from-blue-50 via-white to-pink-50">

        {/* 🔥 Sidebar */}
        <aside className="w-64 hidden md:block border-r bg-white">
          <div className="p-4 sticky top-0">

            <h2 className="font-semibold mb-3 text-gray-700">
              {article.category}
            </h2>

            <ul className="space-y-2 text-sm">
              {categoryArticles.map((a) => (
                <li key={a._id}>
                  <Link
                    to={`/help/${a.slug}`}
                    className={`block hover:text-blue-600 ${
                      a.slug === article.slug
                        ? "text-blue-600 font-medium"
                        : ""
                    }`}
                  >
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>

          </div>
        </aside>

        {/* 🔥 Main Content */}
        <div className="flex-1 px-4 py-10">
          <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-xs border border-gray-100">

            {/* ✅ Breadcrumb */}
            <div className="text-sm text-gray-500 mb-4 flex items-center gap-1">
              <Link to="/help" className="hover:text-blue-600">
                Help Center
              </Link>
              <span>›</span>
              <Link
                to={`/help/category/${article.category}`}
                className="hover:text-blue-600"
              >
                {article.category}
              </Link>
              <span>›</span>
              <span className="text-gray-800 font-medium">
                {article.title}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-4xl font-bold mb-6 text-gray-800">
              {article.title}
            </h1>

            {/* Content */}
            <div
              className="prose max-w-none text-gray-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />

            {/* 🔥 Helpful / Not Helpful */}
            <div className="mt-12 border-t pt-6 text-center">
              {!feedbackGiven ? (
                <>
                  <p className="mb-3 font-medium text-gray-700">
                    Was this article helpful?
                  </p>

                  <div className="flex justify-center gap-4">
                    <button
                      onClick={() => handleFeedback(true)}
                      className="px-5 py-2.5 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 rounded-xl font-medium transition cursor-pointer"
                    >
                      👍 Yes
                    </button>

                    <button
                      onClick={() => handleFeedback(false)}
                      className="px-5 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl font-medium transition cursor-pointer"
                    >
                      👎 No
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-green-600 font-medium">
                  ✅ Thanks for your feedback!
                </p>
              )}
            </div>

            {/* 🔥 Related Articles */}
            <div className="mt-12 border-t pt-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-800">
                Related Articles
              </h3>

              <ul className="space-y-2.5">
                {categoryArticles
                  .filter((a) => a.slug !== article.slug)
                  .slice(0, 5)
                  .map((a) => (
                    <li key={a._id}>
                      <Link
                        to={`/help/${a.slug}`}
                        className="text-blue-600 hover:underline font-medium text-sm"
                      >
                        {a.title}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>

          </div>
        </div>

      </section>

      <Footer2 />
    </div>
  );
}