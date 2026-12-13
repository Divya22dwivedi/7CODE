/* Reason: Isolates multi-parameter filter arrays, tab switches, expandable text fields, and structural filter controls. */
import { useState, useEffect } from "react";

export default function FilterPanel({ filters, setFilters, searchInput, setSearchInput, problems }) {
  const [showCompanies, setShowCompanies] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const getTagCount = (tag) => {
      return problems.filter((p) => p.tags?.includes(tag)).length;
    };
  
    const getCompanyCount = (company) => {
      return problems.filter((p) => p.companies?.includes(company)).length;
    };

  // ✅ MULTI TAG TOGGLE
    const toggleTag = (tag) => {
      setFilters((prev) => ({
        ...prev,
        tags: prev.tags.includes(tag)
          ? prev.tags.filter((t) => t !== tag)
          : [...prev.tags, tag],
      }));
    };
  
    const toggleCompany = (company) => {
      setFilters((prev) => ({
        ...prev,
        companies: prev.companies.includes(company)
          ? prev.companies.filter((c) => c !== company)
          : [...prev.companies, company],
      }));
    };
  
    // ✅ CLEAR FILTER
    // ✅ Clear only selected tags
    const clearTags = () => {
      setFilters((prev) => ({
        ...prev, // keep all other filters intact
        tags: [], // reset only tags
        companies: [],
      }));
    };

  return (
    
    <div className="bg-white p-4 rounded-xl border mb-6 shadow-sm">
      {/* 🔁 Toggle inside box */}
            <div className="flex justify-between items-center mb-3">
              <div className="flex bg-gray-100 rounded-lg p-1">
                <span
                  onClick={() => setShowCompanies(false)}
                  className={`cursor-pointer px-3 py-1 text-xs rounded-md ${
                    !showCompanies ? "bg-blue-500 text-white" : "text-gray-600"
                  }`}
                >
                  Tags
                </span>

                <span
                  onClick={() => setShowCompanies(true)}
                  className={`cursor-pointer px-3 py-1 text-xs rounded-md  ${
                    showCompanies ? "bg-blue-500 text-white" : "text-gray-600"
                  }`}
                >
                  Companies
                </span>
              </div>

              {/* Clear */}
              <button
                onClick={clearTags}
                className="bg-red-500 text-white px-3 py-1 text-xs rounded-lg cursor-pointer"
              >
                Clear
              </button>
            </div>

      {/* Title */}
            <span className="font-semibold text-sm mb-2 block">
              {showCompanies ? "Filter by Companies" : "Filter by Tags"}
            </span>

       {/* 🔽 Content with clamp */}
            <div
              className={`flex flex-wrap gap-2 overflow-hidden transition-all duration-300  ${
                showAll ? "max-h-[500px]" : "max-h-[60px]"
              }`}
            >
              {!showCompanies
                ? [
  "Basic", "Arrays", "Sliding Window & Two Pointer", "Strings", "2D Arrays(Matrix)", "Searching & Sorting", "Backtracking", "Linked List", "Double Linked List", "Stacks", "Queues", "Stacks & Queues", "Recursion",
  "Greedy", "Tree", "Binary Trees", "Binary Search Trees(BST)", "Heaps", "Hashing", "Heaps & Hashing", "Graphs", "Tries", "DP", "Bit Manipulation", "Segment Trees"
].map((tag) => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`px-3 py-1 text-xs rounded-full cursor-pointer ${
                        filters.tags.includes(tag)
                          ? "bg-blue-500 text-white"
                          : "bg-gray-100"
                      }`}
                    >
                      {tag} ({getTagCount(tag)})
                    </button>
                  ))
                : [
  "Amazon", "Adobe", "Accenture", "Accolite", "Agoda", "Airbnb", "Alibaba", "American Express", "Anduril", "Apple", "Arcesium", "Arista Networks", "Autodesk", "Axon", "BlackRock", "Bloomberg", "Booking.com", "ByteDance", "Capital One", "Cisco", "Citadel",
  "Coinbase", "Coupang", "Databricks", "Deloitte", "Directi", "DocuSign", "DoorDash", "Dropbox", "Dunzo", "eBay", "EPAM Systems", "Expedia", "Facebook", "Flipkart", "Goldman Sachs", "Google", "Grab", "Hudson River Trading", "Huawei", "IBM", "Infosys",
  "Intuit", "Jane Street", "JPMorgan Chase", "LinkedIn", "Lyft", "MakeMyTrip", "MathWorks", "Media.net", "Meta", "Microsoft", "MongoDB", "Morgan Stanley", "Moonfrog Labs", "Netflix", "Nvidia", "Nutanix", "Ola Cabs", "OpenAI", "Oracle", "Optiver",
  "OYO Rooms", "Palantir", "Palo Alto Networks", "PayPal", "Paytm", "PhonePe", "Pinterest", "Pubmatic", "Qualcomm", "Quikr", "Reddit", "Rippling", "Robinhood", "Roku", "Rubrik", "Salesforce", "Samsung", "Sapient", "ServiceNow", "Snap", "Snapdeal",
  "Snowflake", "SoFi", "Spotify", "Squarepoint Capital", "Stripe", "Swiggy", "Tata Consultancy Services", "Tencent", "Tesla", "TikTok", "Times Internet", "Twilio", "Two Sigma", "Uber", "Visa", "Walmart Labs", "Wayfair", "Waymo", "Wells Fargo", "X", "Yahoo", "Yandex", "Yelp", "Zoho", "Zomato"
].map((company) => (
                    <button
                      key={company}
                      onClick={() => toggleCompany(company)}
                      className={`px-3 py-1 text-xs rounded-full cursor-pointer ${
                        filters.companies.includes(company)
                          ? "bg-blue-500 text-white"
                          : "bg-gray-100"
                      }`}
                    >
                      {company} ({getCompanyCount(company)})
                    </button>
                  ))}
            </div>

      {/* 🔽 Show all / Less */}
            <div className="mt-2 flex justify-center">
              <button
                onClick={() => setShowAll((prev) => !prev)}
                className="text-blue-500 text-xs font-medium cursor-pointer"
              >
                {showAll ? "Show less <<" : "Show all >>"}
              </button>
            </div>

