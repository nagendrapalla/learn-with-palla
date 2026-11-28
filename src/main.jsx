import React, { Suspense, lazy, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import { AppShell } from "./components/AppShell.jsx";
import { Footer, Header } from "./components/Chrome.jsx";
import Home from "./pages/Home.jsx";
// The lesson page (and the lesson engine behind it) is only needed on lesson URLs, so it loads on demand.
const LessonPage = lazy(() => import("./pages/Lesson.jsx"));
// A page that shows every lesson block, for development only. Dead code in the production build.
const BlocksPreview = import.meta.env.DEV ? lazy(() => import("./pages/BlocksPreview.jsx")) : null;
import { About, CoursePage, Courses, NotFound, SearchPage } from "./pages/Browse.jsx";
import LevelCoursePage from "./pages/LevelCoursePage.jsx";
import { startAnalyticsIfAllowed, trackPageView } from "./lib/analytics.js";
import { ConsentBanner } from "./components/Consent.jsx";
import Privacy from "./pages/Privacy.jsx";
import { COURSES, getCourse, legacyTarget, lessonFromPath } from "./lib/curriculum.js";
import "../styles.css";

// URL structure: /<course-name>/<page-title>, for example /software-architecture/think-like-a-software-architect.
function LessonRoute() {
  const { course, slug } = useParams();
  const lesson = getCourse(course)?.bySlug.get(slug);
  return lesson ? (
    <Suspense fallback={null}>
      <LessonPage key={`${course}/${lesson.id}`} courseSlug={course} id={lesson.id} />
    </Suspense>
  ) : (
    <NotFound />
  );
}

// Old links (/day-01.html, /learning-path) go to the new address; anything else is a 404.
function Fallback() {
  const { pathname, search, hash } = useLocation();
  const target = legacyTarget(pathname);
  return target ? <Navigate to={`${target}${search}${hash}`} replace /> : <NotFound />;
}

function App() {
  const location = useLocation();

  useEffect(() => {
    startAnalyticsIfAllowed();
  }, []);

  useEffect(() => {
    trackPageView(location.pathname);
  }, [location.pathname]);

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

  const isLesson = Boolean(lessonFromPath(location.pathname));
  const routes = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/courses" element={<Courses />} />
      {COURSES.map((course) => (
        <Route key={course.slug} path={course.path} element={course.levels ? <LevelCoursePage course={course} /> : <CoursePage course={course} />} />
      ))}
      {BlocksPreview ? <Route path="/__blocks" element={<Suspense fallback={null}><BlocksPreview /></Suspense>} /> : null}
      <Route path="/:course/:slug" element={<LessonRoute />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/about" element={<About />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="*" element={<Fallback />} />
    </Routes>
  );

  // Lesson pages use the sidebar + content window layout.
  if (isLesson) return <><AppShell>{routes}</AppShell><ConsentBanner /></>;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <div id="main-content" className="app-content">{routes}</div>
      <Footer />
      <ConsentBanner />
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
