import { Link } from "react-router-dom";
import { CourseArt } from "./CourseArt.jsx";
import { Icon } from "./Icons.jsx";
import { useProgress } from "../lib/progress.js";

// A course as one quiet row: its number, its name and one line about it, its size, and whether it is open.
// The whole row is a link. Used on the home page, the Courses page and in search.
function Row({ course, number }) {
  const live = course.status === "live";
  const progress = useProgress(course.slug);
  const size = [
    course.totalLessons ? `${course.totalLessons} lessons` : null,
    course.totalProjects ? `${course.totalProjects} ${course.totalProjects === 1 ? "project" : "projects"}` : null,
  ].filter(Boolean).join(" · ");
  const state = live ? (progress.started ? `${progress.percent}% done` : "Open") : "Soon";
  return (
    <li>
      <Link className={`row${live ? " is-open" : ""}`} to={live && progress.started ? progress.resumePath : course.path}>
        <span className="row-no">{number ? String(number).padStart(2, "0") : ""}</span>
        <span className="row-art" aria-hidden="true"><CourseArt course={course} label={false} /></span>
        <span className="row-main">
          <b>{course.title}</b>
          <span>{course.lede || course.description}</span>
        </span>
        <span className="row-size">{size}</span>
        <span className={`row-state${live ? " is-open" : ""}`}>{state}</span>
        <Icon name="arrow" />
      </Link>
    </li>
  );
}

export function CourseList({ courses, start = 1, numbered = true }) {
  return (
    <ol className="rows">
      {courses.map((course, index) => <Row course={course} number={numbered ? start + index : null} key={course.slug} />)}
    </ol>
  );
}
