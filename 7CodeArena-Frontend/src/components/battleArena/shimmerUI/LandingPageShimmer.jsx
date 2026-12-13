const Shimmer = ({ className, style }) => (
  <div
    className={`relative overflow-hidden bg-gray-200 ${className}`}
    style={style}
  >
    <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
  </div>
);

export default function LandingPageShimmer() {
  return (
    <div className="min-h-screen w-full bg-black relative overflow-hidden">

      {/* ================= HEADER (MATCHED YOUR REAL HEADER) ================= */}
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

      {/* ================= Battle Arena (MATCHED POSITIONING EXACTLY) ================= */}
      <section className="relative w-full h-[100vh]">

  {/* BACKGROUND */}
  <div className="absolute inset-0 bg-[#111]" />
  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0)_40%,rgba(0,0,0,0.85)_100%)]" />
  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,180,80,0.15),transparent_60%)]" />

  {/* ================= CENTER BOX ================= */}
  <div
  className="absolute left-1/2 -translate-x-1/2"
  style={{
    top: "2%",
    width: "975px",
    height: "750px",
    borderRadius: "18px",

    background:
      "linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(10,10,10,0.75) 50%, rgba(0,0,0,0.9) 100%)",

    boxShadow:
      "0 10px 40px rgba(0,0,0,0.6), inset 0 0 40px rgba(255,255,255,0.03)",

    border: "1px solid rgba(255,255,255,0.08)",
    backdropFilter: "blur(6px)",

    position: "absolute",
  }}
>

  {/* LIVE FEED - TOP CENTER */}
  <div
    style={{
      position: "absolute",
      left: "50%",
      transform: "translateX(-50%)",
      width: "35%",
    }}
  >
    <Shimmer className="h-10 w-full rounded " />
  </div>

  <div
    style={{
      position: "absolute",
      top: "23%",
      left: "50%",
      transform: "translate(-50%, -50%)",
    }}
  >
    <Shimmer className="h-[110px] w-[350px] rounded-xl opacity-70 " />
  </div>

  {/* BUTTON - MIDDLE CENTER */}
  <div
    style={{
      position: "absolute",
      top: "55%",
      left: "50%",
      transform: "translate(-50%, -50%)",
    }}
  >
    <Shimmer className="h-[54px] w-[260px] rounded-xl opacity-70 bg-gray-700/40" />
  </div>

</div>

</section>

      {/* ================= FOOTER (MATCHED YOUR REAL FOOTER STRUCTURE) ================= */}
      <footer className="relative border-t border-gray-200 overflow-hidden">

        <div className="absolute inset-0 bg-gradient-to-r from-blue-100 via-white to-pink-100 opacity-80" />
        <div className="absolute inset-0 backdrop-blur-[6px]" />

        <div className="relative max-w-7xl mx-auto px-6 md:px-20 py-6 flex flex-col md:flex-row justify-between gap-10">

          {/* LEFT */}
          <div className="flex flex-col gap-3">
            <Shimmer className="h-20 w-20 rounded-full" />
          </div>

          {/* MIDDLE */}
          <div className="flex flex-col items-center gap-6">

            {/* LINKS */}
            <div className="flex flex-wrap justify-center gap-4">
              {Array(6).fill(0).map((_, i) => (
                <Shimmer key={i} className="h-4 w-20 rounded" />
              ))}
            </div>

            {/* CHANNELS */}
            <div className="flex flex-col items-center gap-3">
              <Shimmer className="h-4 w-40 rounded" />
              <div className="flex gap-4">
                {Array(3).fill(0).map((_, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Shimmer className="h-6 w-6 rounded-full" />
                    <Shimmer className="h-4 w-16 rounded" />
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT */}
          <div className="flex flex-col gap-3">

            <Shimmer className="h-4 w-24 rounded" />
            <Shimmer className="h-4 w-36 rounded" />
            <Shimmer className="h-4 w-28 rounded" />

            <div className="flex gap-3 mt-2">
              {Array(4).fill(0).map((_, i) => (
                <Shimmer key={i} className="h-7 w-7 rounded-full" />
              ))}
            </div>

          </div>
        </div>

        {/* COPYRIGHT */}
        <div className="border-t border-gray-200 py-3 text-center">
          <Shimmer className="h-4 w-72 mx-auto rounded" />
        </div>

      </footer>

      {/* SHIMMER ANIMATION */}
      <style>
        {`
          @keyframes shimmer {
            100% { transform: translateX(100%); }
          }
        `}
      </style>

    </div>
  );
}