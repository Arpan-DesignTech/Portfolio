export const DESIGNER = {
    name: "Arpan Chatterjee",
    role: "Senior Product Designer / Creative Technologist",
    siteTitle: "The Long Way Around",
    email: "arpanchatterjee221@gmail.com",
    linkedin: "https://www.linkedin.com/in/arpan-chatterjee-designer/",
    instagram: "https://www.instagram.com/arpanchatterjeedesign/",
    facebook: "https://www.facebook.com/arp.fig",
    youtube: "https://www.youtube.com/@motoyatra_id",
    location: "Bangalore, India",
    studio: "Founder of arp.fig studio",
    tagline: "Every journey starts with a frame.",
    creed: "I observe. I explore. I understand. I design.",
    philosophy:
        "Through a human-centric design approach, I specialize in transforming conceptual ideas into captivating interactive experiences that enable brands to stand out in the digital era.",
};

export const PROCESS = [
    { step: "Discover", note: "understand the people and the problem." },
    { step: "Define", note: "find what matters most." },
    { step: "Structure", note: "organise the information and the flow." },
    { step: "Design", note: "shape the interface with care." },
    { step: "Refine", note: "polish every state and detail." },
];

export const EXPERTISE = [
    "Product strategy",
    "UX research",
    "Interaction design",
    "Design systems",
    "Prototyping",
    "AI-assisted design",
    "Photography",
    "Cinematography",
    "Visual storytelling",
];

export const ACCENTS = {
    amber: "#f5a623",
    cyan: "#38bdf8",
    violet: "#818cf8",
};

// Camera views per destination. Positions are tuned to the procedural world
// layout built in src/world/world.js (city ~ (12,0,-2), ridges at z -60..-95).
export const OVERVIEW = { pos: [0, 12, 36], target: [0, 9, -16] };
export const INTRO_CAM = { pos: [0, 26, 100], target: [0, 10, -10] };

export const DESTINATIONS = [
    {
        id: "selected_work",
        index: "01",
        title: "The Workshop",
        nav: "Work",
        subtitle: "Product design case studies",
        coords: "27°43'N · 85°19'E",
        accent: "amber",
        contentKey: "work",
        anchor: [11, 14, -4],
        view: { pos: [20, 6.5, 7], target: [11, 10, -4] },
    },
    {
        id: "photography",
        index: "02",
        title: "Light & Shadow",
        nav: "Photo & Film",
        subtitle: "Photography & cinematography",
        coords: "28°14'N · 84°02'E",
        accent: "cyan",
        contentKey: "photo",
        anchor: [-34, 32, -72],
        view: { pos: [-14, 24, -44], target: [-34, 30, -72] },
    },
    {
        id: "beginnings",
        index: "03",
        title: "Origin Ridge",
        nav: "Beginnings",
        subtitle: "Creative beginnings",
        coords: "27°42'N · 85°19'E",
        accent: "violet",
        contentKey: "beginnings",
        anchor: [-52, 26, -50],
        view: { pos: [-34, 14, -26], target: [-52, 24, -50] },
    },
    {
        id: "career",
        index: "04",
        title: "The Places That Shaped Me",
        nav: "Career",
        subtitle: "Professional career",
        coords: "28°35'N · 83°49'E",
        accent: "amber",
        contentKey: "career",
        anchor: [-4, 26, -36],
        view: { pos: [2, 16, -16], target: [-4, 22, -36] },
    },
    {
        id: "travel",
        index: "05",
        title: "Outside the Frame",
        nav: "Travel",
        subtitle: "Travel stories & passages",
        coords: "32°14'N · 77°11'E",
        accent: "cyan",
        contentKey: "travel",
        anchor: [22, 28, -62],
        view: { pos: [36, 18, -34], target: [22, 26, -62] },
    },
    {
        id: "contact",
        index: "06",
        title: "The Next Destination",
        nav: "Contact",
        subtitle: "Say hello",
        coords: "12°58'N · 77°35'E",
        accent: "amber",
        contentKey: "contact",
        anchor: [26, 11.5, 6],
        view: { pos: [36, 8, 15], target: [26, 10, 6] },
    },
];

