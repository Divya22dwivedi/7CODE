const mongoose = require("mongoose");
const HelpArticle = require("../models/helpArticle");
const connectDB = require("../config/dbConnection");
 
const seed = async () => {
  await connectDB();

  await HelpArticle.deleteMany(); // clean old data

  await HelpArticle.insertMany([
    { 
      title: "How to reset password?",
      slug: "reset-password",
      category: "Authentication",
      content: "<p>Step-by-step guide to reset your password.</p>",
      tags: ["login", "password", "auth"],
      isPromoted: true
    },
    {
      title: "How to submit a problem?",
      slug: "submit-problem",
      category: "Problems",
      content: "<p>Guide for submitting problems in the platform.</p>",
      tags: ["problem", "submit"]
    },
    {
      title: "Understanding Battle Arena",
      slug: "battle-arena-guide",
      category: "Battle Arena",
      content: "<p>Learn how Battle Arena works and ranking system.</p>",
      tags: ["battle", "arena"]
    }
  ]);

  console.log("Seeded Help Articles");
  process.exit();
};

seed();