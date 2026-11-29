import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { newsletterUrl } from "../lib/curriculum.js";
import { TOPICS } from "../lib/topics.js";
import { aboutSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

// The WhatsApp number people can message, and the link the QR code on this page opens (public/brand/whatsapp-qr.svg,
// drawn by scripts/make-qr.mjs). Change both together if the number changes.
const WHATSAPP_NUMBER = "+91 90305 41768";
const WHATSAPP_LINK = "https://wa.me/919030541768";

// Supporters send a UPI payment to this mobile number (the same number as WhatsApp). It is optional, and nothing on the
// site changes whether anyone pays. A UPI QR code would need the full UPI ID, which depends on the bank or app.
const SUPPORT_NUMBER = "9030541768";

function CopyNumber() {
  const [state, setState] = useState("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_NUMBER);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  };
  return (
    <button type="button" className="btn btn-outline" onClick={copy} aria-live="polite">
      {state === "copied" ? "Copied" : state === "failed" ? "Select and copy it" : "Copy number"}
    </button>
  );
}

const principles = [
  ["gift", "Free for everyone", "No fees and nothing to unlock. Your progress stays in your own browser, or sync it across devices with an optional free account."],
  ["check", "Examples that really run", "Code is run automatically, and the output a lesson shows comes from a real run, never a guess."],
  ["layers", "In order, in depth", "Courses are planned as a whole, so each one builds on the last and nothing is taught twice."],
  ["target", "Practice over theory", "Every module has exercises, a project and interview questions, so you can use what you learn."],
];

export default function About() {
  useSeo(aboutSeo());
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }));
  }, [hash]);

  return (
    <main>
      <section className="page-hero about-hero">
        <div className="container about-hero-grid">
          <span className="about-avatar" aria-hidden="true">NP</span>
          <div>
            <span className="kicker kicker-light">About me</span>
            <h1>Hi, I'm Nagendra Palla.</h1>
            <p>
              I write the courses on Learn With Palla, from a first program to production AI systems.
              My aim is simple: teach software and AI in order, in plain words, with practice you can run yourself.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#contact">Talk to me on WhatsApp <Icon name="arrow" /></a>
              <Link className="btn btn-outline-light" to="/courses">Browse the courses</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="container about-grid">
          <div className="about-copy">
            <span className="kicker">Why this site exists</span>
            <h2>One place to learn software and AI, properly.</h2>
            <p>
              Learning to build software, and now AI systems, usually means stitching together scattered
              tutorials. Each one teaches a piece, few explain how the pieces fit, and many show examples
              that were never run.
            </p>
            <p>
              Learn With Palla is my answer: a single place where programming, software architecture and
              AI engineering are taught as connected courses. Lessons are short, the practice is hands-on,
              and the courses are free. You can start with any course and go as deep as you like.
            </p>
            <div className="card-actions">
              {TOPICS.map((topic) => (
                <Link className="chip" to={`/courses?topic=${topic.key}`} key={topic.key}>{topic.label}</Link>
              ))}
            </div>
          </div>
          <ul className="principles">
            {principles.map(([icon, title, text]) => (
              <li key={title}><Icon name={icon} /><div><h3>{title}</h3><p>{text}</p></div></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band band-soft" id="contact" aria-labelledby="contact-heading">
        <div className="container contact">
          <div className="contact-copy">
            <span className="kicker">Talk to me</span>
            <h2 id="contact-heading">Questions, ideas or feedback? Chat on WhatsApp.</h2>
            <p>
              Stuck on a lesson, unsure which course to take, or want a topic added? Scan the code with your
              phone, or use the button, to start a chat. Messages about learning on this site are always welcome.
            </p>
            <ul className="contact-list">
              <li><Icon name="mail" /><span>WhatsApp: <b>{WHATSAPP_NUMBER}</b></span></li>
              <li><Icon name="book" /><span>Weekly software architecture notes: <a href={newsletterUrl} target="_blank" rel="noopener noreferrer">Architect's Notebook</a></span></li>
            </ul>
            <a className="btn btn-primary" href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">
              Open WhatsApp <Icon name="external" />
            </a>
            <p className="contact-note">
              Chatting on WhatsApp shares your phone number with me. Nothing you do on this site is ever shared:
              your progress stays in your browser.
            </p>
          </div>
          <figure className="qr-card">
            <img src="/brand/whatsapp-qr.svg" alt={`QR code that opens a WhatsApp chat with ${WHATSAPP_NUMBER}`} width="220" height="220" />
            <figcaption>
              <b>Scan to chat on WhatsApp</b>
              <span>Point your phone's camera at the code</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="band" id="support" aria-labelledby="support-heading">
        <div className="container support">
          <div className="support-copy">
            <span className="kicker">Support this site</span>
            <h2 id="support-heading">Every course stays free. If it helped you, you can say thanks.</h2>
            <p>
              Nothing here is locked, and nothing changes whether you give or not. If a course helped you and you
              would like to chip in, any small amount helps cover the domain and the time it takes to write and check the courses.
            </p>
            <p>
              Prefer not to send money? That is just as good. Share a course with a friend, send feedback, or suggest a topic on
              WhatsApp. They all help more people find the site.
            </p>
          </div>
          <div className="support-card">
            <span className="kicker">Send by UPI to my mobile number</span>
            <strong className="support-number">+91 {SUPPORT_NUMBER.slice(0, 5)} {SUPPORT_NUMBER.slice(5)}</strong>
            <CopyNumber />
            <ol>
              <li>Open any UPI app on your phone.</li>
              <li>Choose “Pay to phone number”.</li>
              <li>Enter the number, check that the name shown is right, and send any amount.</li>
            </ol>
            <small>Optional, and thank you.</small>
          </div>
        </div>
      </section>
    </main>
  );
}
