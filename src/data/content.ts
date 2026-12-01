/**
 * The only source of claims on the site. Career facts up to Sep 2026 come from
 * Rahul_Resume_2k26.pdf (Oct 2026) and public store / site listings. The Rentdigi & GSK
 * entry describes the four public sites as they read on 2026-12-01; its role title and
 * dates are not on the résumé, so they are kept general until confirmed.
 * Every product is shown inside the company that owns it.
 * No phone number or e-mail appears anywhere on the page: contact is the form.
 */

export const PERSON = {
  name: 'Rahul Rajput',
  role: 'Full-Stack & Mobile Engineer',
  location: 'Mohali, Punjab, India',
  locationShort: 'Mohali, India',
  timezone: 'Asia/Kolkata',
  timezoneLabel: 'IST',
  linkedin: 'https://www.linkedin.com/in/rahul-rajput-828a71216/',
  github: 'https://github.com/RahulRajput025',
  resume: 'Rahul-Rajput-Resume.pdf',
} as const

export type TechIcon = 'react' | 'mobile' | 'node' | 'ts'

export const HERO = {
  availability: 'Available for freelance & collaborative work',
  lead: 'Three-plus years leading React, React Native and Node.js products that are live today — on the web, Google Play and the App Store.',
  stats: [
    { value: 3, suffix: '+', label: 'years shipping' },
    { value: 4, suffix: '', label: 'companies' },
    { value: 9, suffix: '', label: 'store listings' },
  ] as { value: number; suffix: string; label: string }[],
  chips: [
    { label: 'React', icon: 'react' },
    { label: 'Node.js', icon: 'node' },
    { label: 'React Native', icon: 'mobile' },
    { label: 'TypeScript', icon: 'ts' },
  ] as { label: string; icon: TechIcon }[],
} as const

export type Surface = 'Web' | 'Android' | 'iOS' | 'Backend'
export type LinkKind = 'site' | 'play' | 'appstore' | 'github'
/** 3D figures stand in for work that has no public preview */
export type FigureKind = 'childcare' | 'migration' | 'chat' | 'campus' | 'angular' | 'heart' | 'cap' | 'shop'

export type Project = {
  id: string
  name: string
  /** what it is, one line */
  what: string
  /** what is in it, or what I did on it, one line */
  built: string
  surfaces: Surface[]
  stack: string[]
  links: { label: string; href: string; kind: LinkKind }[]
  /** captures of the live site, three phone screens, or a 3D figure */
  preview: { kind: 'site' } | { kind: 'phones' } | { kind: 'figure'; figure: FigureKind; alt: string }
  note?: string
}

export type Company = {
  id: string
  name: string
  /** short name for the strip under the hero */
  short: string
  /** the company’s own icon, public/logos/<id>.webp; the tile behind it when white would hide it */
  logoTile?: string
  url?: string
  role: string
  period: string
  periodShort: string
  place: string
  summary: string
  /** who owns the products, in one line */
  owner: string
  /** two shades of the palette for this company’s stage and figures */
  tint: [string, string]
  projects: Project[]
}

