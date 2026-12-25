// Studio projects added December 2026: two UI/UX concepts and four films.
// The words, sizes, alt text and file paths are kept exactly as supplied. A project's name and address
// live only here ("title" and "slug"), so renaming one means editing this file and replacing its media.
const studioProjects = [
  {
    "slug": "kwado",
    "category": "ui-ux-design",
    "path": "/works/ui-ux-design/kwado",
    "title": "Kwado",
    "label": "Savings Circle App",
    "tag": "Studio concept",
    "summary": "A mobile app that puts ajo and esusu in the open, so every member can see who has paid and who collects next.",
    "pageTitle": "Kwado | UI/UX & Product Design | D'Creativs Studio",
    "metaDescription": "Kwado is a D'Creativs studio concept: a savings circle app for ajo and esusu, designed around a ring of members. See the screens and try the prototype.",
    "problem": "A savings circle often runs on trust, a notebook and a WhatsApp group. One person keeps the record, and everyone else has to ask. Members can't easily see who has paid, when their own turn comes, or what they will still owe after collecting.",
    "solution": "Kwado makes the circle itself the screen. Ten members sit around a ring that fills as they pay, and a marker points to whoever collects next. When all ten are in, the full pot goes to that one person and the marker moves to the next seat.",
    "designApproach": "We sketched the home screen three ways: a list, a calendar and a ring. The list hid whose turn it was, and the calendar hid the people. The ring shows paid, waiting and next in a single look.\n\nDeep green and marigold keep it warm and far from bank blue. Status never depends on colour alone: a paid seat is solid with a tick, and a waiting seat is dashed with a clock. When someone is late, the app says \"Tobe's seat is still open\" and offers a private message, never a public warning.",
    "featuresHeading": "Interface Features",
    "features": [
      "A ring of members that shows paid, waiting and next at a glance.",
      "The transfer fee added up before the Pay button, with the exact amount leaving the account.",
      "One final draw for seat order, so nobody can jump the queue.",
      "Terms shown before joining, including the promise to keep paying after collecting.",
      "A payout screen that shows what the member will still put in.",
      "An offline state that says plainly that no money has moved."
    ],
    "cover": {
      "src": "/project-media/kwado/cover.webp",
      "width": 2400,
      "height": 1500,
      "alt": "Three phone screens from Kwado, with the payout screen in front showing a full ring of ten members"
    },
    "process": [
      {
        "src": "/project-media/kwado/wireframes.webp",
        "width": 1920,
        "height": 1350,
        "alt": "Three wireframes of the home screen: a list, a calendar and the chosen ring"
      },
      {
        "src": "/project-media/kwado/flow.webp",
        "width": 3168,
        "height": 960,
        "alt": "Flow from creating a circle to payout, across Ngozi the organiser and Tobe the member"
      },
      {
        "src": "/project-media/kwado/components.webp",
        "width": 2220,
        "height": 1560,
        "alt": "Kwado colours, seat states, type, buttons and icons"
      }
    ],
    "screens": [
      {
        "src": "/project-media/kwado/01-welcome.webp",
        "width": 780,
        "height": 1688,
        "alt": "Kwado app: welcome screen",
        "caption": "Welcome screen"
      },
      {
        "src": "/project-media/kwado/02-create-circle.webp",
        "width": 780,
        "height": 1688,
        "alt": "Kwado app: creating a savings circle",
        "caption": "Creating a savings circle"
      },
      {
        "src": "/project-media/kwado/03-invite-members.webp",
        "width": 780,
        "height": 1688,
        "alt": "Kwado app: inviting members",
        "caption": "Inviting members"
      },
      {
        "src": "/project-media/kwado/04-join-tobe.webp",
        "width": 780,
        "height": 1688,
        "alt": "Kwado app: Tobe joining the circle",
        "caption": "Tobe joining the circle"
      },
      {
        "src": "/project-media/kwado/05-seats-drawn.webp",
        "width": 780,
        "height": 1688,
        "alt": "Kwado app: seat order after the draw",
        "caption": "Seat order after the draw"
      },
      {
        "src": "/project-media/kwado/06-circle-home.webp",
        "width": 780,
        "height": 1688,
        "alt": "Kwado app: circle home with the ring of members",
        "caption": "Circle home with the ring of members"
      },
      {
        "src": "/project-media/kwado/07-pay-in.webp",
        "width": 780,
        "height": 1688,
        "alt": "Kwado app: paying in",
        "caption": "Paying in"
      },
      {
        "src": "/project-media/kwado/08-payment-in.webp",
        "width": 780,
        "height": 1688,
        "alt": "Kwado app: payment received",
        "caption": "Payment received"
      },
      {
        "src": "/project-media/kwado/09-private-word.webp",
        "width": 780,
        "height": 1688,
        "alt": "Kwado app: sending a private reminder",
        "caption": "Sending a private reminder"
      },
      {
        "src": "/project-media/kwado/10-payout-day.webp",
        "width": 780,
        "height": 1688,
        "alt": "Kwado app: payout day",
        "caption": "Payout day"
      },
      {
        "src": "/project-media/kwado/11-activity.webp",
        "width": 780,
        "height": 1688,
        "alt": "Kwado app: activity history",
        "caption": "Activity history"
      },
      {
        "src": "/project-media/kwado/12-no-circle-yet.webp",
        "width": 780,
        "height": 1688,
        "alt": "Kwado app: home before joining a circle",
        "caption": "Home before joining a circle"
      },
      {
        "src": "/project-media/kwado/13-offline.webp",
        "width": 780,
        "height": 1688,
        "alt": "Kwado app: offline state",
        "caption": "Offline state"
      }
    ],
    "screensView": "phone",
    "prototype": {
      "src": "/prototypes/kwado/index.html",
      "title": "Kwado clickable prototype",
      "height": 860
    },
    "related": [
      "kwado-explainer"
    ],
    "pageNote": "This is a studio concept, not a client project. The people, amounts and fees are samples. Ngozi and Tobe are assumed personas, and no user research has been carried out.",
    "card": {
      "src": "/project-media/kwado/cover.webp",
      "width": 2400,
      "height": 1500,
      "alt": "Three phone screens from Kwado, with the payout screen in front showing a full ring of ten members"
    }
  },
  {
    "slug": "radia",
    "category": "ui-ux-design",
    "path": "/works/ui-ux-design/radia",
    "title": "Radia",
    "label": "Healthcare Dashboard",
    "tag": "Studio concept",
    "summary": "A front desk for diagnostic centres that shows where every patient is, from the door to the signed report.",
    "pageTitle": "Radia | UI/UX & Product Design | D'Creativs Studio",
    "metaDescription": "Radia is a D'Creativs studio concept: a live dashboard for X-ray, ultrasound, CT and MRI centres. See the screens and try the working prototype.",
    "problem": "In a busy diagnostic centre, bookings, walk-ins, scan rooms and pending reports can sit in separate books and chats. When a patient asks \"how long now?\", the desk has to go and find out.",
    "solution": "Radia puts the whole day on one board. Each scan room is a lane, and each patient is a card that moves through five stages: Arrived, Prepared, Scanning, Reporting and Ready. The waiting time is always on the card, with a mark at 30 minutes.",
    "designApproach": "Three people use it, so there are three first screens. Reception opens on the board, the radiographer on the next patient, and the manager on the state of the rooms.\n\nThe look is quiet on purpose: cool grey, ink and one teal. Amber appears only when someone has waited too long. Red appears only for safety, urgent patients and late reports, always with an icon and words. The typeface is Atkinson Hyperlegible Next, chosen because 0 and O, or 1 and l, must never be confused in a patient number. A dark theme suits dim reading rooms.",
    "featuresHeading": "Interface Features",
    "features": [
      "A live board with one lane for each scan room.",
      "Walk-in booking that works from the keyboard alone.",
      "Two identity checks and the right safety questions before a scan can start.",
      "A clear stop when an answer needs the radiologist's decision.",
      "A report tracker with promised times, late reports first.",
      "A manager's view of how full each room has been.",
      "The same worklist on a phone."
    ],
    "cover": {
      "src": "/project-media/radia/cover.webp",
      "width": 2400,
      "height": 1500,
      "alt": "Radia's live board on a desktop screen, with the CT worklist on a phone in front"
    },
    "process": [
      {
        "src": "/project-media/radia/service-map.webp",
        "width": 2580,
        "height": 1275,
        "alt": "One visit across patient, reception, radiographer and radiologist"
      },
      {
        "src": "/project-media/radia/roles.webp",
        "width": 1920,
        "height": 960,
        "alt": "The menu each role sees, with their first screen marked"
      },
      {
        "src": "/project-media/radia/components.webp",
        "width": 2040,
        "height": 1770,
        "alt": "Radia colours, patient cards, stages, body areas and buttons"
      }
    ],
    "screens": [
      {
        "src": "/project-media/radia/01-todays-board.webp",
        "width": 2160,
        "height": 1350,
        "alt": "Radia: today's board",
        "caption": "Today's board"
      },
      {
        "src": "/project-media/radia/02-new-booking.webp",
        "width": 2160,
        "height": 1350,
        "alt": "Radia: new booking",
        "caption": "New booking"
      },
      {
        "src": "/project-media/radia/03-worklist.webp",
        "width": 2160,
        "height": 1350,
        "alt": "Radia: radiographer worklist",
        "caption": "Radiographer worklist"
      },
      {
        "src": "/project-media/radia/04-worklist-dark.webp",
        "width": 2160,
        "height": 1350,
        "alt": "Radia: worklist in the dark theme",
        "caption": "Worklist in the dark theme"
      },
      {
        "src": "/project-media/radia/05-patient-visit.webp",
        "width": 2160,
        "height": 1350,
        "alt": "Radia: a patient visit",
        "caption": "A patient visit"
      },
      {
        "src": "/project-media/radia/06-report-tracker.webp",
        "width": 2160,
        "height": 1350,
        "alt": "Radia: report tracker",
        "caption": "Report tracker"
      },
      {
        "src": "/project-media/radia/07-manager-overview.webp",
        "width": 2160,
        "height": 1350,
        "alt": "Radia: manager overview",
        "caption": "Manager overview"
      },
      {
        "src": "/project-media/radia/08-worklist-phone.webp",
        "width": 780,
        "height": 2560,
        "alt": "Radia: worklist on a phone",
        "caption": "Worklist on a phone"
      }
    ],
    "screensView": "desktop (the last one, 08, is a phone screen)",
    "prototype": {
      "src": "/prototypes/radia/index.html",
      "title": "Radia working prototype",
      "height": 900
    },
    "related": [],
    "pageNote": "This is a studio concept, not a client project or a medical device. Every patient is invented, and the times, targets and safety questions are samples. A real centre would set its own protocol. Radia manages the visit; it never reads images or suggests a diagnosis. No user research has been carried out.",
    "card": {
      "src": "/project-media/radia/cover.webp",
      "width": 2400,
      "height": 1500,
      "alt": "Radia's live board on a desktop screen, with the CT worklist on a phone in front"
    }
  },
  {
    "slug": "kwado-explainer",
    "category": "motion-video",
    "path": "/works/motion-video/kwado-explainer",
    "title": "How Kwado Works",
    "label": "Product Explainer",
    "tag": "Studio concept",
    "summary": "A 45-second animated film that explains a savings circle, from one messy notebook to ten fair turns.",
    "pageTitle": "How Kwado Works | Motion & Video | D'Creativs Studio",
    "metaDescription": "How Kwado Works is a 45-second animated explainer by D'Creativs for Kwado, our savings circle app concept.",
    "problem": "Ajo is simple to join and hard to keep track of. The film had to show who pays, who collects and why the order matters, without a voice-over and in under a minute.",
    "solution": "Ngozi's notebook fills with crossings-out and questions. The names lift off the page and sit in a ring. Each person puts in ₦10,000, the ring fills, and ₦100,000 goes to one seat. Then the turn moves on.",
    "designApproach": "Every scene grows out of the one before it. The names become seats, the seats become the app's home screen, and the screen opens back out into the full circle. The phone shows the real Kwado screens. Flat shapes, headwraps, caps and shop shelves keep it close to home, and paper grain keeps it warm.",
    "featuresHeading": "Film Details",
    "features": [
      "45 seconds, 1920 x 1080, 30 frames a second.",
      "Works with the sound off. The words are part of the picture.",
      "Original percussion and thumb-piano style music, made for this film.",
      "A companion to the Kwado app case study."
    ],
    "cover": {
      "src": "/project-media/kwado-explainer/poster.webp",
      "width": 1920,
      "height": 1080,
      "alt": "Still from the How Kwado Works animated film"
    },
    "video": {
      "src": "/project-media/kwado-explainer/film.mp4",
      "width": 1280,
      "height": 720,
      "seconds": 45,
      "captions": "/project-media/kwado-explainer/captions.vtt",
      "loop": false
    },
    "gallery": [
      {
        "src": "/project-media/kwado-explainer/storyboard.webp",
        "width": 2120,
        "height": 1470,
        "alt": "Storyboard frames from the Kwado explainer"
      }
    ],
    "related": [
      "kwado"
    ],
    "pageNote": "This is a studio concept, not a client project. The people and amounts are samples.",
    "card": {
      "src": "/project-media/kwado-explainer/poster.webp",
      "width": 1920,
      "height": 1080,
      "alt": "Still from the How Kwado Works animated film"
    }
  },
  {
    "slug": "built-to-be-noticed",
    "category": "motion-video",
    "path": "/works/motion-video/built-to-be-noticed",
    "title": "Built To Be Noticed",
    "label": "D'Creativs Brand Film",
    "tag": "Motion Graphics",
    "summary": "A 20-second studio film about standing out, told with one dot and a few very large words.",
    "pageTitle": "Built To Be Noticed | Motion & Video | D'Creativs Studio",
    "metaDescription": "Built To Be Noticed is a 20-second kinetic type film by D'Creativs, made with our own colours, type and logo.",
    "problem": "Every agency says it helps brands stand out. We wanted to show it in 20 seconds, and have it work with the sound off.",
    "solution": "Hundreds of identical dots drift in the dark. One changes colour, and the rest rearrange around it. That dot opens into everything we make: brand, web, motion, 3D and AI. The words stack into a wall, the wall becomes our logo pattern, and the film lands on our line, \"Built To Be Noticed.\"",
    "designApproach": "- Only our four brand colours, with Sora for headlines and Raleway for small text.\n- Each word moves like the thing it names. \"Web\" builds inside a browser window, \"3D\" turns to show its depth, \"AI\" forms from a crowd of dots.\n- Every scene grows out of the one before it. The full stop at the end of the line is the dot from the start.\n- The logo is never stretched, rotated, mirrored or redrawn.",
    "featuresHeading": "Film Details",
    "features": [
      "20 seconds, 1920 x 1080, 30 frames a second",
      "6-second cut for ads and stories",
      "Original music and sound"
    ],
    "cover": {
      "src": "/project-media/built-to-be-noticed/poster.webp",
      "width": 1920,
      "height": 1080,
      "alt": "The words Built To Be Noticed in white and violet on dark navy"
    },
    "video": {
      "src": "/project-media/built-to-be-noticed/film.mp4",
      "width": 1280,
      "height": 720,
      "seconds": 20,
      "captions": null,
      "loop": false
    },
    "gallery": [
      {
        "src": "/project-media/built-to-be-noticed/storyboard.webp",
        "width": 1980,
        "height": 1700,
        "alt": "Six storyboard frames, from one violet dot to the D'Creativs logo"
      }
    ],
    "related": [],
    "pageNote": null,
    "card": {
      "src": "/project-media/built-to-be-noticed/poster.webp",
      "width": 1920,
      "height": 1080,
      "alt": "The words Built To Be Noticed in white and violet on dark navy"
    }
  },
  {
    "slug": "rukus-drop-02",
    "category": "motion-video",
    "path": "/works/motion-video/rukus-drop-02",
    "title": "RUKUS Drop 02",
    "label": "Vertical Social Ad",
    "tag": "Studio concept",
    "summary": "A 15-second vertical ad for RUKUS, our own streetwear label, built like posters being torn off a wall.",
    "pageTitle": "RUKUS Drop 02 | Motion & Video | D'Creativs Studio",
    "metaDescription": "RUKUS Drop 02 is a 15-second vertical streetwear ad concept by D'Creativs, with torn posters, halftone prints and stretched type.",
    "problem": "Streetwear ads get about a second before someone scrolls. RUKUS needed something loud enough to stop a thumb and clear enough to follow on mute.",
    "solution": "One word fills the screen on the first frame. From there every beat tears a poster off the wall to show the next one: the attitude, the clothes, the drop. The last tear opens onto the first frame, so the ad loops without a visible join.",
    "designApproach": "- Red, cream and black only, taken from the RUKUS logo.\n- Product photos turned into rough halftone prints and cut out like stickers.\n- Letters that stretch with the beat. The RUKUS logo itself is never changed.\n- All important text sits clear of the buttons and captions on TikTok, Reels and Shorts.",
    "featuresHeading": "Film Details",
    "features": [
      "15 seconds, 1080 x 1920, 30 frames a second, loops",
      "Square 1080 x 1080 cut",
      "Three stills for the feed (1080 x 1350)",
      "Original beat and paper sounds"
    ],
    "cover": {
      "src": "/project-media/rukus-drop-02/poster.webp",
      "width": 1080,
      "height": 1920,
      "alt": "Drop 02 in cream and red block letters, with strips reading Limited pieces, No restocks, Ever"
    },
    "video": {
      "src": "/project-media/rukus-drop-02/film.mp4",
      "width": 720,
      "height": 1280,
      "seconds": 15,
      "captions": null,
      "loop": true
    },
    "gallery": [
      {
        "src": "/project-media/rukus-drop-02/feed-1-loud-minds.webp",
        "width": 1080,
        "height": 1350,
        "alt": "Loud Minds in stretched cream and red letters"
      },
      {
        "src": "/project-media/rukus-drop-02/feed-2-hoodie.webp",
        "width": 1080,
        "height": 1350,
        "alt": "RUKUS embroidered hoodie as a halftone print on red"
      },
      {
        "src": "/project-media/rukus-drop-02/feed-3-snapback.webp",
        "width": 1080,
        "height": 1350,
        "alt": "RUKUS snapback as a halftone print on black"
      }
    ],
    "related": [],
    "pageNote": "This is a studio concept for RUKUS, our own streetwear label.",
    "card": {
      "src": "/project-media/rukus-drop-02/card.webp",
      "width": 1920,
      "height": 1080,
      "alt": "RUKUS embroidered hoodie print beside the words Drop 02"
    }
  },
  {
    "slug": "dcreativs-brand-intro",
    "category": "motion-video",
    "path": "/works/motion-video/dcreativs-brand-intro",
    "title": "D'Creativs Brand Intro",
    "label": "Logo Animation",
    "tag": "Motion Graphics",
    "summary": "A 9-second animated intro that opens on our line, \"Built To Be Noticed\", and closes on the D'Creativs logo.",
    "pageTitle": "D'Creativs Brand Intro | Motion & Video | D'Creativs Studio",
    "metaDescription": "The D'Creativs brand intro is a 9-second motion graphics piece that moves from our line, Built To Be Noticed, to the D'Creativs logo.",
    "problem": "An intro has only a few seconds to say who a studio is and what it does. This one had to carry our line, our services and our logo without feeling crowded.",
    "solution": "The words \"Built To Be Noticed\" arrive first, followed by our services in one short line. 3D shapes drift in around them, a cursor glides across, and the words give way to the D'Creativs mark. The name and tagline then slide out beside it.",
    "designApproach": "- A light background with a fine grid keeps the words easy to read.\n- Our purples run through the type, the 3D shapes and the logo.\n- One idea is on screen at a time: the line, the services, then the name.\n- The logo holds still at the end, so it has time to be read.",
    "featuresHeading": "Film Details",
    "features": [
      "9 seconds, 1920 x 1080, 30 frames a second",
      "Animated type, 3D shapes and a logo reveal",
      "Includes sound"
    ],
    "cover": {
      "src": "/project-media/dcreativs-brand-intro/poster.webp",
      "width": 1920,
      "height": 1080,
      "alt": "The words Built To Be Noticed in navy and purple, surrounded by purple 3D shapes on a light grid"
    },
    "video": {
      "src": "/project-media/dcreativs-brand-intro/film.mp4",
      "width": 1920,
      "height": 1080,
      "seconds": 9,
      "captions": null,
      "loop": false
    },
    "related": [
      "built-to-be-noticed"
    ],
    "pageNote": null,
    "card": {
      "src": "/project-media/dcreativs-brand-intro/poster.webp",
      "width": 1920,
      "height": 1080,
      "alt": "The words Built To Be Noticed in navy and purple, surrounded by purple 3D shapes on a light grid"
    }
  }
];

