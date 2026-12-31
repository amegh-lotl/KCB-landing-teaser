import { WHATSAPP_LINK, WHATSAPP_NUMBER, QR_NUMBER, DISPLAY_NUMBER } from "../config.js";
import WhatsAppButton from "./WhatsAppButton.jsx";
import QrCode from "./QrCode.jsx";

export default function LastCall() {
  return (
    <section className="last">
      <div>
        <h2>Be the first <em>to see inside.</em></h2>
        <WhatsAppButton />
        <p>
          Or message us at <a href={WHATSAPP_LINK} target="_blank" rel="noopener">{DISPLAY_NUMBER}</a>. By sending the message, you agree to get launch updates from KUKA by Arterio on WhatsApp.
        </p>
      </div>
      {WHATSAPP_NUMBER === QR_NUMBER && (
        <div className="qr">
          <QrCode />
          <p>On a computer? Scan this with your phone.</p>
        </div>
      )}
    </section>
  );
}
