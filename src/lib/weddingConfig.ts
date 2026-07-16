/**
 * Everything a couple would actually want to edit lives here.
 * Change these values to re-skin the site for a real wedding.
 */
export const weddingConfig = {
  coupleName: "Youssef & Sally",
  tagline: "You're invited to",
  intro:
    "We can't wait to bring everyone together for a weekend of good people, great food, and a lot of dancing.",
  weddingDateISO: "2026-07-22T20:00:00", // used by the countdown — keep in local venue time

  venue: {
    name: "VOLN Villa",
    blurb: "An elegant yet cozy setting, VOLN Villa is where refined details meet genuine warmth — exactly the atmosphere we wanted for our celebration.", 
    address: "Mahalla Tanta Rd, Before Elhayatem Enterance",
    mapsUrl: "https://maps.app.goo.gl/81SfLmq3jG3Yaw2b9",
  },

  details: [
    {
      label: "Ceremony",
      text: "The ceremony begins at 08:00pm. Please arrive 20–30 minutes early to be seated.",
    },
    {
      label: "Reception",
      text: "Following the ceremony, join us for an evening of food, drinks, and dancing.",
    },
  ],

  schedule: [
    {
      time: "08:00pm",
      title: "Guests arrive",
      note: "Seating opens",
    },
    {
      time: "08:30pm",
      title: "Ceremony",
      note: "Outdoor ceremony",
    },
    {
      time: "09:30pm",
      title: "Dinner & dessert",
      note: "Seated dinner with dessert",
    },
    {
      time: "10:00pm",
      title: "Dancing",
      note: "Live band · open floor",
    },
    { time: "11:00pm", title: "Send off", note: "Shuttles depart midnight" },
  ],

  faq: [
    {
      q: "Can I bring a plus one?",
      a: "Your invitation will specify if a plus one is included. If you're unsure, reach out to us directly.",
    },
    {
      q: "Are children invited?",
      a: "We love your little ones, but we've chosen to keep our celebration adults-only, with a few exceptions noted on your invite.",
    },
    {
      q: "What should I wear?",
      a: "Formal / cocktail attire. Think elegant and comfortable — there will be dancing on grass and gravel.",
    },
    {
      q: "What if I have dietary requirements?",
      a: "Let us know when you RSVP, or reach out beforehand, and we'll make sure the caterer is aware.",
    },
    {
      q: "Can I take photos at the ceremony?",
      a: "We'd love for you to keep phones away during the ceremony itself so our photographer gets the best shots — feel free after!",
    },
    {
      q: "What time should I arrive?",
      a: "Please arrive by 3:30pm so everyone is seated comfortably before the ceremony begins at 4:00pm.",
    },
  ],
} as const;
