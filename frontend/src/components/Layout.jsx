import Navbar from "./Navbar";
import Footer from "./Footer";
import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const Layout = ({ children }) => {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const isTestTaker = location.pathname.includes("/take");

  // Smooth scroll to top on route change
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [location.pathname]);

  // Skip Layout for test taker pages
  if (isTestTaker) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-300">
      <Navbar />
      <main className={`flex-grow ${isHome ? "" : "pt-14"}`}>{children}</main>
      <Footer />
    </div>
  );
};

export default Layout;
