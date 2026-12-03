import React, { Suspense, lazy, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppShell } from "./components/AppShell.jsx";
import { Footer, Header } from "./components/Chrome.jsx";
import PortalHome from "./pages/PortalHome.jsx";
// The lesson page (and the lesson engine behind it) is only needed on lesson URLs, so it loads on demand.
const LessonPage = lazy(() => import("./pages/Lesson.jsx"));
// A page that shows every lesson block, for development only. Dead code in the production build.
const BlocksPreview = import.meta.env.DEV ? lazy(() => import("./pages/BlocksPreview.jsx")) : null;
import { CoursePage, Courses, NotFound, RoleCourses, SearchPage } from "./pages/Browse.jsx";
import About from "./pages/About.jsx";
import { startAnalyticsIfAllowed, trackPageView } from "./lib/analytics.js";
import { ConsentBanner } from "./components/Consent.jsx";
import LevelCoursePage from "./pages/LevelCoursePage.jsx";
import AnalyticsFoundationsPage from "./pages/AnalyticsFoundationsPage.jsx";
import SqlForDataAnalystsPage from "./pages/SqlForDataAnalystsPage.jsx";
import PythonForAiPage from "./pages/PythonForAiPage.jsx";
import Privacy from "./pages/Privacy.jsx";
import { ProfilePage, SettingsPage } from "./pages/AccountPages.jsx";
import { COURSE_ENTRIES, legacyTarget, lessonAddress } from "./lib/curriculum.js";
import { ANALYST_COURSES_PATH, ANALYST_PATH } from "./lib/roles.js";
import { useCourse } from "./lib/useCourse.js";
import { bootstrapSync } from "./lib/sync.js";
import { RequireAuth } from "./components/RequireAuth.jsx";
import { ensureLocalAuthOrigin } from "./lib/auth.js";
import "../styles.css";

ensureLocalAuthOrigin();

// URL structure: /<role>/<course-name>/<page-title>, for example /analyst/python/what-python-is-….
// The course outline loads on demand, so a lesson address first waits for its course.
function LessonRoute() {
  const { pathname } = useLocation();
  const address = lessonAddress(pathname);
  const course = useCourse(address?.courseSlug ?? null);
  if (!address) return <NotFound />;
  if (!course) return null;
  const lesson = course.bySlug.get(address.slug);
  return lesson ? (
    <Suspense fallback={null}>
      <LessonPage key={`${address.courseSlug}/${lesson.id}`} courseSlug={address.courseSlug} id={lesson.id} />
    </Suspense>
  ) : (
    <NotFound />
  );
}

// A course's own page, shown once its outline has loaded.
function CourseRoute({ slug }) {
  const course = useCourse(slug);
  if (!course) return <main style={{ minHeight: "60vh" }} aria-busy="true" />;
  if (course.slug === "analytics-foundations") return <AnalyticsFoundationsPage course={course} />;
  if (course.slug === "sql-for-data-analysts") return <SqlForDataAnalystsPage course={course} />;
  if (course.slug === "python") return <PythonForAiPage course={course} />;
  return course.levels ? <LevelCoursePage course={course} /> : <CoursePage course={course} />;
}

// Old links (/day-01.html, /learning-path, /courses, /python/…) go to the new address; anything else is a 404.
function Fallback() {
  const { pathname, search, hash } = useLocation();
  const target = legacyTarget(pathname);
  return target ? <Navigate to={`${target}${search}${hash}`} replace /> : <NotFound />;
}

function App() {
  const location = useLocation();

  useEffect(() => {
    startAnalyticsIfAllowed();
    bootstrapSync().catch(() => {});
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

  // A lesson address uses the sidebar layout, also while its course is still loading.
  const address = lessonAddress(location.pathname);
  const addressCourse = useCourse(address?.courseSlug ?? null);
  const lesson = address && addressCourse ? addressCourse.bySlug.get(address.slug) || null : null;
  const isLesson = Boolean(address) && (!addressCourse || Boolean(lesson));
  const routes = (
    <Routes>
      <Route path="/" element={<PortalHome />} />
      <Route path={ANALYST_PATH} element={<Navigate to={ANALYST_COURSES_PATH} replace />} />
      <Route path={ANALYST_COURSES_PATH} element={<RoleCourses />} />
      <Route path="/courses" element={<Courses />} />
      {COURSE_ENTRIES.map((entry) => (
        <Route key={entry.slug} path={entry.path} element={<CourseRoute slug={entry.slug} />} />
      ))}
      {BlocksPreview ? <Route path="/__blocks" element={<Suspense fallback={null}><BlocksPreview /></Suspense>} /> : null}
      <Route path={`${ANALYST_PATH}/:course/:slug`} element={<LessonRoute />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/about" element={<About />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="*" element={<Fallback />} />
    </Routes>
  );

  // Lesson pages use the sidebar + content window layout.
  const shell = isLesson ? (
    <AppShell lesson={lesson}>{routes}</AppShell>
  ) : (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <div id="main-content" className="app-content">{routes}</div>
      <Footer />
    </div>
  );

  return (
    <>
      <RequireAuth>{shell}</RequireAuth>
      <ConsentBanner />
    </>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
