import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { ANALYST_COURSES_PATH } from "../lib/roles.js";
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
    <button type="button" className="btn btn-outline" onClick={copy} aria-live="polite">
      {state === "copied" ? "Copied" : state === "failed" ? "Select and copy it" : "Copy UPI ID"}
    </button>
  );
}

const chapters = [
  {
    kicker: "Chapter one",
    title: "Learning was scattered.",
    text: "Becoming job-ready in software meant stitching together tutorials that never quite connected. One taught a tool. Another showed a tip. Few explained how the pieces fit into real work, and many showed examples that were never run.",
  },
  {
    kicker: "Chapter two",
    title: "So this portal was built quietly.",
    text: "Learn With Palla is an anonymous project for software learners of many kinds. It starts with the data analyst path — short lessons, hands-on practice, courses you can run yourself. Later it grows to software engineers, data engineers and architects. No face on the homepage. Just the craft.",
  },
  {
    kicker: "Chapter three",
    title: "And it stays free, on purpose.",
    text: "Nothing is locked. Nothing is sold. There are no plans, no upsells, and no fee for any learner, ever. The courses are a gift back to society — for students, career switchers, and anyone who wants the skill without a paywall.",
  },
];

// Free paths leave an open book and reach learners across software roles.
const GIFTS = [
  { label: "Data Analyst", style: { "--x": "4%", "--d": "0s" } },
  { label: "Software Engineer", style: { "--x": "28%", "--d": "1s" } },
  { label: "Data Engineer", style: { "--x": "54%", "--d": "2s" } },
  { label: "Architect", style: { "--x": "74%", "--d": "3s" } },
];

const LEARNERS = [
  { role: "Analyst", note: "Open now" },
  { role: "Engineer", note: "Coming next" },
  { role: "Architect", note: "On the map" },
];

function AboutArt() {
  return (
    <div className="about-gift" aria-hidden="true">
      <div className="about-gift-source">
        <span className="about-gift-price">₹0</span>
        <div className="about-gift-book">
          <span className="about-gift-page is-left" />
          <span className="about-gift-page is-right" />
          <span className="about-gift-spine" />
        </div>
        <p>Free paths for software learners</p>
      </div>

      <div className="about-gift-stream">
        {GIFTS.map((item) => (
          <span className="about-gift-card" style={item.style} key={item.label}>
            <b>FREE</b>
            {item.label}
          </span>
        ))}
      </div>

      <div className="about-gift-learners">
        {LEARNERS.map((learner) => (
          <div className="about-gift-learner" key={learner.role}>
            <span className="about-gift-avatar">
              <Icon name="user" />
            </span>
            <strong className="about-gift-role">{learner.role}</strong>
            <span className="about-gift-catch">{learner.note}</span>
          </div>
        ))}
      </div>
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
    <main className="about-story">
      <section className="about-story-hero">
        <div className="container about-story-hero-grid">
          <div className="about-story-hero-copy">
            <p className="about-story-brand">Learn With Palla</p>
            <h1>A free school that chose to stay free.</h1>
            <p className="about-story-lead">
              Free learning for software learners — starting with data analysts, later for engineers and architects. No fees, ever.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#support">
                Help keep it running <Icon name="gift" />
              </a>
              <Link className="btn btn-outline-light" to={ANALYST_COURSES_PATH}>
                Start as a data analyst
              </Link>
            </div>
          </div>
          <AboutArt />
        </div>
      </section>

      <section className="band about-story-band" aria-labelledby="story-heading">
        <div className="container">
          <div className="about-story-intro">
            <span className="kicker">The story</span>
            <h2 id="story-heading">Why this portal exists</h2>
          </div>
          <ol className="about-chapters">
            {chapters.map((chapter, index) => (
              <li key={chapter.title} className="about-chapter" style={{ "--chapter-i": index }}>
                <span className="about-chapter-kicker">{chapter.kicker}</span>
                <h3>{chapter.title}</h3>
                <p>{chapter.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band band-soft about-promise" aria-labelledby="promise-heading">
        <div className="container about-promise-grid">
          <div>
            <span className="kicker">The promise</span>
            <h2 id="promise-heading">What never changes here</h2>
            <p>
              Today the open door is the data analyst path. Tomorrow it widens to software engineers, data
              engineers and architects — still free, still practice-first, still anonymous.
            </p>
          </div>
          <ul className="about-promise-list">
            <li>
              <Icon name="infinity" />
              <div>
                <h3>Free for life</h3>
                <p>No fees, no unlocks, no “premium track” waiting behind a button.</p>
              </div>
            </li>
            <li>
              <Icon name="user" />
              <div>
                <h3>Anonymous by design</h3>
                <p>The work matters more than a name. The portal is the face — not a personal brand.</p>
              </div>
            </li>
            <li>
              <Icon name="gift" />
              <div>
                <h3>A gift to society</h3>
                <p>If it helps one person get hired or learn with dignity, it has done its job.</p>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <section className="band about-support-band" id="support" aria-labelledby="support-heading">
        <div className="container about-support">
          <div className="about-support-copy">
            <span className="kicker">Keep the lights on</span>
            <h2 id="support-heading">Optional support. Never required.</h2>
            <p>
              Hosting, domains and the time it takes to write and check courses still cost something.
              If a lesson helped you and you want to chip in, any amount through UPI helps keep Learn With
              Palla free for the next learner.
            </p>
            <p>
              Prefer not to send money? That is just as good. Share a course, send feedback, or tell a friend.
              Generosity has more than one shape.
            </p>
            <div className="about-upi-meta">
              <span className="kicker">UPI ID</span>
              <strong className="about-upi-id">{UPI_ID}</strong>
              <CopyUpi />
            </div>
          </div>
          <figure className="qr-card about-upi-card">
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
            <ol className="about-upi-steps">
              <li>Open Google Pay, PhonePe, Paytm or any UPI app.</li>
              <li>Scan this code, or pay to <b>{UPI_ID}</b>.</li>
              <li>Send whatever feels right. Thank you.</li>
            </ol>
          </figure>
        </div>
      </section>

      <section className="band band-soft" id="contact" aria-labelledby="contact-heading">
        <div className="container contact about-contact">
          <div className="contact-copy">
            <span className="kicker">Still reading?</span>
            <h2 id="contact-heading">Questions and ideas are welcome.</h2>
            <p>
              Stuck on a lesson, unsure which course to take, or want a topic added? Message on WhatsApp.
              Learning questions are always welcome — and nothing you do on this site is shared with that chat.
            </p>
            <ul className="contact-list">
              <li>
                <Icon name="mail" />
                <span>
                  WhatsApp: <b>{WHATSAPP_NUMBER}</b>
                </span>
              </li>
            </ul>
            <a className="btn btn-primary" href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">
              Open WhatsApp <Icon name="external" />
            </a>
          </div>
          <figure className="qr-card">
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
