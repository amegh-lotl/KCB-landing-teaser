/* ---- EDIT HERE ---- */
export const WHATSAPP_NUMBER = "919650066820"; // country code + number, digits only
export const READY_MESSAGE = "Hi, please notify me about the new KUKA HOME launch.";
/* ------------------- */

export const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(READY_MESSAGE)}`;

// The QR code is a fixed picture of this number. It is hidden if the number changes.
export const QR_NUMBER = "919650066820";
export const DISPLAY_NUMBER = WHATSAPP_NUMBER === QR_NUMBER ? "+91 96500 66820" : `+${WHATSAPP_NUMBER}`;
