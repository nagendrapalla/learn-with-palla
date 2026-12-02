import { Link } from "react-router-dom";
import { Icon } from "./Icons.jsx";
import { PATHS } from "../lib/curriculum.js";
import { ROLES, roleCoursesPath } from "../lib/roles.js";

// Role picker used on /courses (and anywhere else that must not list courses directly).
export function RoleCards({ liveTo = "courses" }) {
  const open = ROLES.filter((role) => role.status === "live");
  const soon = ROLES.filter((role) => role.status !== "live");

  const href = (role) => {
    if (role.status !== "live") return null;
    return liveTo === "home" ? role.path : roleCoursesPath(role);
  };

  return (
    <div className="role-cards portal-role-cards">
      {[...open, ...soon].map((role) => {
        const path = PATHS.find((item) => item.id === role.pathId);
        const live = role.status === "live";
        const to = href(role);
        const body = (
          <span className="role-card-body">
            <span className={`role-card-badge ${live ? "is-open" : "is-soon"}`}>
              {live ? "Open now" : "Coming soon"}
            </span>
            <span className="role-card-step">{role.shortTitle || role.title}</span>
            <b>{role.title}</b>
            <span>{role.description}</span>
            {live ? (
              <em>
                See this role&apos;s courses <Icon name="arrow" />
              </em>
            ) : (
              <em>Courses open when this role is ready</em>
            )}
            {live && path ? (
              <span className="sr-only">{path.steps?.length || 0} courses on the route</span>
            ) : null}
          </span>
        );

        if (!to) {
          return (
            <div className="role-card portal-role-card is-soon" key={role.id} aria-disabled="true">
              {body}
            </div>
          );
        }

        return (
          <Link className="role-card portal-role-card is-live" to={to} key={role.id}>
            {body}
          </Link>
        );
      })}
    </div>
  );
}
