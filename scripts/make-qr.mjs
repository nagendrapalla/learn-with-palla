// Draws QR codes shown on the About page under public/brand/.
// Run `node scripts/make-qr.mjs` if the WhatsApp number or UPI ID changes.
// Codes are drawn locally; nothing is sent anywhere.

import fs from "node:fs";
import QRCode from "qrcode";

const WHATSAPP_NUMBER = "919030541768"; // +91 90305 41768, international format without +
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}`;
const UPI_ID = "nagpalla28@ybl";
const UPI_LINK = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent("Learn With Palla")}&cu=INR&tn=${encodeURIComponent("Keep Learn With Palla free")}`;

const options = {
  type: "svg",
  errorCorrectionLevel: "M",
  margin: 2,
  color: { dark: "#011229", light: "#FFFFFF" },
};

const whatsappSvg = await QRCode.toString(WHATSAPP_LINK, options);
fs.writeFileSync("public/brand/whatsapp-qr.svg", whatsappSvg);
console.log(`Wrote public/brand/whatsapp-qr.svg for ${WHATSAPP_LINK}`);

const upiSvg = await QRCode.toString(UPI_LINK, options);
fs.writeFileSync("public/brand/upi-qr.svg", upiSvg);
console.log(`Wrote public/brand/upi-qr.svg for ${UPI_LINK}`);
