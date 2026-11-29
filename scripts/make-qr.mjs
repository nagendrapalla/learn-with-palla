// Draws the WhatsApp QR code shown on the About page: public/brand/whatsapp-qr.svg.
// It encodes a wa.me link, so scanning it opens a chat with the number below. The code is drawn locally,
// and nothing is sent anywhere. Run `node scripts/make-qr.mjs` only if the number changes.

import fs from "node:fs";
import QRCode from "qrcode";

const number = "919030541768"; // +91 90305 41768, in international format without the plus sign
const link = `https://wa.me/${number}`;

const svg = await QRCode.toString(link, { type: "svg", errorCorrectionLevel: "M", margin: 2, color: { dark: "#011229", light: "#FFFFFF" } });
fs.writeFileSync("public/brand/whatsapp-qr.svg", svg);
console.log(`Wrote public/brand/whatsapp-qr.svg for ${link}`);
