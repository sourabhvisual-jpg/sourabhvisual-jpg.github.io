/* ============================================================
   YOUR VIDEO LIST. This is the only file you need to edit to
   change videos or view counts. Keep the quotes and commas.

   Each video needs:
     title, client   the two lines shown under it
     shape           "wide" (16:9) or "tall" (9:16)
     and one of these:
       file: "name"        media/video/name.mp4 plays when it is opened
       youtube: "ID"       the video plays from YouTube when it is opened
     preview: "name"       the silent moving preview and the cover:
                           media/loop/name.mp4 and media/poster/name.jpg
                           (leave it out when it is the same as file)
     phone: "name"         optional: the tall version of a wide file, shown on phones
   ============================================================ */

/* Motion graphics: my own Vox-style clips, 4 seconds each, no sound. They repeat when opened (short: true). */
var MOTION = [
  { file: "vox-titanic-wide",      phone: "vox-titanic",      shape: "wide", short: true, title: "The only voyage of the Titanic", client: "My own Vox-style clip" },
  { file: "vox-octopus",           shape: "tall", short: true, title: "An octopus has three hearts",    client: "My own Vox-style clip" },
  { file: "vox-first-flight-wide", phone: "vox-first-flight", shape: "wide", short: true, title: "The first flight",               client: "My own Vox-style clip" },
  { file: "vox-everest",           shape: "tall", short: true, title: "Mount Everest",                 client: "My own Vox-style clip" }
];

/* Storytelling: Anant Tyagi (his newest three and his most viewed) and all of Shivani Shukla's reels. */
var STORY = [
  { youtube: "BBSUaGsEv9g", preview: "anant-ishan-kishan",    shape: "wide", title: "Ishan Kishan's Comeback",  client: "Anant Tyagi" },
  { file: "top-5-csk",      shape: "tall", title: "Top 5 CSK",      client: "Shivani Shukla" },
  { youtube: "sE8l3t6vwM0", preview: "anant-auction-winners", shape: "wide", title: "IPL 2027 Auction Winners", client: "Anant Tyagi" },
  { file: "scott-boland",   shape: "tall", title: "Scott Boland",   client: "Shivani Shukla" },
  { youtube: "h6UDEd2xo5w", preview: "anant-psl",             shape: "wide", title: "IPL Stars Moving to PSL",  client: "Anant Tyagi" },
  { file: "manish-pandey",  shape: "tall", title: "Manish Pandey", client: "Shivani Shukla for Crex" },
  { youtube: "lZT1r3gRUt4", preview: "anant-break-the-bank",  shape: "wide", title: "Who Will Break the Bank?", client: "Anant Tyagi, 166K views" },
  { file: "before-after",   shape: "tall", title: "Before → After", client: "Shivani Shukla, raw vs edited" }
];

/* Documentaries: the big screen. With two or more films a row of titles appears under it. */
var DOCS = [
  { file: "nasa", preview: "nasa-wide", shape: "wide", title: "Why we went back to the Moon", client: "My own documentary, 53 seconds" }
];

/* Anant Tyagi's YouTube views. The "2.2K to 22K" on the page is worked out from these two lists. */
var VIEWS_CHECKED = "22 December 2026";
/* my 11 edits, oldest first: Auction Decoded, Player Trades, Trade Money, MS Dhoni, Captain Rohit,
   Break the Bank, Next Crorepatis, Vice-Captaincy, PSL, Auction Winners, Ishan Kishan */
var ANANT = [37380, 27687, 5566, 9357, 11289, 166152, 22087, 4439, 62975, 28562, 8952];
/* his 11 long videos right before mine (20 September to 28 October 2025), newest first */
var ANANT_BEFORE = [4981, 1360, 798, 1102, 1412, 3862, 1259, 2246, 3165, 4214, 2406];
