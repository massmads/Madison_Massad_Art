/**
 * BFA PORTFOLIO REVIEW DATA REPOSITORY — ACADEMIC SUBMISSION
 * ==============================================================================
 * This data repository is strictly formatted to satisfy university BFA portfolio
 * review rubrics. It is isolated from the commercial/editorial portfolio.
 * 
 * To customize for your submission:
 * 1. Place your 1920px longest-side digital captures in your coursework folder.
 * 2. Update the 'image' path with your file paths.
 * 3. Fill in studentName, title, courseTitle, semester, materials, and dimensions.
 * ==============================================================================
 */

// Helper to generate 1920px longest side digital capture representations
function createBfaCaptureSVG(width, height, rubricCode, title, course, materials) {
  const isHorizontal = width >= height;
  const plateW = Math.round(width * 0.76);
  const plateH = Math.round(height * 0.76);
  const plateX = Math.round((width - plateW) / 2);
  const plateY = Math.round((height - plateH) / 2);

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
      <defs>
        <radialGradient id="acadBg_${rubricCode}" cx="50%" cy="50%" r="75%">
          <stop offset="0%" stop-color="#F7F6F2" />
          <stop offset="100%" stop-color="#EBE7DE" />
        </radialGradient>
        <filter id="acadShadow" x="-5%" y="-5%" width="110%" height="110%">
          <feDropShadow dx="0" dy="8" stdDeviation="14" flood-color="#000000" flood-opacity="0.14" />
        </filter>
      </defs>

      <!-- Archival capture background board -->
      <rect width="${width}" height="${height}" fill="url(#acadBg_${rubricCode})" />
      
      <!-- Studio Capture Calibration Grid (Academic Spec) -->
      <g stroke="rgba(28,26,23,0.08)" stroke-width="1">
        <line x1="40" y1="40" x2="120" y2="40" />
        <line x1="40" y1="40" x2="40" y2="120" />
        <line x1="${width - 40}" y1="40" x2="${width - 120}" y2="40" />
        <line x1="${width - 40}" y1="40" x2="${width - 40}" y2="120" />
        <line x1="40" y1="${height - 40}" x2="120" y2="${height - 40}" />
        <line x1="40" y1="${height - 40}" x2="40" y2="${height - 120}" />
        <line x1="${width - 40}" y1="${height - 40}" x2="${width - 120}" y2="${height - 40}" />
        <line x1="${width - 40}" y1="${height - 40}" x2="${width - 40}" y2="${height - 120}" />
      </g>

      <!-- Physical artwork sheet / copperplate surface -->
      <rect x="${plateX}" y="${plateY}" width="${plateW}" height="${plateH}" fill="#FFFFFF" filter="url(#acadShadow)" />
      <rect x="${plateX}" y="${plateY}" width="${plateW}" height="${plateH}" fill="none" stroke="#D3CEBF" stroke-width="2" />
      
      <!-- Inner Artwork Content / Academic Linework Demonstration -->
      <g stroke="#1F1D1A" stroke-linecap="round">
        <!-- Structural Gestural Framework -->
        <path d="M ${plateX + 80} ${plateY + plateH * 0.75} L ${plateX + plateW - 80} ${plateY + plateH * 0.75}" stroke-width="3" opacity="0.8" />
        <path d="M ${plateX + plateW * 0.3} ${plateY + 100} L ${plateX + plateW * 0.4} ${plateY + plateH - 80}" stroke-width="2.5" opacity="0.75" />
        <path d="M ${plateX + plateW * 0.65} ${plateY + 120} L ${plateX + plateW * 0.55} ${plateY + plateH - 80}" stroke-width="2.2" opacity="0.7" />
        <ellipse cx="${plateX + plateW * 0.5}" cy="${plateY + plateH * 0.48}" rx="${plateW * 0.28}" ry="${plateH * 0.24}" stroke-width="1.8" fill="none" opacity="0.6" stroke-dasharray="8 6" />
        <!-- Tonal cross-hatching passes -->
        <path d="M ${plateX + plateW * 0.35} ${plateY + plateH * 0.35} L ${plateX + plateW * 0.55} ${plateY + plateH * 0.55} M ${plateX + plateW * 0.38} ${plateY + plateH * 0.35} L ${plateX + plateW * 0.58} ${plateY + plateH * 0.55} M ${plateX + plateW * 0.41} ${plateY + plateH * 0.35} L ${plateX + plateW * 0.61} ${plateY + plateH * 0.55}" stroke-width="1.4" opacity="0.5" />
      </g>

      <!-- Calibration & Capture Technical Spec Mark -->
      <text x="60" y="${height - 50}" font-family="'JetBrains Mono', monospace" font-size="20" fill="rgba(28,26,23,0.45)">[CAPTURE SPEC: ${width} × ${height} px | 1920px Longest Side Target | RGB 16-BIT]</text>
      <text x="60" y="${height - 80}" font-family="'Cormorant Garamond', Georgia, serif" font-size="26" font-style="italic" fill="rgba(28,26,23,0.7)">${rubricCode}: ${title}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

window.BFA_DATA = {
  // Section 1: Foundation & 2000-Level Coursework (Strictly up to 6 works)
  foundationWorks: [
    {
      id: "fnd-01",
      studentName: "Madison Massad",
      title: "Paper Crane",
      courseTitle: "Painting I",
      semester: "Summer I 24",
      materials: "Watercolor",
      dimensions: "11 1/2\" × 9\"",
      image: "images/bfa/fnd-01.jpg",
      alt: "Watercolor painting of a folded orange-red origami paper crane casting a soft shadow on white paper"
    },
    {
      id: "fnd-02",
      studentName: "Madison Massad",
      title: "Firefly Forest",
      courseTitle: "Drawing II",
      semester: "Summer I 25",
      materials: "Black and white charcoal on tinted paper",
      dimensions: "9 3/4\" × 12 3/4\"",
      image: "images/bfa/fnd-02.jpg",
      alt: "Black and white charcoal drawing on blue-tinted paper depicting a dark forest silhouette at night with glowing white fireflies among tall grass"
    },
    {
      id: "fnd-03",
      studentName: "Madison Massad",
      title: "Luis (My Dad)",
      courseTitle: "Drawing II",
      semester: "Summer I 25",
      materials: "Pastel drawing on map",
      dimensions: "42 1/8\" × 44\"",
      image: "images/bfa/fnd-03.jpg",
      alt: "Pastel portrait of a man in a dark baseball cap and red shirt drawn directly on a large map of Arizona"
    },
    {
      id: "fnd-04",
      studentName: "Madison Massad",
      title: "Statue",
      courseTitle: "Photography I",
      semester: "Fall 24",
      materials: "Black and White Photography",
      dimensions: "NA",
      image: "images/bfa/fnd-04.jpg",
      alt: "Black and white photograph of a classical stone statue framed by dark foliage and soft shadows"
    },
    {
      id: "fnd-05",
      studentName: "Madison Massad",
      title: "Butterfly Lady",
      courseTitle: "Design II",
      semester: "Fall 25",
      materials: "Soft sculpture using cardboard, foam, and felt",
      dimensions: "6\" × 12\" × 6\"",
      image: "images/bfa/fnd-05.jpg",
      alt: "Blue and black felt soft sculpture bust of a butterfly-inspired figure with curled antennae and a pearl necklace"
    },
    {
      id: "fnd-06",
      studentName: "Madison Massad",
      title: "Storm",
      courseTitle: "Printmaking I",
      semester: "Spring 24",
      materials: "Aquatint",
      dimensions: "11\" × 15\"",
      image: "images/bfa/fnd-06.jpg",
      alt: "Aquatint intaglio print of a figure running across a desert landscape beneath towering storm clouds and mountains"
    }
  ],

  // Section 2: 3000 & 4000-Level Coursework (Strictly 10 to 15 works — populated with 10)
  advancedWorks: [
    {
      id: "adv-01",
      studentName: "Madison Massad",
      title: "Forget Me Not",
      courseTitle: "Mold Making and Casting Techniques",
      semester: "Spring 26",
      materials: "Aqua resin with aluminum embellishments",
      dimensions: "6\" × 9\" × 3 ½\"",
      image: "images/bfa/adv-01.jpg",
      alt: "Blue aqua resin cast face sculpture with closed eyes, adorned with silver aluminum forget-me-not flowers"
    },
    {
      id: "adv-02",
      studentName: "Madison Massad",
      title: "Thread",
      courseTitle: "Handbuilt Ceramic Techniques",
      semester: "Spring 26",
      materials: "Ceramic",
      dimensions: "5 ½\" × 5 ¼\" × ¾\"",
      image: "images/bfa/adv-02.jpg",
      alt: "Handbuilt ceramic artwork titled Thread"
    },
    {
      id: "adv-03",
      studentName: "Madison Massad",
      title: "Sun",
      courseTitle: "Screen Printing",
      semester: "Spring 25",
      materials: "Scratchback screenprint on spray painted paper",
      dimensions: "9 1/2\" × 12 ½\"",
      image: "images/bfa/adv-03.jpg",
      alt: "Scratchback screenprint of a golden sun with a face over a light blue spray-painted sky with white clouds"
    },
    {
      id: "adv-04",
      studentName: "Madison Massad",
      title: "Rey’s Cabinet Shop",
      courseTitle: "Screenprint",
      semester: "Spring 25",
      materials: "Rubylith Screenprint",
      dimensions: "9 1/2\" × 9 3/4\"",
      image: "images/bfa/adv-04.jpg",
      alt: "Rubylith screenprint featuring a halftone interior of a cabinet shop inside a circular saw blade, surrounded by wood grain and a wreath of blue forget-me-not flowers"
    },
    {
      id: "adv-05",
      studentName: "Madison Massad",
      title: "Life Drawing Study: November 18",
      courseTitle: "Life Drawing",
      semester: "Fall 26",
      materials: "Pastel",
      dimensions: "18\" × 24\"",
      image: "images/bfa/adv-05.jpg",
      alt: "Pastel life drawing of a seated figure wearing a patterned headscarf resting on a draped white chair against a dark purple-charcoal background"
    },
    {
      id: "adv-06",
      studentName: "Madison Massad",
      title: "Life Drawing Study: Oct 14",
      courseTitle: "Life Drawing",
      semester: "Fall 26",
      materials: "Charcoal",
      dimensions: "18\" × 24\"",
      image: "images/bfa/adv-06.jpg",
      alt: "Charcoal life drawing of a standing bearded figure in profile with one foot raised and hand resting on the knee against a dark charcoal background"
    },
    {
      id: "adv-07",
      studentName: "Madison Massad",
      title: "Dementia",
      courseTitle: "Advanced Printmaking",
      semester: "Fall 26",
      materials: "Scratchback screenprint on spray painted paper",
      dimensions: "12 ½\" × 9 ½\"",
      image: "images/bfa/adv-07.jpg",
      alt: "Scratchback screenprint of fragmented blue forget-me-not blossoms centered over a mottled green spray-painted background"
    },
    {
      id: "adv-08",
      studentName: "Madison Massad",
      title: "Sunset",
      courseTitle: "Analog Photography",
      semester: "Fall 26",
      materials: "Chemigram",
      dimensions: "4\" × 6\"",
      image: "images/bfa/adv-08.jpg",
      alt: "Analog chemigram print featuring warm rust-orange and blue chemical reactions along a diagonal horizon over deep brown and black tones"
    },
    {
      id: "adv-09",
      studentName: "Madison Massad",
      title: "Cow Skull Study",
      courseTitle: "Intermediate Painting",
      semester: "Fall 25",
      materials: "Oil Painting",
      dimensions: "11\" × 14\"",
      image: "images/bfa/adv-09.jpg",
      alt: "Impasto oil painting of a cow skull resting on a tan surface against a dark black background"
    },
    {
      id: "adv-10",
      studentName: "Madison Massad",
      title: "Butterfly Kisses",
      courseTitle: "Mold Making and Casting Sculpture",
      semester: "Spring 26",
      materials: "Aluminum Cast",
      dimensions: "2 ½\" × 3\" × 2\"",
      image: "images/bfa/adv-10.jpg",
      alt: "Cast aluminum sculpture of a skull with a butterfly resting over the eyes and nose"
    }
  ]
};