{/* FILTER BAR */}
          <div className="flex gap-3 mt-4 pt-4 border-t flex-wrap sm:flex-nowrap">
            {/* SEARCH */}
            <input
              placeholder="Search problems..."
              className="bg-gray-100 px-4 py-2 rounded-lg w-full"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />

            {/* SORT */}
            <select
              className=" cursor-pointer flex-1 px-3 py-2 bg-gray-100 rounded-lg"
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, sort: e.target.value }))
              }
              value={filters.sort}
            >
              <option value="all">Sort</option>

              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>

            {/* STATUS */}
            <select
              className="flex-1 px-3 py-2 bg-gray-100 rounded-lg cursor-pointer"
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, status: e.target.value }))
              }
              value={filters.status}
            >
              <option value="all">Status</option>
              <option value="solved">Solved</option>
              <option value="unsolved">Unsolved</option>
            </select>

            {/* DIFFICULTY */}
            <select
              className="flex-1 px-3 py-2 bg-gray-100 rounded-lg cursor-pointer"
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, difficulty: e.target.value }))
              }
              value={filters.difficulty}
            >
              <option value="all">Difficulty</option>
              <option value="Basic">Basic</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            {/* STAGE */}
            <select
              className="flex-1 px-3 py-2 bg-gray-100 rounded-lg cursor-pointer"
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, stage: e.target.value }))
              }
              value={filters.stage}
            >
              <option value="all">Stage</option>
              {[...Array(25)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  Stage {i + 1}
                </option>
              ))}
            </select>

            {/* CLEAR BUTTON (only resets filter bar, not tags) */}
            <button
              onClick={() => {
                setFilters((prev) => ({
                  ...prev,
                  difficulty: "all",
                  stage: "all",
                  status: "all",
                  sort: "all",
                  search: "",
                }));
                setSearchInput(""); // ✅ clear the search input box
              }}
              className="bg-red-500 text-white px-3 rounded-lg text-sm cursor-pointer"
            >
              Reset
            </button>
          </div>

      
    </div>
  );
}