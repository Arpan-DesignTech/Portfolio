// All site copy lives here. Anything marked `null` or listed in NEEDED is an
// honest gap: the site shows a labelled placeholder until Arpan supplies it
// (most of it can be added from /studio without touching code).

export const DESIGNER = {
    name: "Arpan Chatterjee",
    role: "Senior Product Designer / Creative Technologist",
    studio: "arp.fig STUDIO",
    siteTitle: "The Long Way Around",
    statement: "Some people follow a straight path. I followed what caught my eye.",
    creed: ["I observe.", "I explore.", "I understand.", "I design."],
    philosophy:
        "Through a human-centric design approach, I specialize in transforming conceptual ideas into captivating interactive experiences that enable brands to stand out in the digital era.",
    email: "arpanchatterjee221@gmail.com",
    location: "Bengaluru, India",
    links: [
        { id: "portfolio", label: "Portfolio", href: "https://arpan-designtech.github.io/Portfolio/" },
        { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/arpan-chatterjee-designer/" },
        { id: "instagram", label: "Instagram", href: "https://www.instagram.com/arpanchatterjeedesign/" },
        { id: "facebook", label: "Facebook", href: "https://www.facebook.com/arp.fig/" },
        { id: "youtube", label: "Moto Yatra", href: "https://www.youtube.com/@motoyatra_id" },
    ],
};

// Six chapters. `vh` is the scroll length of the cinematic chapters; the last
// two are content-height. `meta` feeds the viewfinder read-out.
export const CHAPTERS = [
    { id: "first-frame", no: "01", title: "The First Frame", vh: 260, meta: { f: "1.4", iso: 200, place: "Himalaya", coords: "32.24°N 77.19°E" } },
    { id: "city", no: "02", title: "The City", vh: 340, meta: { f: "2.8", iso: 800, place: "Bengaluru", coords: "12.97°N 77.59°E" } },
    { id: "workshop", no: "03", title: "The Workshop", vh: 980, meta: { f: "2.0", iso: 640, place: "arp.fig STUDIO", coords: "12.97°N 77.59°E" } },
    { id: "road", no: "04", title: "The Road", vh: 520, meta: { f: "5.6", iso: 100, place: "Himalayan 450", coords: "32.37°N 77.25°E" } },
    { id: "beyond", no: "05", title: "Beyond the Frame", meta: { f: "8", iso: 100, place: "Field notes", coords: "34.15°N 77.58°E" } },
    { id: "next-frame", no: "06", title: "The Next Frame", meta: { f: "1.8", iso: 400, place: "Present day", coords: "12.97°N 77.59°E" } },
];

// Workshop stations. Each station shows the projects filed under it: the six
// original case studies live in src/data/projects.json (carried over from
// Arpan's portfolio), and anything added later in /studio appears here too.
// `note` is shown when a station has no published case study yet.
export const STATIONS = [
    { id: "strategy", no: "01", capability: "Product strategy & discovery" },
    { id: "research", no: "02", capability: "UX research & user journeys" },
    { id: "prototyping", no: "03", capability: "Wireframes & prototyping" },
    { id: "systems", no: "04", capability: "Design systems" },
    {
        id: "enterprise", no: "05", capability: "Enterprise SaaS",
        note: "DOT Oracle at Dot Ai: led the redesign, turning legacy logistics workflows into a scalable enterprise platform. Defined product architecture, navigation and end-to-end user journeys. The case study is not published yet.",
    },
    { id: "fintech", no: "06", capability: "Fintech & wealth products" },
    {
        id: "ai", no: "07", capability: "AI-driven product experiences",
        note: "AI-powered logistics and asset intelligence work at Dot Ai. No case study has been published for this station yet.",
    },
];

export const CASE_CHAPTERS = ["The Context", "The Challenge", "Research & Discovery", "Design Thinking", "The Solution", "Impact"];

export const PROCESS = [
    { step: "Discover", note: "understand the people and the problem." },
    { step: "Define", note: "find what matters most." },
    { step: "Structure", note: "organise the information and the flow." },
    { step: "Design", note: "shape the interface with care." },
    { step: "Refine", note: "polish every state and detail." },
];

export const EXPERTISE = [
    "Product strategy", "UX research", "Interaction design", "Design systems", "Prototyping",
    "AI-assisted design", "Photography", "Cinematography", "Visual storytelling",
];

export const TOOLS = ["Figma", "Adobe XD", "Sketch", "InVision", "Illustrator", "Photoshop", "InDesign"];

// From LinkedIn and Arpan's portfolio.
export const TIMELINE = [
    { when: "Aug 2025 – Apr 2026", role: "Senior UI/UX Designer", org: "Dot Ai", place: "Las Vegas, Nevada", note: "Led the redesign of DOT Oracle, turning legacy logistics workflows into a scalable enterprise platform." },
    { when: "Apr 2024 – Aug 2025", role: "Lead UI/UX Designer", org: "Dot Ai", place: "Las Vegas, Nevada", note: "Defined product architecture, navigation and end-to-end user journeys." },
    { when: "Jan 2024 – Apr 2024", role: "Product Designer", org: "Nuvama Wealth", place: "Bengaluru", note: "Design for enterprise and financial platforms: user journeys, interaction models and information architecture." },
    { when: "Dec 2021 – Dec 2023", role: "UI/UX Designer", org: "DreamOrbit (Saksoft)", place: "Bengaluru", note: "End-to-end experiences for logistics and financial enterprise applications: Leadspeed, GMR task management, Fracht and CRIF." },
    { when: "Jun 2021 – Dec 2021", role: "Jr. UI/UX Designer", org: "Syncronext", place: "Bengaluru", note: "Supported design for IQnext and Mappit with research, wireframing and prototyping." },
    { when: "Feb 2021 – Apr 2021", role: "Web Designer", org: "Liberating Solution", place: "", note: "Custom service and e-commerce websites for Australian and US clients." },
];

export const EDUCATION = [
    { title: "Master's in UX with AI Specialization", org: "O.P. Jindal University" },
    { title: "B.Tech, Electronics & Electrical Engineering", org: "KIIT University" },
    { title: "Google UX Design Professional Certificate", org: "Coursera" },
    { title: "Fundamentals of User Experience Design", org: "LinkedIn Learning" },
    { title: "UI/UX Product Design Bootcamp", org: "" },
];

// Chapter 05. Coordinates are the places themselves; field notes and frames
// are Arpan's to add (Instagram and Facebook cannot be read automatically).
export const PLACES = [
    { id: "Ladakh", coords: "34.15°N 77.58°E", alt: "3,500 m" },
    { id: "Himachal", coords: "31.10°N 77.17°E", alt: "2,200 m" },
    { id: "Parvati Valley", coords: "32.01°N 77.35°E", alt: "1,640 m" },
    { id: "Darjeeling", coords: "27.04°N 88.26°E", alt: "2,040 m" },
    { id: "Bardhaman", coords: "23.23°N 87.86°E", alt: "30 m" },
    { id: "Jharkhand", coords: "23.61°N 85.28°E", alt: "" },
    { id: "Bengaluru", coords: "12.97°N 77.59°E", alt: "920 m" },
];

export const NEEDED = "Original needed";