// ---- Panel content. Anything inside [brackets] or tagged EDITABLE PLACEHOLDER
// is intentional placeholder copy awaiting Arpan's verified projects, dates and
// final assets. Everything else is carried over from his own v1 portfolio copy.
export const PANEL = {
    work: {
        lead: "The Workshop — where loose thoughts become refined interfaces. I build user-first web products with teams and startups, with work that has driven 25% higher retention and 15% better customer satisfaction. Case study details below are placeholders until the final research, screens and metrics are supplied.",
        cases: [
            {
                title: "[Case study 01 — project title]",
                tag: "[Domain — e.g. B2B SaaS]",
                desc: "Editable placeholder. Replace with the problem, your role, the process you followed and the outcome.",
                metric: "[Verified metric — editable]",
            },
            {
                title: "[Case study 02 — project title]",
                tag: "[Domain — e.g. design systems]",
                desc: "Editable placeholder. Swap in the brief, the constraints, the exploration and the shipped result.",
                metric: "[Verified metric — editable]",
            },
            {
                title: "[Case study 03 — project title]",
                tag: "[Domain — e.g. creative technology]",
                desc: "Editable placeholder. Add the narrative, key screens and what changed after launch.",
                metric: "[Verified metric — editable]",
            },
        ],
    },
    photo: {
        lead: "Photography and cinematography came first — before interfaces, before systems. The live feed is on Instagram and Facebook; the frames below are placeholders until final images are chosen.",
        links: [
            { label: "Instagram · @arpanchatterjeedesign", href: "https://www.instagram.com/arpanchatterjeedesign/", kind: "instagram" },
            { label: "Facebook · arp.fig", href: "https://www.facebook.com/arp.fig", kind: "facebook" },
        ],
        series: [
            {
                img: "/images/photo-mountain.jpg",
                title: "[Series title — placeholder]",
                meta: "[Medium · Location · Year]",
                note: "Editable placeholder — drop in a mountain frame and the story behind the shutter.",
            },
            {
                img: "/images/photo-city.jpg",
                title: "[Cinematography reel — placeholder]",
                meta: "[Camera · City · Runtime]",
                note: "Editable placeholder — link or embed the final cut when it is ready.",
            },
        ],
    },
    beginnings: {
        lead: "I started by capturing moments. Photography and cinematography came first, then a B.Tech in Electrical & Electronics Engineering at KIIT University (2016–2020). Each one taught me something I still design with.",
        quote: "Through a human-centric design approach, I specialize in transforming conceptual ideas into captivating interactive experiences that enable brands to stand out in the digital era.",
        slots: [
            "[Placeholder — first camera & darkroom prints]",
            "[Placeholder — engineering notebooks]",
            "[Placeholder — first coded screens]",
        ],
    },
    career: {
        lead: "Different industries. Different problems. One evolving mindset. From web design for Australian and US clients to leading UI/UX at an AI company.",
        milestones: [
            {
                year: "Aug 2025 – Apr 2026",
                role: "Senior UI/UX Designer",
                org: "Dot AI",
                note: "Worked with design and product teams to raise the quality of the product experience.",
            },
            {
                year: "Apr 2024 – Aug 2025",
                role: "Lead UI/UX Designer",
                org: "Dot AI",
                note: "Turned briefs from department leads into shared direction and led design delivery.",
            },
            {
                year: "Jan 2024 – Apr 2024",
                role: "Product Designer",
                org: "Nuvama Wealth",
                note: "Product design for financial services, working closely with product teams.",
            },
            {
                year: "Dec 2021 – Dec 2023",
                role: "User Experience Designer",
                org: "DreamOrbit",
                note: "Research, personas, wireframes, prototypes, usability testing and accessible design, delivered with developers and product managers.",
            },
            {
                year: "Jun 2021 – Dec 2021",
                role: "Junior UI/UX Designer",
                org: "Synconext",
                note: "Prototyped and shipped UI/UX directly with the CEO in a lean research, design, test and iterate loop.",
            },
            {
                year: "Feb 2021 – Apr 2021",
                role: "Web Designer",
                org: "Liberating Solution",
                note: "Custom service and e-commerce websites for Australian and US clients, plus social branding.",
            },
        ],
        education: [
            {
                year: "2025 – 2026",
                title: "Master's degree, UX with AI specialisation",
                org: "O.P. Jindal University",
            },
            {
                year: "2016 – 2020",
                title: "B.Tech, Electrical & Electronics Engineering",
                org: "KIIT University",
            },
        ],
        tools: ["Figma", "Adobe XD", "Sketch", "InVision", "Illustrator", "Photoshop", "InDesign"],
    },
    travel: {
        lead: "The best ideas don't always happen at a desk. Travel photography, motorcycle journeys and visual experiments. The rides are on Moto Yatra on YouTube; the dispatches below are placeholders.",
        links: [
            { label: "YouTube · Moto Yatra", href: "https://www.youtube.com/@motoyatra_id", kind: "youtube" },
        ],
        stories: [
            {
                img: "/images/travel-1.jpg",
                title: "[Dispatch title — placeholder]",
                meta: "[Route · Altitude]",
                note: "Editable placeholder — a short note from the saddle goes here.",
            },
            {
                img: "/images/travel-2.jpg",
                title: "[Dispatch title — placeholder]",
                meta: "[Route · Altitude]",
                note: "Editable placeholder — what the road taught you, in one paragraph.",
            },
        ],
    },
    contact: {
        lead: "Still exploring. Still designing. Let's create something extraordinary.",
        availability: "[Availability — editable placeholder, e.g. open for select projects]",
    },
};
