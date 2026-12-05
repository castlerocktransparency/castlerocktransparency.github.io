/*
  EPISODE LIST — the single place to register each part.
  To publish a new part:
    1. Add an entry here (newest goes LAST).
    2. Create /part-N/index.html (copy the previous part as a template).
    3. Point the home page at it: edit /.htaccess → RewriteRule … part-N/index.html
  Set `next` to tease the upcoming part (or null when the series ends).
*/
window.EPISODES = [
  {
    n: 1,
    title: "The Motion, the Petition & the Phone Call",
    date: "2026-11-12",
    url: "/part-1/",
    teaser: "A motion to disband the Design Review Board sets off a recall petition — and a call from the Mayor demanding a resignation."
  },
  {
    n: 2,
    title: "The Cameras, the Censure & Due Process",
    date: "2026-11-13",
    url: "/part-2/",
    teaser: "Printouts, a TV news crew and a surprise motion to censure. The vote fails, and Castle Rock gets a lesson in due process."
  },
  {
    n: 3,
    title: "The Move, the LLC & Five Addresses",
    date: "2026-11-17",
    url: "/part-3/",
    teaser: "Who is David Miles? From Azle, Texas to downtown Castle Rock, and the five properties held by his LLC."
  },
  {
    n: 4,
    title: "The Chair, the DDA & Two Recall Petitions",
    date: "2026-11-20",
    url: "/part-4/",
    teaser: "Who is Stu Butler? Four years as DRB Chair, a DDA seat, and two recall petitions that were never circulated."
  },
  {
    n: 5,
    title: "The PAC, the Porch & $60,000",
    date: "2026-11-23",
    url: "/part-5/",
    teaser: "A new PAC, a $5,000 donation, a doorbell camera, and the list of who put in more than $60,000."
  },
  {
    n: 6,
    title: "The Vote, the Third Petition & the Grocery Store",
    date: "2026-11-28",
    url: "/part-6/",
    teaser: "The voters said no, a third recall petition restarts the clock, and hired petitioners set up outside the grocery store."
  },
  {
    n: 7,
    title: "The Pages, the Endorsement & the Trunk or Treat",
    date: "2026-12-01",
    url: "/part-7/",
    teaser: "Two Facebook pages with no name on them, a smear one week before the election, and an “endorsement” that left out most of the council."
  },
  {
    n: 8,
    title: "The Half-Block, the Two Hats & the Deflection",
    date: "2026-12-05",
    url: "/part-8/",
    teaser: "Plot the Part 3 properties on a map and most of them connect. This story's answer to why the Design Review Board fight matters so much."
  }
];

window.NEXT_EPISODE = { n: 9, label: "Coming soon" };