// Shorter and reshaped versions of a film, shown further down its page
const CUTS = {
  "built-to-be-noticed": [
    { src: "/project-media/built-to-be-noticed/film-6s.mp4", poster: "/project-media/built-to-be-noticed/poster-6s.webp", width: 1280, height: 720, label: "6-second cut" },
  ],
  "rukus-drop-02": [
    { src: "/project-media/rukus-drop-02/film-square.mp4", poster: "/project-media/rukus-drop-02/poster-square.webp", width: 1080, height: 1080, label: "Square cut", loop: true },
  ],
};

// Height of a prototype on phones. Kwado is a long page, so it shows in full; Radia scrolls inside itself.
const PHONE_HEIGHTS = { kwado: "1365px", radia: "min(80svh, 760px)" };

// Turns a supplied project into the shape every portfolio page already uses
function toCaseStudy(project) {
  const { slug, video, cover, card } = project;
  return {
    id: slug,
    title: project.title,
    client: project.title,
    audience: project.label,
    type: project.label,
    tag: project.tag,
    description: project.summary,
    seoTitle: project.pageTitle.replace(/ \| D'Creativs Studio$/, ""),
    metaDescription: project.metaDescription,
    image: card.src,
    imageSize: [card.width, card.height],
    imageAlt: card.alt,
    cardIsLandscape: card.width / card.height >= 1.5,
    sections: [
      { title: "The Problem", body: project.problem },
      { title: "The Solution", body: project.solution },
      { title: "Design Approach", body: project.designApproach },
    ],
    featuresSection: { title: project.featuresHeading, steps: project.features },
    cover,
    process: project.process,
    screens: project.screens,
    gallery: project.gallery,
    cuts: CUTS[slug],
    prototype: project.prototype && { ...project.prototype, phoneHeight: PHONE_HEIGHTS[slug] || "80svh" },
    relatedIds: project.related,
    pageNote: project.pageNote,
    ...(video && {
      video: video.src,
      videoOrientation: video.width / video.height < 1 ? "portrait" : "landscape",
      videoBesideText: video.width / video.height < 1,
      poster: cover.src,
      captions: video.captions,
      loop: video.loop,
    }),
  };
}

export const getStudioProjects = (category) =>
  studioProjects.filter((project) => project.category === category).map(toCaseStudy);
