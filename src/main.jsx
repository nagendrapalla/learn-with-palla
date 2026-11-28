import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AppShell } from "./components/AppShell.jsx";
import { Footer, Header } from "./components/Chrome.jsx";
import Home from "./pages/Home.jsx";
import LessonPage from "./pages/Lesson.jsx";
import { About, CoursePage, Courses, NotFound, SearchPage } from "./pages/Browse.jsx";
import "../styles.css";

// Lesson URLs such as /day-01.html are served by the React router.
function LessonOrNotFound() {
  const { pathname } = useLocation();
  const lessonRoute = pathname.match(/^\/day-(\d+)\.html$/);
  return lessonRoute ? <LessonPage day={lessonRoute[1]} /> : <NotFound />;
}

function App() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      requestAnimationFrame(() => {
        document
          .getElementById(location.hash.slice(1))
          ?.scrollIntoView({ behavior: "smooth" });
      });
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  const isLesson = /^\/day-\d+\.html$/.test(location.pathname);
  const routes = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/courses" element={<Courses />} />
      <Route path="/learning-path" element={<CoursePage />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/about" element={<About />} />
      <Route path="*" element={<LessonOrNotFound />} />
    </Routes>
  );

  // Lesson pages use the sidebar + content window layout.
  if (isLesson) return <AppShell>{routes}</AppShell>;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <div id="main-content" className="app-content">{routes}</div>
      <Footer />
    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
