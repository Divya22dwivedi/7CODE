import React from "react";
import Header2 from "./Header";
import Footer2 from "./Footer";
import { Link } from "react-router";

export default function NotFound() {
  return (
    <div className="flex flex-col">

      {/* Header */}
      <Header2 />

      {/* 404 Section */}
      <section className="min-h-screen flex flex-col items-center justify-center text-center px-4 bg-gradient-to-br from-blue-50 via-white to-pink-50">
        <h1 className="text-6xl font-bold text-gray-800">404</h1>

        <p className="text-xl mt-4 text-gray-600">Page Not Found</p>

        <p className="text-gray-500 mt-2">
          Sorry, we can't find the page you're looking for...
        </p>

        <Link
          to="/"
          className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition"
        >
          Go Back Home
        </Link>
      </section>

      {/* Footer */}
      <Footer2 />
    </div>
  );
}