/** Newest first. Everything shipped sits inside the company it was built for. */
export const COMPANIES: Company[] = [
  {
    id: 'rentdigi',
    name: 'Rentdigi & GSK Properties',
    short: 'Rentdigi & GSK',
    role: 'Full-Stack & Mobile Engineer',
    period: 'Present',
    periodShort: 'Now',
    place: 'Edmonton, Canada',
    summary: 'A rental ecosystem run from Edmonton, Alberta: a marketplace, a property-management platform, a rental company and their leader’s own site.',
    owner: 'Products of Rentdigi, Rentdigicare, GSK Properties and Sunny Dihana, worked on as part of my current role.',
    tint: ['#8d6bff', '#6f86ff'],
    projects: [
      {
        id: 'rentdigi',
        name: 'Rentdigi',
        what: 'Renter-first rental marketplace for Canada and the U.S.',
        built: 'Verified listings, AI-powered search, free landlord listings and a public Rent Index.',
        surfaces: ['Web'],
        stack: ['Next.js', 'React', 'Tailwind CSS'],
        links: [{ label: 'rentdigi.com', href: 'https://rentdigi.com', kind: 'site' }],
        preview: { kind: 'site' },
      },
      {
        id: 'gsk',
        name: 'GSK Properties',
        what: 'Rental homes and apartments across 14 communities in five Alberta cities.',
        built: 'Property search, maintenance requests, visitor parking and a live Alberta Rent Tracker.',
        surfaces: ['Web'],
        stack: ['Next.js', 'React', 'Tailwind CSS'],
        links: [{ label: 'gskproperties.ca', href: 'https://gskproperties.ca', kind: 'site' }],
        preview: { kind: 'site' },
      },
      {
        id: 'sunny',
        name: 'Sunny Dihana',
        what: 'Personal site of the founder of Rentdigi and Rentdigicare.',
        built: 'Ventures, portfolio and mentorship enquiries, in a dark editorial design.',
        surfaces: ['Web'],
        stack: ['Next.js', 'React', 'Tailwind CSS'],
        links: [{ label: 'sunnydihana.com', href: 'https://sunnydihana.com', kind: 'site' }],
        preview: { kind: 'site' },
      },
      {
        id: 'rentdigicare',
        name: 'Rentdigicare',
        what: 'Property-management platform for owners, managers and contractors.',
        built: 'Online maintenance, vacancies, vendors and tenant screening in one place.',
        surfaces: ['Web'],
        stack: ['React', 'Bootstrap'],
        links: [{ label: 'rentdigicare.com', href: 'https://rentdigicare.com', kind: 'site' }],
        preview: { kind: 'site' },
      },
    ],
  },
  {
    id: 'vedicvaibhav',
    name: 'Vedic Vaibhav Dot Com Pvt Ltd',
    short: 'Vedic Vaibhav',
    url: 'https://vedicvaibhav.com',
    role: 'Software Engineer · Technical Lead',
    period: 'Aug 2024 – Sep 2026',
    periodShort: '2024 – 2026',
    place: 'India',
    summary: 'Led engineering for the company’s consumer platforms, their Android and iOS apps, and ChildcarePro — architecture, delivery, code reviews and releases, end to end.',
    owner: 'All five are products of Vedic Vaibhav Dot Com Pvt Ltd, engineered under my technical lead.',
    tint: ['#a36bff', '#7f7bff'],
    projects: [
      {
        id: 'vedicvaibhav',
        name: 'Vedic Vaibhav',
        what: 'Flagship platform for online puja, chadhava and prasad booking from temples across India.',
        built: 'Led the React web app, the React Native apps and the Node.js APIs, with Razorpay payments, bookings and orders.',
        surfaces: ['Web', 'Android', 'iOS'],
        stack: ['React', 'React Native', 'Node.js', 'MongoDB', 'Razorpay'],
        links: [
          { label: 'vedicvaibhav.com', href: 'https://vedicvaibhav.com', kind: 'site' },
          { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.rahulrajput025.client', kind: 'play' },
          { label: 'App Store', href: 'https://apps.apple.com/in/app/vedicvaibhav/id6765667844', kind: 'appstore' },
        ],
        preview: { kind: 'site' },
      },
      {
        id: 'astrovaibhav',
        name: 'Astro Vaibhav',
        what: 'Astrologer consultations by chat and call, billed by the minute.',
        built: 'Real-time chat and voice on WebSockets, per-minute wallet billing, AI astrology chat and automated Kundali reports.',
        surfaces: ['Web', 'Android'],
        stack: ['Node.js', 'WebSockets', 'React Native', 'Python', 'Razorpay'],
        links: [
          { label: 'astrovaibhav.com', href: 'https://astrovaibhav.com', kind: 'site' },
          { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.rahulrajput025.astro', kind: 'play' },
        ],
        preview: { kind: 'site' },
      },
      {
        id: 'childcarepro',
        name: 'ChildcarePro',
        what: 'Childcare management platform for Australian providers.',
        built: 'Enrolments, attendance, billing and CCS compliance reporting in one dashboard.',
        surfaces: ['Web'],
        stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
        links: [],
        preview: { kind: 'figure', figure: 'childcare', alt: 'A 3D scene: a childcare house, toy blocks, a ring stacker and an attendance dashboard' },
        note: 'Private B2B platform',
      },
      {
        id: 'vedicshop',
        name: 'Vedic Shop',
        what: 'Spiritual products e-commerce with its own Android and iOS apps.',
        built: 'Catalogue, cart and orders on shared accounts, wallet and payments.',
        surfaces: ['Web', 'Android', 'iOS'],
        stack: ['React Native', 'Node.js', 'MongoDB'],
        links: [
          { label: 'vedicshop.store', href: 'https://vedicshop.store', kind: 'site' },
          { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.nirmanyu.NewVedicShop', kind: 'play' },
          { label: 'App Store', href: 'https://apps.apple.com/in/app/vedic-shop/id6766175387', kind: 'appstore' },
        ],
        preview: { kind: 'site' },
      },
      {
        id: 'panditji',
        name: 'Pandit Ji At Request',
        what: 'On-demand pandit booking for puja, havan and ceremonies.',
        built: 'Booking, scheduling and payments in one flow, plus a pandit-side app.',
        surfaces: ['Web', 'Android', 'iOS'],
        stack: ['React', 'React Native', 'Node.js', 'Razorpay'],
        links: [
          { label: 'panditjiatrequest.com', href: 'https://panditjiatrequest.com', kind: 'site' },
          { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.panditJiAtReqapp', kind: 'play' },
          { label: 'App Store', href: 'https://apps.apple.com/in/app/pandit-ji-at-request/id6762001802', kind: 'appstore' },
        ],
        preview: { kind: 'phones' },
      },
    ],
  },
  {
    id: 'mind2web',
    name: 'Mind2Web LLP',
    short: 'Mind2Web',
    url: 'https://mind2web.io',
    role: 'Associate Software Developer',
    period: 'Aug 2023 – May 2024',
    periodShort: '2023 – 2024',
    place: 'Mohali',
    summary: 'Built features and led the backend migration of a large Dutch drop-shipping platform, and engineered a real-time chat system.',
    owner: 'Delivered as part of the Mind2Web team.',
    tint: ['#6f86ff', '#9c7bff'],
    projects: [
      {
        id: 'servicepoints',
        name: 'Service Points',
        what: 'Netherlands-based drop-shipping platform.',
        built: 'Backend moved from PHP to Node.js, database from MySQL to MongoDB.',
        surfaces: ['Web'],
        stack: ['Node.js', 'React', 'MongoDB'],
        links: [{ label: 'servicepoints.nl', href: 'https://www.servicepoints.nl', kind: 'site' }],
        preview: { kind: 'figure', figure: 'migration', alt: 'A 3D scene: parcels crossing a belt from an old PHP server to a new Node.js server' },
      },
      {
        id: 'chat',
        name: 'Real-time chat',
        what: 'Horizontally scalable messaging.',
        built: 'Redis Pub/Sub fan-out so chat scales across server instances.',
        surfaces: ['Backend'],
        stack: ['Node.js', 'Redis', 'WebSockets'],
        links: [],
        preview: { kind: 'figure', figure: 'chat', alt: 'A 3D scene: messages travelling from a hub to three chat bubbles' },
      },
    ],
  },
  {
    id: 'impavid',
    name: 'Impavid Technologies',
    short: 'Impavid',
    url: 'https://impavid.in',
    role: 'Web Developer Intern',
    period: 'Feb – Jun 2023',
    periodShort: '2023',
    place: 'Bangalore',
    summary: 'Delivered four live institutional and corporate websites and built two Angular applications in a five-month internship.',
    owner: 'Delivered for Impavid’s clients during the internship.',
    tint: ['#8a7bff', '#8fadff'],
    projects: [
      {
        id: 'sites',
        name: 'Four live websites',
        what: 'Atria University, RLJIT, Ghousia Group and Magsol Industry.',
        built: 'HTML, CSS, Bootstrap, JavaScript, PHP and MySQL.',
        surfaces: ['Web'],
        stack: ['PHP', 'MySQL', 'JavaScript'],
        links: [
          { label: 'RLJIT', href: 'https://rljit.in', kind: 'site' },
          { label: 'Atria', href: 'https://www.atriauniversity.edu.in', kind: 'site' },
        ],
        preview: { kind: 'figure', figure: 'campus', alt: 'A 3D scene: a university building with four website windows around it' },
      },
      {
        id: 'angular',
        name: 'Angular applications',
        what: 'A blog and a CRUD application.',
        built: 'Angular with Firebase, and Angular with Node.js and MongoDB.',
        surfaces: ['Web'],
        stack: ['Angular', 'Firebase', 'MongoDB'],
        links: [
          { label: 'Blog', href: 'https://github.com/RahulRajput025/Angular-Blog-Website', kind: 'github' },
          { label: 'CRUD', href: 'https://github.com/RahulRajput025/Angular_Crud_App_small', kind: 'github' },
        ],
        preview: { kind: 'figure', figure: 'angular', alt: 'A 3D scene: a shield with the letter A between two application cards' },
      },
    ],
  },
]

export const SIDE_PROJECTS = [
  {
    id: 'heart',
    name: 'Heart Disease Predictor',
    what: 'Predicts risk from medical parameters — scikit-learn models served through Django.',
    href: 'https://github.com/RahulRajput025/Heart-disease-predictor',
    figure: 'heart',
    alt: 'A 3D heart beating over a pulse line',
  },
  {
    id: 'ecommerce',
    name: 'E-commerce web app',
    what: 'Payments, cart, wishlist, profiles and orders — PHP, MySQL and JavaScript.',
    href: 'https://github.com/RahulRajput025/ecommerce_updated-2k24-',
    figure: 'shop',
    alt: 'A 3D shopping bag with parcels around it',
  },
] as const satisfies readonly { id: string; name: string; what: string; href: string; figure: FigureKind; alt: string }[]

export const EDUCATION = {
  degree: 'B.Tech, Computer Science & Engineering',
  school: 'I.K. Gujral Punjab Technical University, Mohali',
  period: '2019 – 2023',
  cgpa: 8.03,
  figure: 'cap' as FigureKind,
  alt: 'A 3D graduation cap',
} as const

export type AreaId = 'frontend' | 'mobile' | 'backend' | 'motion'
export type Area = { id: AreaId; title: string; text: string; chips: string[]; demo: string }
export const EXPERTISE: Area[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    text: 'Dashboards, booking flows and storefronts, responsive at every size.',
    chips: ['React', 'Next.js', 'TypeScript', 'Redux', 'Angular'],
    demo: 'One layout resizing from desktop to tablet to phone width.',
  },
  {
    id: 'mobile',
    title: 'Mobile apps',
    text: 'One codebase, published and maintained on both stores.',
    chips: ['React Native', 'Google Play', 'App Store'],
    demo: 'A phone stepping through a list, a booking and a confirmation.',
  },
  {
    id: 'backend',
    title: 'Backend & real-time',
    text: 'APIs, WebSocket chat and calls, payments and the data behind them.',
    chips: ['Node.js', 'WebSockets', 'Redis', 'MongoDB', 'PostgreSQL', 'Razorpay'],
    demo: 'Requests travelling between a client, an API, a database, a cache and a socket server.',
  },
  {
    id: 'motion',
    title: 'Animation & 3D',
    text: 'Scroll motion, micro-interactions and WebGL. This site is the demo.',
    chips: ['Motion', 'CSS 3D', 'SVG', 'three.js'],
    demo: 'A value riding an easing curve beside a cube turning in 3D.',
  },
]
export const TOOLS = ['LLM integration', 'Python', 'Django', 'scikit-learn', 'AWS', 'cPanel', 'Git / GitHub', 'Postman', 'Figma']

export const CONTACT = {
  heading: 'Let’s build *something.*',
  lead: 'A freelance project or a collaboration — tell me what you need and I’ll reply by e-mail.',
  /**
   * FormSubmit AJAX endpoint. The first message triggers a one-time activation
   * e-mail to the inbox; after activation, FormSubmit also offers a random alias
   * (https://formsubmit.co/ajax/<alias>) that can replace the address here.
   */
  endpoint: 'https://formsubmit.co/ajax/rahulrajput02525@gmail.com',
  subject: 'New enquiry from the portfolio',
  needs: ['Frontend', 'Mobile app', 'Backend & APIs', 'Animation & 3D', 'Full product', 'Collaboration'],
  success: 'Sent. I’ll reply by e-mail.',
  error: 'That didn’t go through. Please try again, or write to me on LinkedIn.',
} as const

export const NAV = [
  { id: 'work', label: 'Experience' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'contact', label: 'Contact' },
] as const
