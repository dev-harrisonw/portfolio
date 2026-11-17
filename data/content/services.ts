export type Service = {
  id: string;
  title: string;
  blurb: string;
  /** A project that shows this kind of work, linked from the hire page. */
  example?: { label: string; href: string };
};

export const services: Service[] = [
  {
    id: "marketing-site",
    title: "Marketing / brochure site",
    blurb: "Clear pages, strong brand, easy to update—often WordPress.",
    example: { label: "The Surveying Experts", href: "/projects/the-surveying-experts" },
  },
  {
    id: "web-app",
    title: "Custom web app",
    blurb: "Bookings, dashboards, tools—built around your workflow.",
    example: { label: "WeSharp", href: "/projects/wesharp" },
  },
  {
    id: "ecommerce",
    title: "Store / catalogue",
    blurb: "Product browsing and checkout-ready storefronts.",
    example: { label: "The Garm Plug", href: "/projects/the-garm-plug" },
  },
  {
    id: "other",
    title: "Something else",
    blurb: "Tell me what you need—I'll help shape it.",
  },
];

export const budgetBands = [
  "Under £1k",
  "£1k–£3k",
  "£3k–£8k",
  "£8k+",
  "Not sure yet",
];

export const timelines = [
  "ASAP",
  "Within a month",
  "1–3 months",
  "Flexible",
];

/** Copy for the hire page. Edit freely: none of it is used anywhere else. */
export const hire = {
  replyNote: "I read every enquiry myself and reply by email, usually within a couple of working days.",
  process: [
    { title: "Tell me about it", body: "Answer a few quick questions. It takes about two minutes." },
    { title: "We talk it through", body: "I reply with questions or ideas, and we can jump on a quick call if it helps." },
    { title: "A clear quote", body: "You get the scope, timeline and price in writing before any work starts." },
    { title: "Build and launch", body: "I build in stages, share progress as I go, and help you get it live." },
  ],
  faqs: [
    {
      q: "What happens after I send this?",
      a: "Your answers come straight to me. I'll reply by email with any questions and suggest next steps. There's no obligation.",
    },
    {
      q: "I'm not sure about budget or timing yet.",
      a: "That's fine. Pick \"Not sure yet\" or \"Flexible\" and I'll help you work out what's realistic.",
    },
    {
      q: "Do you look after sites after launch?",
      a: "Yes. Ongoing changes and support can run as a monthly retainer, with hours and invoices in your own client portal.",
    },
  ],
};
