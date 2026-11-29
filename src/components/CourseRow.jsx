import { Link } from "react-router-dom";
import { CourseArt } from "./CourseArt.jsx";
import { Icon } from "./Icons.jsx";
import { ProgressBar } from "./Course.jsx";
import { useProgress } from "../lib/progress.js";
import { PATHS, pathsOf } from "../lib/curriculum.js";

export const LEVEL_LABELS = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };
const pathTitle = (id) => PATHS.find((path) => path.id === id)?.title;

// A course as a row: the picture, what it covers, how big it is, which levels it has and which paths it is part of.
export function CourseRow({ course, step }) {
  const live = course.status === "live";
  const progress = useProgress(course.slug);
  const paths = pathsOf(course.slug);
  const stats = [
    course.moduleCount ? `${course.moduleCount} modules` : null,
    course.totalLessons ? `${course.totalLessons} lessons` : null,
    course.totalProjects ? `${course.totalProjects} projects` : null,
  ].filter(Boolean);
  return (
    <article className={`crow${live ? "" : " is-soon"}`}>
      <Link className="crow-art" to={course.path} tabIndex={-1} aria-hidden="true">
        <CourseArt course={course} />
        {step ? <span className="crow-step">{step}</span> : null}
      </Link>
      <div className="crow-body">
        <div className="tile-meta">
          <span className={`badge ${live ? "badge-live" : "badge-soon"}`}>{live ? "Open now" : "Coming soon"}</span>
          <span>{course.category}</span>
        </div>
        <h3><Link to={course.path}>{course.title}</Link></h3>
        <p>{course.lede || course.description}</p>
        <ul className="crow-levels" aria-label="Levels">
          {["beginner", "intermediate", "advanced"].map((id) => (
            <li key={id} className={course.levelIds.includes(id) ? "on" : ""}>{LEVEL_LABELS[id]}</li>
          ))}
        </ul>
        {live && progress.started ? <ProgressBar percent={progress.percent} label={`${progress.done} of ${progress.total} lessons complete`} /> : null}
        <div className="crow-foot">
          <span className="crow-stats">{stats.join(" · ") || "Roadmap"}</span>
          {paths.length ? <span className="crow-paths">In: {paths.slice(0, 2).map(pathTitle).join(", ")}{paths.length > 2 ? ` +${paths.length - 2}` : ""}</span> : null}
          <Link className="tile-link" to={course.path}>{live ? "Start learning" : "See the roadmap"} <Icon name="arrow" /></Link>
        </div>
      </div>
    </article>
  );
}
