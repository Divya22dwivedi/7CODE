const Shimmer = ({ className }) => (
  <div
    className={`relative overflow-hidden rounded-md bg-gray-200 ${className}`}
  >
    <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
  </div>
);

export default function LandingPageShimmer() {
  return (
    <div className="min-h-screen w-full bg-white">

      {/* ================= HEADER SHIMMER ================= */}
      <header
        className="w-full py-2 px-6 md:px-12 sticky top-0 z-50"
        style={{
          background:
            "linear-gradient(90deg, #e0f7fa 0%, #ffffff 50%, #fce4ec 100%)",
          border: "1px solid rgba(0,0,0,0.05)",
        }}
      >
        <div className="relative flex items-center justify-between">

          {/* LEFT - LOGO */}
          <div className="flex items-center gap-3">
            <Shimmer className="h-12 w-12 rounded-full" />
            <Shimmer className="h-6 w-40" />
          </div>

          {/* CENTER - PREMIUM */}
          <div className="absolute left-1/2 -translate-x-1/2">
            <Shimmer className="h-8 w-28 rounded-full" />
          </div>

          {/* RIGHT - NAV */}
          <div className="flex items-center gap-6">
            <Shimmer className="h-4 w-16" />
            <Shimmer className="h-4 w-24" />
            <Shimmer className="h-4 w-20" />
            <Shimmer className="h-4 w-20" />
            <Shimmer className="h-4 w-16" />
          </div>

        </div>
      </header>

      {/* ================= HERO SHIMMER ================= */}
      <section
        className="relative w-full flex flex-col items-center justify-center overflow-hidden py-[150px]"
        style={{ minHeight: "700px" }}
      >

        {/* ================= BUBBLE LAYER (placeholder canvas) ================= */}
        <div className="absolute inset-0 z-[1] overflow-hidden">
          {/* fake soft bubbles */}
          <div className="absolute w-[200px] h-[200px] rounded-full bg-gradient-to-br from-cyan-200 to-teal-300 opacity-40 blur-2xl top-10 left-10" />
          <div className="absolute w-[180px] h-[180px] rounded-full bg-gradient-to-br from-pink-200 to-yellow-300 opacity-40 blur-2xl top-40 right-20" />
          <div className="absolute w-[220px] h-[220px] rounded-full bg-gradient-to-br from-purple-200 to-cyan-200 opacity-40 blur-2xl bottom-10 left-1/3" />
        </div>

        {/* ================= CONTENT LAYER ================= */}
        <div className="relative w-full max-w-6xl flex justify-center items-center z-[10]">

          {/* SHADOW TEXT (Vision) */}
<div className="absolute mt-8 -top-32 md:-top-55 left-1/2 -translate-x-1/2 select-none">
  <span
    className="text-[120px] md:text-[250px] font-black uppercase tracking-widest font-noto text-black/10 animate-pulse opacity-30"
  >
    Vision
  </span>
</div>

          {/* MAIN CARD (rotated exactly like yours) */}
          <div
            className="relative w-full bg-gray-100 rounded-[40px] py-8 text-center shadow-xl"
            style={{
              transform: "rotate(-3deg)",
              minHeight: "320px",
            }}
          >

            {/* TITLE (1 lines like your hero) */}
            <div className="flex flex-col items-center gap-4 mt-3">
              <Shimmer className="h-14 w-[60%]" />
            </div>

            {/* PARAGRAPH (3 lines like real text) */}
            <div className="mt-6 flex flex-col items-center gap-3">
              <Shimmer className="h-5 w-[80%]" />
              <Shimmer className="h-5 w-[70%]" />
              <Shimmer className="h-5 w-[60%]" />
            </div>

            {/* CTA BUTTON */}
            <div className="mt-8 flex justify-center">
              <Shimmer className="h-12 w-48 rounded-full" />
            </div>

          </div>
        </div>
      </section>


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