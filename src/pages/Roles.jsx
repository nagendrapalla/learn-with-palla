import { Link } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import rolesData from "../data/roles.json";
import { rolesSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

// The one page for future plans. It lists roles, not courses.
export default function Roles() {
  useSeo(rolesSeo());
  return (
    <main>
      <section className="page-hero mini-hero">
        <div className="container">
          <span className="kicker kicker-light">The plan</span>
          <h1>Roles</h1>
          <p>The site is focused on one role for now: data analyst. The others below are plans, with no courses open yet.</p>
        </div>
      </section>
      <section className="band">
        <div className="container">
          <div className="role-cards">
            {rolesData.roles.map((role) => {
              const now = role.status === "now";
              const body = (
                <span className="role-card-body">
                  <b>{role.title}</b>
                  <span>{role.summary}</span>
                  <span>{role.outcomes.join(" · ")}</span>
                  <em>{now ? "Open now" : "Planned"}{now ? <> <Icon name="arrow" /></> : null}</em>
                </span>
              );
              return now ? (
                <Link className="role-card" to="/courses" key={role.id}>{body}</Link>
              ) : (
                <div className="role-card" key={role.id}>{body}</div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
