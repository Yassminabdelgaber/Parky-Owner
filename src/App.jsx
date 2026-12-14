import { useCallback, useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Intro from "./components/Intro/Intro.jsx";
import Navbar from "./components/Navbar/Navbar.jsx";
import Footer from "./components/Footer/Footer.jsx";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop.jsx";
import ScrollProgress from "./components/ScrollProgress/ScrollProgress.jsx";
import BackToTop from "./components/BackToTop/BackToTop.jsx";
import Home from "./pages/Home/Home.jsx";
import PartnerPage from "./pages/Partner/PartnerPage.jsx";
import LegalPage from "./pages/Legal/LegalPage.jsx";
import "./styles/app.css";

const SEEN_KEY = "parky-intro-seen";

function shouldSkipIntro() {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

export default function App() {
  const location = useLocation();
  
  const [phase, setPhase] = useState(() => (shouldSkipIntro() ? "done" : "intro"));

  const onReveal = useCallback(() => setPhase((p) => (p === "intro" ? "reveal" : p)), []);
  const onDone = useCallback(() => {
    setPhase("done");
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
    
    }
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      const b = e.target.closest?.(".btn");
      if (!b || b.disabled) return;
      const r = b.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2;
      const s = document.createElement("span");
      s.className = "ripple";
      s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      b.appendChild(s);
      setTimeout(() => s.remove(), 650);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const showSite = phase !== "intro";

  return (
    <>
      {phase !== "done" && <Intro onReveal={onReveal} onDone={onDone} />}

      {showSite && (
        <>
          <ScrollToTop />
          <ScrollProgress />
          <Navbar />
          <div key={location.pathname} className={`page ${location.pathname === "/" ? "page--home" : ""}`}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/partner" element={<PartnerPage />} />
              <Route path="/privacy" element={<LegalPage kind="privacy" />} />
              <Route path="/terms" element={<LegalPage kind="terms" />} />
              <Route path="/cookies" element={<LegalPage kind="cookies" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Footer />
          </div>
          <BackToTop />
        </>
      )}
    </>
  );
}
