import { WHATSAPP_LINK } from "../config.js";

export default function WhatsAppButton() {
  return (
    <a className="btn" href={WHATSAPP_LINK} target="_blank" rel="noopener">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.7-5.2A8.5 8.5 0 1 1 21 11.5z" />
      </svg>
      Notify me on WhatsApp
    </a>
  );
}
