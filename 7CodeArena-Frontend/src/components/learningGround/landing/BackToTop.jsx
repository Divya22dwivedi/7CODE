import { useState, useEffect } from "react";

const BackToTop = () => {
    const [isVisible, setIsVisible] = useState(false);

    // Show button when page is scrolled down past 400px
    const toggleVisibility = () => {
        // window.scrollY is the modern standard
        if (window.scrollY > 400) {
            setIsVisible(true);
        } else {
            setIsVisible(false);
        }
    };

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    useEffect(() => {
        window.addEventListener('scroll', toggleVisibility);
        return () => window.removeEventListener('scroll', toggleVisibility);
    }, []);

    return (
        <>
            {/* Inline CSS for the subtle float animation */}
            <style>
                {`
                    @keyframes float {
                        0% { transform: translateY(0px) scale(1); }
                        50% { transform: translateY(-10px) scale(1.05); }
                        100% { transform: translateY(0px) scale(1); }
                    }
                    .animate-float {
                        animation: float 3s ease-in-out infinite;
                    }
                `}
            </style>

          <div
  className={`fixed bottom-10 right-10 z-[100] transition-opacity duration-500 ${
    isVisible ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
  }`}
>
  <button
    onClick={scrollToTop}
    className="
      group
      cursor-pointer
      select-none
      animate-float
      w-14 h-14 flex items-center justify-center
      rounded-full bg-[#00b8a3] text-white
      shadow-[0_10px_40px_rgba(0,184,163,0.5)]
      transition-all
      active:scale-90
    "
    aria-label="Scroll to top"
  >
    <span
      className="
        text-2xl font-bold inline-block cursor-pointer select-none
        transform transition-transform duration-300 ease-out
        group-hover:scale-145
        group-active:scale-95
      "
    >
      ↑
    </span>
  </button>
</div>
        </>
    );
};

export default BackToTop;