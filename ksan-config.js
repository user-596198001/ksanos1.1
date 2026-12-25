/* =====================================================================
   KSAN — site-wide status. Edit this file on GitHub to change what the
   desktop and KSAN OS show as your current top priority.
   (Things typed inside the site save only in that one browser; this
   file is the one place that updates everywhere.)
   ===================================================================== */
window.KSAN_CONFIG = {
  osrs: 'KEIKSY',                 /* RuneScape account the Gaming tab tracks */
  priority: {
    title: 'Civic: replace the alternator',
    detail: 'Off the road until it is done. The Camry is covering.',
    category: 'Vehicle',          /* e.g. Project, School, Vehicle, Personal */
    level: 'high',                /* high | medium | low  (sets the colour) */
    due: '',                      /* optional, YYYY-MM-DD, shows a countdown */
    link: 'garage.html' /* optional page to open */
  },
  next: [                         /* up to three "after that" items */
    '328i: valve cover gasket + steering rack',
  ],
  portfolio: {                    /* employer portfolio footer. Anything here is public. Leave '' to hide it */
    email: '',
    linkedin: '',                 /* full address, starting with https:// */
  },
  status: 'nominal',              /* shown in the top bar */
  updated: '2026-12-24',
};
