import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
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
  ["Free", "No fees and nothing to unlock. Your progress stays in your own browser."],
  ["Run, not guessed", "Code is run, and the output a lesson shows comes from a real run."],
  ["In order", "Courses are planned as one route, so each builds on the last and nothing is taught twice."],
  ["80% practice", "Short explanations, then exercises, a project and interview questions."],
];

export default function About() {
  useSeo(aboutSeo());
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }));
  }, [hash]);

  return (
    <main>
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">About</p>
          <h1>Hi, I'm Nagendra Palla.</h1>
          <p className="lede">
            I write every course on this site. The aim is simple: get you job-ready as a data analyst,
            in plain words, with practice you can run yourself.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <h2>Why this site exists.</h2>
          <div className="prose-min">
            <p>
              Learning data analysis, and now AI-assisted analysis, usually means stitching together scattered
              tutorials. Each one teaches a piece, few explain how the pieces fit, and many show examples that were never run.
            </p>
            <p>
              Learn With Palla is one route instead: Excel, SQL, Python, Power BI, forecasting, domain skills and AI,
              taught in order, about 80% hands-on, and free.
            </p>
            <p><Link className="text-link" to="/courses">See the courses</Link></p>
          </div>
        </div>
      </section>

      <section className="section section-line">
        <div className="container split">
          <h2>How it is built.</h2>
          <ul className="plain-list">
            {principles.map(([title, text]) => (
              <li key={title}><b>{title}</b><span>{text}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section-line" id="contact" aria-labelledby="contact-heading">
        <div className="container split">
          <h2 id="contact-heading">Say hello.</h2>
          <div className="contact-min">
            <div className="prose-min">
              <p>
                Stuck on a lesson, unsure which course to take, or want a topic added? Chat on WhatsApp:
                <b> {WHATSAPP_NUMBER}</b>. Scan the code, or use the button.
              </p>
              <p>
                <a className="btn btn-primary" href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">
                  Open WhatsApp <Icon name="external" />
                </a>
              </p>
              <p className="note">Chatting on WhatsApp shares your phone number with me. Nothing you do on this site is shared: your progress stays in your browser.</p>
            </div>
            <img className="qr" src="/brand/whatsapp-qr.svg" alt={`QR code that opens a WhatsApp chat with ${WHATSAPP_NUMBER}`} width="160" height="160" />
          </div>
        </div>
      </section>

      <section className="section section-line" id="support" aria-labelledby="support-heading">
        <div className="container split">
          <h2 id="support-heading">Support the site.</h2>
          <div className="prose-min">
            <p>
              Every course stays free, and nothing changes whether you give or not. If a course helped and you would like to chip in,
              any small amount helps cover the domain and the time it takes to write and check the courses. Sharing a course with a friend helps just as much.
            </p>
            <p>
              Send by UPI to my mobile number: <b>+91 {SUPPORT_NUMBER.slice(0, 5)} {SUPPORT_NUMBER.slice(5)}</b> (choose “Pay to phone number” and check the name shown).
            </p>
            <p><CopyNumber /></p>
          </div>
        </div>
      </section>
    </main>
  );
}
