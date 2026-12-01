import { CookieSettingsLink } from "../components/Consent.jsx";
import { Link } from "react-router-dom";
import { privacySeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

export default function Privacy() {
  useSeo(privacySeo());
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <span className="kicker kicker-light">Privacy</span>
          <h1>Privacy and cookies</h1>
          <p>Learn With Palla is free for life. This page explains what the site stores and what it shares.</p>
        </div>
      </section>
      <section className="band">
        <div className="container prose">
          <h2>What stays in your browser</h2>
          <p>
            Your progress (finished lessons and sections), bookmarks, quiz answers, reflections, your light or dark
            theme and your cookie choice are saved in your browser's local storage. Clearing the site's data in your
            browser removes the local copy.
          </p>

          <h2>Sign in with Google (optional)</h2>
          <p>
            If you choose <b>Sign in with Google</b>, the site stores your Google account id, email, name and profile
            picture URL, plus your course progress, in a database on Cloudflare (D1) so the same progress can sync
            across devices. A short-lived session cookie (<code>lwp_session</code>) keeps you signed in. Progress is
            merged by keeping every lesson you marked complete on any device. You can sign out at any time; local
            progress on that device remains until you clear site data.
          </p>

          <h2>Analytics, only if you accept</h2>
          <p>
            If you choose <b>Accept</b>, the site loads Google Analytics 4 to count visits. Google sets cookies named{" "}
            <code>_ga</code> and <code>_ga_</code> followed by an ID. They recognise a browser without naming a person
            and last up to two years by default.
          </p>
          <p>We receive counts and summaries, such as:</p>
          <ul>
            <li>which pages and lessons are viewed, and how people arrive at the site;</li>
            <li>an approximate location (country or city), the kind of device and the browser;</li>
            <li>actions such as sharing a lesson, finishing a lesson, or submitting the quiz with its score.</li>
          </ul>
          <p>
            The page address we send never includes what you type into search. Google states that Google Analytics 4
            does not log or store IP addresses. If you choose <b>Decline</b>, or do not answer, nothing is requested
            from Google Analytics and no analytics cookies are set.
          </p>

          <h2>Changing your mind</h2>
          <p>
            Use <CookieSettingsLink /> in the footer, or at the bottom of the sidebar on lesson pages, to change your
            choice at any time. Declining after accepting stops the counting and removes the Google Analytics cookies
            from this site.
          </p>

          <h2>Hosting and other services</h2>
          <ul>
            <li>
              The site and, when you sign in, the login API and progress database are delivered by Cloudflare. Like
              any host, Cloudflare handles technical request data, such as your IP address, to serve pages and protect
              against abuse, under its own privacy policy.
            </li>
            <li>
              Fonts are loaded from Google Fonts, so your browser contacts Google to fetch them when a page opens.
              This happens whether or not you accept analytics.
            </li>
            <li>
              The share buttons are plain links. WhatsApp, LinkedIn, X or Facebook are contacted only if you click one.
            </li>
          </ul>

          <h2>Questions</h2>
          <p>
            Ask on WhatsApp: see <Link to="/about#contact">the contact section of the About page</Link>.
            Back to <Link to="/">the home page</Link>.
          </p>
        </div>
      </section>
    </main>
  );
}
