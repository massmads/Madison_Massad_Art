/**
 * ARTWORKS DATA REPOSITORY — MAIN PORTFOLIO
 * ==============================================================================
 * To update this portfolio with your own artwork:
 * 1. Place your high-resolution images in an 'images/' or 'assets/' folder.
 * 2. Replace the 'src' paths below with your image filenames (e.g., "images/plate-01.jpg").
 * 3. Update title, year, medium, dimensions, series, marginalia, and colors.
 * 4. Set 'featured: true' for pieces you want to highlight on the Index Curated Scroll.
 * ==============================================================================
 */

// Helper to generate elegant, self-contained fine art print SVGs (archival paper, plate bevel, intaglio lines)
function createPrintSVG(width, height, title, motifType, paperTone = "#EAE0D5", plateTone = "#DFD5C8", inkTone = "#0A0908") {
  const plateX = Math.round(width * 0.1);
  const plateY = Math.round(height * 0.1);
  const plateW = Math.round(width * 0.8);
  const plateH = Math.round(height * 0.8);
  
  let motifMarkup = "";
  if (motifType === "table") {
    motifMarkup = `
      <!-- Intaglio plate mark contour -->
      <path d="M ${plateX + 40} ${plateY + plateH * 0.65} L ${plateX + plateW - 40} ${plateY + plateH * 0.65}" stroke="${inkTone}" stroke-width="1.5" opacity="0.85" />
      <path d="M ${plateX + 70} ${plateY + plateH * 0.65} L ${plateX + plateW * 0.45} ${plateY + plateH * 0.35} L ${plateX + plateW * 0.85} ${plateY + plateH * 0.35} L ${plateX + plateW - 40} ${plateY + plateH * 0.65}" stroke="${inkTone}" stroke-width="1" fill="none" opacity="0.6" stroke-dasharray="2 1" />
      <!-- Chair & heirloom silhouette linework -->
      <path d="M ${plateX + 110} ${plateY + plateH * 0.3} L ${plateX + 110} ${plateY + plateH * 0.8} M ${plateX + 130} ${plateY + plateH * 0.3} L ${plateX + 130} ${plateY + plateH * 0.8}" stroke="${inkTone}" stroke-width="1.2" opacity="0.75" />
      <!-- Fine crosshatch shadows -->
      <path d="M ${plateX + 80} ${plateY + plateH * 0.65} l 40 40 M ${plateX + 90} ${plateY + plateH * 0.65} l 40 40 M ${plateX + 100} ${plateY + plateH * 0.65} l 40 40 M ${plateX + 110} ${plateY + plateH * 0.65} l 40 40" stroke="${inkTone}" stroke-width="0.8" opacity="0.5" />
      <circle cx="${plateX + plateW * 0.52}" cy="${plateY + plateH * 0.52}" r="32" stroke="${inkTone}" stroke-width="1" fill="none" opacity="0.7" />
      <path d="M ${plateX + plateW * 0.48} ${plateY + plateH * 0.52} L ${plateX + plateW * 0.56} ${plateY + plateH * 0.52}" stroke="${inkTone}" stroke-width="1" opacity="0.6" />
    `;
  } else if (motifType === "portrait") {
    motifMarkup = `
      <!-- Soft ground etching contour of profile -->
      <path d="M ${plateX + plateW * 0.45} ${plateY + plateH * 0.28} Q ${plateX + plateW * 0.62} ${plateY + plateH * 0.32} ${plateX + plateW * 0.58} ${plateY + plateH * 0.48} Q ${plateX + plateW * 0.65} ${plateY + plateH * 0.52} ${plateX + plateW * 0.52} ${plateY + plateH * 0.68} Q ${plateX + plateW * 0.45} ${plateY + plateH * 0.78} ${plateX + plateW * 0.32} ${plateY + plateH * 0.82}" stroke="${inkTone}" stroke-width="1.8" fill="none" opacity="0.85" />
      <!-- Delicate facial contour & aquatint veil -->
      <path d="M ${plateX + plateW * 0.48} ${plateY + plateH * 0.36} Q ${plateX + plateW * 0.42} ${plateY + plateH * 0.44} ${plateX + plateW * 0.45} ${plateY + plateH * 0.52}" stroke="${inkTone}" stroke-width="0.9" fill="none" opacity="0.6" />
      <ellipse cx="${plateX + plateW * 0.5}" cy="${plateY + plateH * 0.5}" rx="${plateW * 0.28}" ry="${plateH * 0.35}" stroke="${inkTone}" stroke-width="0.6" stroke-dasharray="3 3" fill="none" opacity="0.35" />
      <!-- Atmospheric ghost hatchings -->
      <path d="M ${plateX + plateW * 0.25} ${plateY + plateH * 0.2} L ${plateX + plateW * 0.35} ${plateY + plateH * 0.32} M ${plateX + plateW * 0.28} ${plateY + plateH * 0.2} L ${plateX + plateW * 0.38} ${plateY + plateH * 0.32}" stroke="${inkTone}" stroke-width="0.7" opacity="0.4" />
    `;
  } else if (motifType === "linen") {
    motifMarkup = `
      <!-- Weave and fabric fold lines -->
      <path d="M ${plateX + 30} ${plateY + plateH * 0.2} Q ${plateX + plateW * 0.5} ${plateY + plateH * 0.35} ${plateX + plateW - 30} ${plateY + plateH * 0.18}" stroke="${inkTone}" stroke-width="1.6" fill="none" opacity="0.8" />
      <path d="M ${plateX + 40} ${plateY + plateH * 0.38} Q ${plateX + plateW * 0.45} ${plateY + plateH * 0.55} ${plateX + plateW - 40} ${plateY + plateH * 0.35}" stroke="${inkTone}" stroke-width="1.3" fill="none" opacity="0.75" />
      <path d="M ${plateX + 50} ${plateY + plateH * 0.55} Q ${plateX + plateW * 0.52} ${plateY + plateH * 0.72} ${plateX + plateW - 50} ${plateY + plateH * 0.52}" stroke="${inkTone}" stroke-width="1.1" fill="none" opacity="0.7" />
      <!-- Thread-like vertical drypoint lines -->
      <path d="M ${plateX + plateW * 0.3} ${plateY + plateH * 0.2} L ${plateX + plateW * 0.32} ${plateY + plateH * 0.75} M ${plateX + plateW * 0.5} ${plateY + plateH * 0.25} L ${plateX + plateW * 0.52} ${plateY + plateH * 0.8} M ${plateX + plateW * 0.7} ${plateY + plateH * 0.22} L ${plateX + plateW * 0.68} ${plateY + plateH * 0.72}" stroke="${inkTone}" stroke-width="0.7" stroke-dasharray="4 2" opacity="0.45" />
    `;
  } else if (motifType === "hands") {
    motifMarkup = `
      <!-- Interlocking fingers / ancestral gesture -->
      <path d="M ${plateX + plateW * 0.25} ${plateY + plateH * 0.55} C ${plateX + plateW * 0.38} ${plateY + plateH * 0.35}, ${plateX + plateW * 0.55} ${plateY + plateH * 0.42}, ${plateX + plateW * 0.72} ${plateY + plateH * 0.52}" stroke="${inkTone}" stroke-width="1.5" fill="none" opacity="0.85" />
      <path d="M ${plateX + plateW * 0.3} ${plateY + plateH * 0.62} C ${plateX + plateW * 0.42} ${plateY + plateH * 0.45}, ${plateX + plateW * 0.6} ${plateY + plateH * 0.5}, ${plateX + plateW * 0.75} ${plateY + plateH * 0.6}" stroke="${inkTone}" stroke-width="1.2" fill="none" opacity="0.75" />
      <path d="M ${plateX + plateW * 0.35} ${plateY + plateH * 0.68} C ${plateX + plateW * 0.45} ${plateY + plateH * 0.55}, ${plateX + plateW * 0.62} ${plateY + plateH * 0.58}, ${plateX + plateW * 0.78} ${plateY + plateH * 0.68}" stroke="${inkTone}" stroke-width="1.0" fill="none" opacity="0.65" />
      <ellipse cx="${plateX + plateW * 0.5}" cy="${plateY + plateH * 0.54}" rx="${plateW * 0.24}" ry="${plateH * 0.18}" stroke="${inkTone}" stroke-width="0.6" stroke-dasharray="2 4" fill="none" opacity="0.4" />
    `;
  } else {
    motifMarkup = `
      <!-- Architectural threshold / window light -->
      <rect x="${plateX + plateW * 0.28}" y="${plateY + plateH * 0.22}" width="${plateW * 0.44}" height="${plateH * 0.56}" stroke="${inkTone}" stroke-width="1.4" fill="none" opacity="0.8" />
      <line x1="${plateX + plateW * 0.5}" y1="${plateY + plateH * 0.22}" x2="${plateX + plateW * 0.5}" y2="${plateY + plateH * 0.78}" stroke="${inkTone}" stroke-width="1" opacity="0.7" />
      <line x1="${plateX + plateW * 0.28}" y1="${plateY + plateH * 0.45}" x2="${plateX + plateW * 0.72}" y2="${plateY + plateH * 0.45}" stroke="${inkTone}" stroke-width="1" opacity="0.7" />
      <path d="M ${plateX + plateW * 0.32} ${plateY + plateH * 0.78} L ${plateX + plateW * 0.18} ${plateY + plateH * 0.88} L ${plateX + plateW * 0.82} ${plateY + plateH * 0.88} L ${plateX + plateW * 0.68} ${plateY + plateH * 0.78}" stroke="${inkTone}" stroke-width="0.9" fill="none" opacity="0.5" stroke-dasharray="3 2" />
    `;
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
      <defs>
        <radialGradient id="paperGrad_${motifType}" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stop-color="${paperTone}" />
          <stop offset="100%" stop-color="#DFD5C8" />
        </radialGradient>
        <filter id="plateShadow" x="-5%" y="-5%" width="110%" height="110%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#0A0908" flood-opacity="0.14" />
        </filter>
      </defs>
      
      <!-- Full deckle-edge archival sheet -->
      <rect width="${width}" height="${height}" fill="url(#paperGrad_${motifType})" />
      
      <!-- Paper deckle border hairline -->
      <rect x="8" y="8" width="${width - 16}" height="${height - 16}" fill="none" stroke="rgba(94,80,63,0.12)" stroke-width="1" />
      
      <!-- Intaglio plate impression (Bevel indentation mark) -->
      <rect x="${plateX}" y="${plateY}" width="${plateW}" height="${plateH}" fill="${plateTone}" filter="url(#plateShadow)" />
      <rect x="${plateX}" y="${plateY}" width="${plateW}" height="${plateH}" fill="none" stroke="rgba(94,80,63,0.22)" stroke-width="1.2" />
      <rect x="${plateX + 2}" y="${plateY + 2}" width="${plateW - 4}" height="${plateH - 4}" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1" />
      
      <!-- Artwork Print Marks -->
      <g>
        ${motifMarkup}
      </g>
      
      <!-- Bottom plate pencil inscription: Title, Edition, Artist Signature -->
      <text x="${plateX}" y="${plateY + plateH + 24}" font-family="'JetBrains Mono', monospace" font-size="10" fill="rgba(94,80,63,0.7)" font-style="italic">1/12</text>
      <text x="${plateX + plateW * 0.35}" y="${plateY + plateH + 24}" font-family="'Cormorant Garamond', Georgia, serif" font-size="12" fill="rgba(10,9,8,0.8)" font-style="italic">${title}</text>
      <text x="${plateX + plateW - 60}" y="${plateY + plateH + 24}" font-family="'Cormorant Garamond', Georgia, serif" font-size="11" fill="rgba(94,80,63,0.7)">C. Mercer</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Multi-view detail helper for close-up ink and paper grain shots
function createDetailSVG(width, height, title, detailType, bgTone = "#DFD5C8", inkTone = "#0A0908") {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
      <rect width="${width}" height="${height}" fill="${bgTone}" />
      <!-- Subtle paper fiber weave -->
      <g opacity="0.15" stroke="${inkTone}" stroke-width="0.5">
        <line x1="0" y1="20%" x2="100%" y2="20%" stroke-dasharray="2 8" />
        <line x1="0" y1="40%" x2="100%" y2="40%" stroke-dasharray="3 6" />
        <line x1="0" y1="60%" x2="100%" y2="60%" stroke-dasharray="1 7" />
        <line x1="0" y1="80%" x2="100%" y2="80%" stroke-dasharray="2 9" />
      </g>
      <!-- Macro aquatint ink bite texture -->
      <g stroke="${inkTone}" stroke-width="1.6" opacity="0.75">
        <path d="M 40 80 Q 180 120 320 60 T 560 140" fill="none" />
        <path d="M 60 120 Q 220 180 380 110 T 600 200" fill="none" stroke-width="2.2" />
        <path d="M 80 160 Q 260 220 420 170 T 640 260" fill="none" stroke-width="1.2" stroke-dasharray="6 3" />
        <path d="M 120 220 Q 300 300 480 230 T 700 320" fill="none" stroke-width="2.8" opacity="0.9" />
      </g>
      <text x="30" y="${height - 24}" font-family="'JetBrains Mono', monospace" font-size="11" fill="rgba(94,80,63,0.65)">Macro Grain Detail: ${title} (${detailType})</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

window.ARTWORKS = [
  {
    id: "work-01",
    catalogNumber: "ARC-2025-01",
    title: "Luis (My Dad)",
    year: 2025,
    series: "Pastel Drawing on Map",
    medium: "Pastel drawing on map",
    dimensions: "42 1/8\" × 44\"",
    aspectRatio: "square",
    featured: true,
    bgColor: "#22333B", // Prussian Slate
    bgGradient: "radial-gradient(ellipse at 65% 40%, #2F4550 0%, #22333B 55%, #131E23 100%)",
    textColor: "light",
    marginalia: "When looking at the different map options I knew I had to pick the Arizona one. Not only did I live there years ago but I also had the perfect photo in mind. One of my dad watching us play at a park we used to frequent.",
    images: [
      {
        src: "images/work-01.jpg",
        alt: "Pastel portrait of a man in a dark baseball cap and red shirt drawn directly on a large map of Arizona",
        label: "Full Work View"
      }
    ]
  },
  {
    id: "work-02",
    catalogNumber: "ARC-2026-02",
    title: "Sunset",
    year: 2026,
    series: "Chemigram",
    medium: "Chemigram",
    dimensions: "4\" × 6\"",
    aspectRatio: "vertical",
    featured: true,
    bgColor: "#5E503F", // Bistre Walnut
    bgGradient: "radial-gradient(ellipse at 35% 55%, #75644E 0%, #5E503F 55%, #3B3227 100%)",
    textColor: "light",
    marginalia: "Experimentation when learning about chemigrams was key to achieving the various colors from the chemical reactions.",
    images: [
      {
        src: "images/work-02.jpg",
        alt: "Analog chemigram print featuring warm rust-orange and blue chemical reactions along a diagonal horizon over deep brown and black tones",
        label: "Full Work View"
      }
    ]
  },
  {
    id: "work-03",
    catalogNumber: "ARC-2025-03",
    title: "Sun",
    year: 2025,
    series: "Screenprint",
    medium: "Scratchback screenprint on spray painted paper",
    dimensions: "9 1/2\" × 12 1/2\"",
    aspectRatio: "vertical",
    featured: true,
    bgColor: "#EAE0D5", // Archival Warm Cream Paper
    bgGradient: "radial-gradient(ellipse at 50% 30%, #F5EFE8 0%, #EAE0D5 55%, #D7C8B7 100%)",
    textColor: "dark",
    marginalia: "The sun depicted in the print was originally an image of a necklace that my mom owns. It’s something that my grandpa gave to her and will eventually be passed down to me.",
    images: [
      {
        src: "images/work-03.jpg",
        alt: "Scratchback screenprint of a golden sun with a face over a light blue spray-painted sky with white clouds",
        label: "Full Work View"
      }
    ]
  },
  {
    id: "work-04",
    catalogNumber: "ARC-2026-04",
    title: "Beach",
    year: 2026,
    series: "Pastel Drawing on Paper",
    medium: "Pastel drawing on paper",
    dimensions: "12 1/2\" × 9 1/2\"",
    aspectRatio: "horizontal",
    featured: true,
    bgColor: "#0A0908", // Obsidian Black
    bgGradient: "radial-gradient(ellipse at 55% 45%, #1E1B18 0%, #0A0908 55%, #000000 100%)",
    textColor: "light",
    marginalia: "The photoshoot to get the reference image for this piece was both extremely fun and stress full. Fun because going to the beach with friends is always relaxing, but stressful because I desperately didn’t want anyone to drown.",
    images: [
      {
        src: "images/work-04.jpg",
        alt: "Pastel drawing of draped figures along a shoreline reflected in wet sand under a blue sky",
        label: "Full Work View"
      }
    ]
  }
];