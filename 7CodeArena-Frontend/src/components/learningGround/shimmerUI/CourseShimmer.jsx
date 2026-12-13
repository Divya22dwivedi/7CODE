const Shimmer = ({ className }) => (
  <div
    className={`relative overflow-hidden rounded-md bg-gray-200 ${className}`}
  >
    <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
  </div>
);

const CourseCardShimmer = () => {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm">

      {/* TOP GRADIENT AREA */}
      <div className="h-40 p-5 bg-gray-700/40 relative">
        <Shimmer className="h-5 w-24 rounded mb-3" />
        <Shimmer className="h-6 w-40 rounded mb-2" />

        {/* Buttons */}
        <div className="absolute bottom-4 left-4 right-4 flex justify-between">
          <Shimmer className="h-6 w-20 rounded-full" />
          <Shimmer className="h-6 w-20 rounded-full" />
        </div>
      </div>

      {/* BODY */}
      <div className="p-4 space-y-4">

        {/* CHAPTERS + ITEMS */}
        <div className="flex justify-between items-center">
          <div className="flex gap-4">
            <div className="text-center">
              <Shimmer className="h-5 w-10 mb-1 rounded" />
              <Shimmer className="h-3 w-14 rounded" />
            </div>

            <div className="w-px h-8 bg-gray-700/40" />

            <div className="text-center">
              <Shimmer className="h-5 w-10 mb-1 rounded" />
              <Shimmer className="h-3 w-14 rounded" />
            </div>
          </div>

          <Shimmer className="h-8 w-20 rounded-lg" />
        </div>

        {/* RATING */}
        <div className="flex justify-between items-center">
          <Shimmer className="h-4 w-32 rounded" />
          <Shimmer className="h-3 w-16 rounded" />
        </div>

        {/* BUTTON */}
        <Shimmer className="h-9 w-full rounded-lg" />
      </div>
    </div>
  );
};

export default function CourseShimmer() {
  return (
    <div className="min-h-screen w-full bg-white">

      <header
      className="border-b py-1 sticky top-0 bg-white"
      style={{
        zIndex: 9999,
        background:
          "linear-gradient(90deg, #e0f7fa 0%, #ffffff 50%, #fce4ec 100%)",
        border: "1px solid rgba(0,0,0,0.05)",
      }}
    >
      <nav className="container mx-auto px-4 flex items-center justify-between h-14">

        {/* LEFT SECTION */}
        <div className="flex items-center gap-6 h-full">

          {/* Logo shimmer */}
          <div className="flex items-center gap-2">
            <Shimmer className="h-10 w-10 rounded-full" />
          </div>

          {/* Nav links shimmer */}
          <div className="hidden md:flex gap-2 items-center">
            <Shimmer className="h-4 w-20" />
            <Shimmer className="h-4 w-20" />
            <Shimmer className="h-4 w-20" />
            <Shimmer className="h-4 w-20" />
            <Shimmer className="h-4 w-20" />
            <Shimmer className="h-4 w-20" />
            <Shimmer className="h-4 w-20" />
            <Shimmer className="h-4 w-20" />
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="flex items-center gap-4">

          {/* Auth area shimmer */}
          <div className="hidden md:flex items-center gap-2">
            <Shimmer className="h-4 w-17" />
            <Shimmer className="h-4 w-10" />
            <Shimmer className="h-4 w-17" />
          </div>

          {/* Premium button shimmer */}
          <Shimmer className="h-8 w-28 rounded-full" />

          
        </div>
      </nav>
    </header>

      <main className="flex-grow py-10 px-4 max-w-7xl mx-auto w-full">

        {/* TITLE */}
        <Shimmer className="h-10 w-72 mb-8 rounded-lg" />

        {/* FEATURED SECTION */}
        <div className="mb-10">
          <Shimmer className="h-6 w-52 mb-4 rounded" />

          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="w-[280px] flex-shrink-0">
                <CourseCardShimmer />
              </div>
            ))}
          </div>
        </div>

        {/* CATEGORY SECTIONS */}
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="mb-10">

            {/* CATEGORY TITLE */}
            <Shimmer className="h-6 w-40 mb-4 rounded" />

            <div className="flex gap-4 overflow-hidden">
              {Array.from({ length: 4 }).map((_, j) => (
                <div key={j} className="w-[280px] flex-shrink-0">
                  <CourseCardShimmer />
                </div>
              ))}
            </div>
          </div>
        ))}

      </main>

                        {/* ================= FOOTER SHIMMER ================= */}
      <footer className="relative mt-auto overflow-hidden border-t border-gray-200">

      {/* background */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-100 via-white to-pink-100 opacity-80" />
      <div className="absolute inset-0 backdrop-blur-[6px]" />

      <div className="relative max-w-7xl mx-auto px-6 md:px-20 py-6 flex flex-col md:flex-row justify-between gap-6">

        {/* ================= LEFT ================= */}
        <div className="flex flex-col items-start gap-3">
          <Shimmer className="w-30 h-30 rounded-full" />
        </div>

        {/* ================= MIDDLE ================= */}
        <div className="flex flex-col items-center gap-6 w-full md:w-auto">

          {/* footer links */}
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-3">
            {Array(6).fill(0).map((_, i) => (
              <Shimmer key={i} className="w-20 h-4 rounded" />
            ))}
          </div>

          {/* join channels */}
          <div className="flex flex-col items-center gap-3 mt-3">
            <Shimmer className="w-40 h-4 rounded" />

            <div className="flex gap-4">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Shimmer className="w-6 h-6 rounded-full" />
                  <Shimmer className="w-16 h-4 rounded" />
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* ================= RIGHT ================= */}
        <div className="flex flex-col items-start gap-3">

          {/* contact */}
          <Shimmer className="w-24 h-4 rounded" />
          <Shimmer className="w-40 h-4 rounded" />
          <Shimmer className="w-32 h-4 rounded" />

          {/* social */}
          <div className="flex flex-col gap-2 mt-2">
            <Shimmer className="w-28 h-4 rounded" />

            <div className="flex gap-3 mt-1">
              {Array(4).fill(0).map((_, i) => (
                <Shimmer key={i} className="w-7 h-7 rounded-full" />
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* ================= COPYRIGHT ================= */}
      <div className="relative text-center border-t border-gray-200 py-3">
        <Shimmer className="w-72 h-4 mx-auto rounded" />
      </div>

     
    </footer>


      {/* shimmer animation */}
      <style>
        {`
          @keyframes shimmer {
            100% {
              transform: translateX(100%);
            }
          }
        `}
      </style>
    </div>
  );
}