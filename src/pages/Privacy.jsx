import { Link } from "react-router-dom";
import { newsletterUrl } from "../lib/curriculum.js";
import { privacySeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

export default function Privacy() {
  useSeo(privacySeo());
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <span className="kicker kicker-light">Privacy</span>
          <h1>Privacy</h1>
          <p>Learn With Palla is free. This page explains what the site stores and what it shares.</p>
        </div>
      </section>
      <section className="band">
        <div className="container prose">
          <h2>What stays in your browser</h2>
          <p>
            Your progress (finished lessons and sections), bookmarks, quiz answers, reflections, your light or dark
            theme are saved in your browser's local storage. They stay on your device. We
            cannot see them, and clearing the site's data in your browser removes them.
          </p>

          <h2>If you log in with Google</h2>
          <p>
            Lessons need you to log in with your Google account. Google tells this site your name, email address and
            profile photo. They are kept in your browser to show who is logged in. Where the site's server is switched on,
            we also store them with your finished lessons and the last lesson you opened, so your progress follows you
            to other devices. We use them only to show you your own progress. We do not sell them or share them. Logging in
            sets a cookie, <code>lwp_session</code>, that keeps you logged in for 30 days. <b>Log out</b> ends it. Google
            handles the log-in itself, under its own privacy policy.
          </p>

          <h2>Hosting and other services</h2>
          <ul>
            <li>
              The site is delivered by Cloudflare. Like any host, Cloudflare handles technical request data, such as
              your IP address, to serve pages and protect against abuse, under its own privacy policy.
            </li>
            <li>
              Fonts are loaded from Google Fonts, so your browser contacts Google to fetch them when a page opens.
              This happens on every visit.
            </li>
            <li>
              There is no analytics. Google sets its own cookies when you log in. The share buttons are plain links. WhatsApp, LinkedIn, X or Facebook are contacted only if you click one.
            </li>
          </ul>

          <h2>Questions</h2>
          <p>
            Ask the author, Nagendra Palla, through the{" "}
            <a href={newsletterUrl} target="_blank" rel="noopener noreferrer">Architect's Notebook newsletter on LinkedIn</a>.
            Back to <Link to="/">the home page</Link>.
          </p>
        </div>
      </section>
    </main>
  );
}
