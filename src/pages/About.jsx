import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { ANALYST_COURSES_PATH, COURSES_PATH } from "../lib/roles.js";
import { aboutSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

const WHATSAPP_NUMBER = "+91 90305 41768";
const WHATSAPP_LINK = "https://wa.me/919030541768";
const UPI_ID = "nagpalla28@ybl";

function CopyUpi() {
  const [state, setState] = useState("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  };
  return (
    <button type="button" className="ab-btn ab-btn-ghost-ink" onClick={copy} aria-live="polite">
      {state === "copied" ? "Copied" : state === "failed" ? "Select and copy it" : "Copy UPI ID"}
    </button>
  );
}

const REASONS = [
  {
    title: "Tutorials rarely connect",
    text: "Becoming job-ready meant stitching tips that never formed a path. One video taught a tool. Another showed a trick. Few explained how the pieces fit into real work.",
  },
  {
    title: "Examples should actually run",
    text: "Too many lessons look polished until you try them. Here every example is written to be practised on your own computer — spreadsheets, SQL, or Python you can keep.",
  },
  {
    title: "Skill without a paywall",
    text: "Learn With Palla stays free on purpose. No plans, no unlocks, no premium track. The courses are a gift back to students, career switchers, and anyone who wants the craft.",
  },
];

const PROMISES = [
  {
    icon: "infinity",
    title: "Free for life",
    text: "No fees, no unlocks, no “premium track” waiting behind a button.",
  },
  {
    icon: "target",
    title: "Practice first",
    text: "Short reads, then most of the time on real data with your own tools.",
  },
  {
    icon: "user",
    title: "Anonymous by design",
    text: "The work is the face of the site — not a personal brand campaign.",
  },
];

const OPEN_NOW = [
  { label: "Analytics Foundations", detail: "Metrics, Excel, clear insights" },
  { label: "SQL for Data Analysts", detail: "PostgreSQL, MySQL, Oracle" },
  { label: "Python for AI", detail: "Analyst Python on your machine" },
];

function AboutArt() {
  return (
    <div className="ab-art" aria-hidden="true">
      <div className="ab-panel">
        <div className="ab-panel-bar">
          <span className="ab-panel-dots" />
          <span>learn-with-palla</span>
        </div>
        <p className="ab-panel-kicker">The deal</p>
        <p className="ab-panel-price">
          <b>₹0</b>
          <span>forever</span>
        </p>
        <ul className="ab-panel-list">
          <li>
            <Icon name="check" /> Short lessons
          </li>
          <li>
            <Icon name="check" /> Hands-on practice
          </li>
          <li>
            <Icon name="check" /> No paywall
          </li>
        </ul>
        <p className="ab-panel-note">Open now for data analysts. More roles next.</p>
      </div>
      <aside className="ab-float ab-float-a">
        <span>Open</span>
        <b>3</b>
        <small>live courses</small>
      </aside>
      <aside className="ab-float ab-float-b">
        <span>Path</span>
        <b>1</b>
        <small>analyst route</small>
      </aside>
    </div>
  );
}

export default function About() {
  useSeo(aboutSeo());
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }));
  }, [hash]);

  return (
    <main className="ab">
      <section className="ab-hero">
        <div className="container ab-hero-grid">
          <div className="ab-hero-copy">
            <nav className="ab-crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">About</span>
            </nav>
            <p className="ab-brand">Learn With Palla</p>
            <h1>
              A free school that <em>chose</em> to stay free
            </h1>
            <p className="ab-lede">
              Practice-led paths for people who want real skill — starting with data analysts. No fees, ever.
            </p>
            <div className="ab-actions">
              <a className="ab-btn ab-btn-primary" href="#support">
                Help keep it running <Icon name="gift" />
              </a>
              <Link className="ab-btn ab-btn-ghost" to={ANALYST_COURSES_PATH}>
                Start as a data analyst
              </Link>
            </div>
          </div>
          <AboutArt />
        </div>
      </section>

      <section className="ab-strip" aria-label="About at a glance">
        <div className="container">
          <ul className="ab-strip-grid">
            <li>
              <b>Free</b>
              <span>for every learner</span>
            </li>
            <li>
              <b>80%</b>
              <span>hands-on practice</span>
            </li>
            <li>
              <b>3</b>
              <span>analyst courses open</span>
            </li>
            <li>
              <b>0</b>
              <span>paywalls, forever</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="ab-sec" aria-labelledby="why-heading">
        <div className="container">
          <header className="ab-sec-head">
            <span className="ab-kicker">Why it exists</span>
            <h2 id="why-heading">Built for learners who were tired of scattered tips</h2>
          </header>
          <ol className="ab-reasons">
            {REASONS.map((item, index) => (
              <li key={item.title}>
                <span className="ab-reason-no" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ab-sec ab-soft lp-geo lp-geo-arcs" aria-labelledby="open-heading">
        <div className="container ab-open-grid">
          <header className="ab-sec-head">
            <span className="ab-kicker">Open today</span>
            <h2 id="open-heading">The data analyst path is live</h2>
            <p>
              Metrics and Excel first, then SQL and Python — in order, with projects you can show. More roles come
              later on the same free model.
            </p>
            <div className="ab-actions">
              <Link className="ab-btn ab-btn-primary" to={ANALYST_COURSES_PATH}>
                See the analyst route <Icon name="arrow" />
              </Link>
              <Link className="ab-btn ab-btn-ghost-ink" to={COURSES_PATH}>
                All roles
              </Link>
            </div>
          </header>
          <ul className="ab-open-list">
            {OPEN_NOW.map((item, index) => (
              <li key={item.label}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <b>{item.label}</b>
                  <small>{item.detail}</small>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ab-sec" aria-labelledby="promise-heading">
        <div className="container">
          <header className="ab-sec-head">
            <span className="ab-kicker">The promise</span>
            <h2 id="promise-heading">What never changes here</h2>
          </header>
          <ul className="ab-promises">
            {PROMISES.map((item) => (
              <li key={item.title}>
                <span className="ab-promise-mark" aria-hidden="true">
                  <Icon name={item.icon} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ab-sec ab-support lp-geo lp-geo-arcs" id="support" aria-labelledby="support-heading">
        <div className="container ab-support-grid">
          <div className="ab-support-copy">
            <span className="ab-kicker">Keep the lights on</span>
            <h2 id="support-heading">Optional support. Never required.</h2>
            <p>
              Hosting, domains and the time to write and check courses still cost something. If a lesson helped you
              and you want to chip in, any amount through UPI helps keep Learn With Palla free for the next learner.
            </p>
            <p>
              Prefer not to send money? That is just as good. Share a course, send feedback, or tell a friend.
            </p>
            <div className="ab-upi-meta">
              <span className="ab-kicker">UPI ID</span>
              <strong className="ab-upi-id">{UPI_ID}</strong>
              <CopyUpi />
            </div>
          </div>
          <figure className="ab-qr">
            <img
              src="/brand/upi-qr.svg"
              alt={`UPI QR code for donations to ${UPI_ID}`}
              width="240"
              height="240"
            />
            <figcaption>
              <b>Scan to donate with UPI</b>
              <span>Any UPI app · any amount · optional</span>
            </figcaption>
            <ol>
              <li>Open Google Pay, PhonePe, Paytm or any UPI app.</li>
              <li>
                Scan this code, or pay to <b>{UPI_ID}</b>.
              </li>
              <li>Send whatever feels right. Thank you.</li>
            </ol>
          </figure>
        </div>
      </section>

      <section className="ab-sec ab-contact" id="contact" aria-labelledby="contact-heading">
        <div className="container ab-contact-grid">
          <div className="ab-contact-copy">
            <span className="ab-kicker">Contact</span>
            <h2 id="contact-heading">Questions and ideas are welcome</h2>
            <p>
              Stuck on a lesson, unsure which course to take, or want a topic added? Message on WhatsApp. Learning
              questions are always welcome — and nothing you do on this site is shared with that chat.
            </p>
            <p className="ab-contact-line">
              <Icon name="mail" />
              WhatsApp: <b>{WHATSAPP_NUMBER}</b>
            </p>
            <a className="ab-btn ab-btn-primary" href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">
              Open WhatsApp <Icon name="external" />
            </a>
          </div>
          <figure className="ab-qr">
            <img
              src="/brand/whatsapp-qr.svg"
              alt={`QR code that opens a WhatsApp chat with ${WHATSAPP_NUMBER}`}
              width="220"
              height="220"
            />
            <figcaption>
              <b>Scan to chat on WhatsApp</b>
              <span>Point your phone&apos;s camera at the code</span>
            </figcaption>
          </figure>
        </div>
      </section>
    </main>
  );
}
