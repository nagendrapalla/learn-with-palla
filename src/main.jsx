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
import { CoursePage, Courses, NotFound, SearchPage } from "./pages/Browse.jsx";
import About from "./pages/About.jsx";
import LevelCoursePage from "./pages/LevelCoursePage.jsx";
import { startAnalyticsIfAllowed, trackPageView } from "./lib/analytics.js";
import { ConsentBanner } from "./components/Consent.jsx";
import Privacy from "./pages/Privacy.jsx";
import { Admin, Certificate, MyLearning, SignIn } from "./pages/Account.jsx";
import { loadAccount } from "./lib/account.js";
import { COURSE_ENTRIES, DEFAULT_SLUG, legacyDay, legacyTarget, lessonAddress } from "./lib/curriculum.js";
import { useCourse } from "./lib/useCourse.js";
import "../styles.css";

// URL structure: /<course-name>/<page-title>, for example /software-architecture/think-like-a-software-architect.
// The course outline loads on demand, so a lesson address first waits for its course.
function LessonRoute() {
  const { course: courseSlug, slug } = useParams();
  const address = lessonAddress(`/${courseSlug}/${slug}`);
  const course = useCourse(address?.courseSlug ?? null);
  if (!address) return <NotFound />;
  if (!course) return null;
  const lesson = course.bySlug.get(slug);
  return lesson ? (
    <Suspense fallback={null}>
      <LessonPage key={`${courseSlug}/${lesson.id}`} courseSlug={courseSlug} id={lesson.id} />
    </Suspense>
  ) : (
    <NotFound />
  );
}

// A course's own page, shown once its outline has loaded.
function CourseRoute({ slug }) {
  const course = useCourse(slug);
  if (!course) return <main style={{ minHeight: "60vh" }} aria-busy="true" />;
  return course.levels ? <LevelCoursePage course={course} /> : <CoursePage course={course} />;
}

// Old links (/day-01.html, /learning-path) go to the new address; anything else is a 404.
function Fallback() {
  const { pathname, search, hash } = useLocation();
  const architecture = useCourse(legacyDay(pathname) === null ? null : DEFAULT_SLUG);
  if (legacyDay(pathname) !== null && !architecture) return null;
  const target = legacyTarget(pathname, architecture);
  return target ? <Navigate to={`${target}${search}${hash}`} replace /> : <NotFound />;
}

function App() {
  const location = useLocation();

  useEffect(() => {
    startAnalyticsIfAllowed();
    loadAccount();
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
      <Route path="/" element={<Home />} />
      <Route path="/courses" element={<Courses />} />
      {COURSE_ENTRIES.map((entry) => (
        <Route key={entry.slug} path={entry.path} element={<CourseRoute slug={entry.slug} />} />
      ))}
      {BlocksPreview ? <Route path="/__blocks" element={<Suspense fallback={null}><BlocksPreview /></Suspense>} /> : null}
      <Route path="/:course/:slug" element={<LessonRoute />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/about" element={<About />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/me" element={<MyLearning />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/certificate" element={<Certificate />} />
      <Route path="*" element={<Fallback />} />
    </Routes>
  );

  // Lesson pages use the sidebar + content window layout.
  if (isLesson) return <><AppShell lesson={lesson}>{routes}</AppShell><ConsentBanner /></>;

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
