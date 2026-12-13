import { Helmet } from "react-helmet-async";

const LandingSEO = () => {
  return (
    <Helmet>
                <title>7CodeArena | Connect, Conquer Battles, and Level Up Your Career</title>
                <meta name="description" content="Step into the 7-Universe. 7CodeArena is the ultimate platform for developers to compete in real-time PvP coding battles, solve challenges, and bridge the gap to a professional IT career." />
                <meta name="keywords" content="coding battles, pvp programming, learn to code, developer community, coding arena, 7CodeArena, technical interview prep" />
                
                {/* Structured Data for the Home Page */}
                <script type="application/ld+json">
                  {JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "WebSite",
                    "name": "7CodeArena",
                    "url": "https://7codearena.com",
                    "potentialAction": {
                      "@type": "SearchAction",
                      "target": "https://7codearena.com/7problem?q={search_term_string}",
                      "query-input": "required name=search_term_string"
                    }
                  })}
                </script>

                <script type="application/ld+json">
                  {JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "Organization",
                    "name": "7CodeArena",
                    "url": "https://7codearena.com",
                    "logo": "https://7codearena.com/7CodeArenaLogo.webp",
                    "sameAs": [
                      "https://twitter.com/7codearena",
                      "https://linkedin.com/company/7codearena"
                    ]
                  })}
                </script>

                {/* Open Graph for better Social Sharing */}
                <meta property="og:title" content="7CodeArena - The Developer's Battleground" />
                <meta property="og:description" content="Join real-time PvP coding battles and level up your career with 7CodeArena." />
                <meta property="og:image" content="https://7codearena.com/7CodeArenaLogo.webp" />
                <meta property="og:type" content="website" />
                <meta name="twitter:card" content="summary_large_image" />
            </Helmet>
  );
};

export default LandingSEO;