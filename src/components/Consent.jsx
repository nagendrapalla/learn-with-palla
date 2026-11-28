import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { openConsentSettings, setConsent, useConsent } from "../lib/analytics.js";

// Asks before Google Analytics is allowed to set cookies. Accept and Decline look the same on purpose:
// declining is as easy as accepting. Nothing is requested from Google until the visitor accepts.
export function ConsentBanner() {
  const { consent, bannerVisible } = useConsent();
  const ref = useRef(null);
  const asked = useRef(false);

  // When the banner is reopened from "Cookie settings", move focus to it.
  useEffect(() => {
    if (bannerVisible && consent !== null && asked.current) ref.current?.focus();
    if (bannerVisible) asked.current = true;
  }, [bannerVisible, consent]);

  if (!bannerVisible) return null;
  return (
    <section className="consent" role="dialog" aria-modal="false" aria-labelledby="consent-title" aria-describedby="consent-text" tabIndex={-1} ref={ref}>
      <h2 id="consent-title">Cookies and analytics</h2>
      <p id="consent-text">
        We would like to use Google Analytics cookies to count visits and see which lessons are read. Nothing is set
        and nothing is sent to Google unless you accept. See the <Link to="/privacy">privacy page</Link>.
      </p>
      <div className="consent-actions">
        <button type="button" className="btn btn-primary" onClick={() => setConsent("granted")}>Accept</button>
        <button type="button" className="btn btn-outline" onClick={() => setConsent("denied")}>Decline</button>
      </div>
    </section>
  );
}

// A small link that reopens the banner, for footers and sidebars.
export function CookieSettingsLink({ className = "link-button" }) {
  return (
    <button type="button" className={className} onClick={openConsentSettings}>
      Cookie settings
    </button>
  );
}
