import { Link } from "react-router-dom";
import { CourseArt } from "./CourseArt.jsx";
import { Icon } from "./Icons.jsx";
import { ProgressBar } from "./Course.jsx";
import { useProgress } from "../lib/progress.js";

// A compact course card for grids: the picture, the topic, the title, one line about it, and where it leads.
export function CourseTile({ course }) {
  const live = course.status === "live";
  const progress = useProgress(course.slug);
  const lessons = live ? `${course.publishedCount} lessons` : course.totalPlanned ? `${course.totalPlanned} lessons planned` : "Roadmap";
  return (
    <article className={`ctile${live ? "" : " is-soon"}`}>
      <Link className="tile-art" to={course.path} tabIndex={-1} aria-hidden="true">
        <CourseArt course={course} />
      </Link>
      <div className="tile-body">
        <div className="tile-meta">
          <span className={`badge ${live ? "badge-live" : "badge-soon"}`}>{live ? "Open now" : "Coming soon"}</span>
          <span>{course.category}</span>
        </div>
        <h3><Link to={course.path}>{course.title}</Link></h3>
        <p>{course.lede || course.description}</p>
        {live && progress.started ? <ProgressBar percent={progress.percent} label={`${progress.done} of ${progress.total} lessons complete`} /> : null}
        <div className="tile-foot">
          <span>{lessons}</span>
          <Link className="tile-link" to={course.path}>{live ? "Start learning" : "See the roadmap"} <Icon name="arrow" /></Link>
        </div>
      </div>
    </article>
  );
}
