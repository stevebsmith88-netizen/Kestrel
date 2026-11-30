// The Ontario Legislative Building at Queen's Park, Toronto, drawn flat in the brand's skyline tones (Steve, 30th November 2026: the
// building in Rush's Moving Pictures cover photo; the building only, never the album cover). Our own drawing from a public landmark.
// QUEENS_PARK(g) returns SVG with the ground at y = g; the top of the right tower's dome (where the kestrel perches) is at QP_PERCH(g).
const W = "#EADBC2", D = "#DCC6A2", R = "#C9AE86", K = "#B89A72";
const arch = (x, y, w, h, fill) => `<path d="M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h} Z" fill="${fill}"/>`;
const tower = (x, g, finial = true) => `<rect x="${x}" y="${g - 440}" width="150" height="440" fill="${W}"/>
  <rect x="${x - 8}" y="${g - 450}" width="166" height="16" fill="${D}"/>
  <path d="M${x - 4} ${g - 450} Q${x + 75} ${g - 560} ${x + 154} ${g - 450} Z" fill="${R}"/>
  ${finial ? `<rect x="${x + 70}" y="${g - 600}" width="10" height="56" fill="${K}"/><circle cx="${x + 75}" cy="${g - 604}" r="9" fill="${K}"/>` : ""}
  ${arch(x + 30, g - 400, 36, 80, D)}${arch(x + 84, g - 400, 36, 80, D)}${arch(x + 30, g - 270, 36, 80, D)}${arch(x + 84, g - 270, 36, 80, D)}
  <circle cx="${x + 75}" cy="${g - 140}" r="26" fill="none" stroke="${D}" stroke-width="8"/>`;
export const QUEENS_PARK = (g) => `<g>
  <rect x="-20" y="${g - 300}" width="150" height="300" fill="${W}"/><rect x="790" y="${g - 300}" width="320" height="300" fill="${W}"/>
  ${[0, 1].map((i) => arch(10 + i * 60, g - 250, 34, 70, D)).join("")}${[0, 1, 2, 3].map((i) => arch(830 + i * 62, g - 250, 34, 70, D)).join("")}
  <rect x="250" y="${g - 380}" width="410" height="380" fill="${W}"/>
  <path d="M236 ${g - 380} L455 ${g - 540} L674 ${g - 380} Z" fill="${R}"/>
  <path d="M410 ${g - 470} h90 v-36 a45 45 0 0 0 -90 0 Z" fill="${D}"/>
  ${[0, 1, 2].map((i) => arch(292 + i * 118, g - 330, 90, 120, D)).join("")}
  <rect x="250" y="${g - 190}" width="410" height="14" fill="${D}"/>
  ${[0, 1, 2].map((i) => arch(300 + i * 108, g - 160, 92, 160, K)).join("")}
  ${tower(110, g)}${tower(640, g, false)}</g>`;
export const QP_PERCH = (g) => [715, g - 503]; // the top of the right tower's dome, where the kestrel stands
