import { badges } from './badges.js'
import { profile } from './profile.js'

const catalog = {
  expensify: {
    title: 'Expensify',
    category: 'Personal Project',
    type: 'Expense & Inventory Tracker',
    shortDescription: 'Track expenses, installment payments and inventory in one place.',
    fullDescription:
      'An application designed to track expenses, installment records, and inventory-related information.',
    technologies: ['Next.js', 'React', 'Supabase'],
    image: '/expensify.svg',
    screenshots: [
      [
        '/screenshots/expensify.png',
        'Expensify homepage with expense, installment and inventory tracking',
      ],
    ],
    alt: 'A pixel-art ledger with a receipt and stacks of gold coins',
  },
  echoai: {
    title: 'EchoAI',
    category: 'Personal Project',
    type: 'Personal File Management Assistant',
    shortDescription: 'Upload and organize documents, then ask AI to find them in your own words.',
    fullDescription:
      'A cloud-based file management assistant that allows users to upload, organize, and retrieve documents through natural-language search.',
    objective: 'Use AI to find a document by describing its contents, even without the filename.',
    technologies: ['React', 'Vite', 'Node.js'],
    image: '/echo.svg',
    screenshots: [
      ['/screenshots/echoai.png', 'EchoAI workspace with a folder sidebar and file search chat'],
    ],
    alt: 'Illustration of a document in a chat bubble',
    githubUrl: `${profile.github}/EchoAI`,
  },
  jeepni: {
    title: 'JeepNi',
    category: 'Personal Project',
    type: 'Jeepney Route & Fare Tracker',
    shortDescription: 'A Cebu commute app for jeepney routes and fares, with Google Maps routing.',
    fullDescription:
      'A cross-platform Cebu commute application focused on jeepney routes and fare tracking, with Google Maps routing.',
    technologies: ['Flutter', 'Dart', 'Supabase'],
    image: '/jeepni.svg',
    alt: 'A colorful pixel-art jeepney on a Cebu street',
  },
  bitwise: {
    title: 'Bitwise',
    category: 'Academic Project',
    type: 'Interactive Computing Education Platform',
    shortDescription: 'Explore computing concepts through interactive lessons and practice tools.',
    fullDescription:
      'An interactive learning platform for computing concepts, lessons, and practice tools.',
    achievement: 'Selected among the Top 10 projects at Research TEKCON.',
    technologies: ['React', 'TypeScript'],
    image: '/bitwise.svg',
    screenshots: [
      [
        '/screenshots/bitwise-v2.png',
        'Bitwise homepage with logic lessons, calculators and digital circuits',
      ],
    ],
    alt: 'Illustration of binary digits flowing through a logic gate',
    githubUrl: `${profile.github}/BitwiseV2`,
  },
}

// Only these IDs can appear in the book, house, terminal and skill evidence.
export const projects = Object.freeze(
  ['expensify', 'echoai', 'jeepni', 'bitwise'].map((id) => {
    const project = catalog[id]
    return Object.freeze({
      id,
      ...project,
      status: project.githubUrl ? 'Source available' : undefined,
    })
  }),
)

export const learningPlan = {
  title: 'Cybersecurity Fundamentals',
  issuer: 'IBM SkillsBuild',
  date: 'October 2026',
  category: 'Learning plan',
}

const certificates = [
  ['ibm-ai', 'Artificial Intelligence Fundamentals', 'IBM SkillsBuild', 'July 2026'],
  [
    'cisco-cybersecurity',
    'Introduction to Cybersecurity',
    'Cisco Networking Academy',
    'September 2026',
  ],
  [
    'cisco-data-science',
    'Introduction to Data Science',
    'Cisco Networking Academy',
    'September 2026',
  ],
  ['ai-ready-asean', 'AI Ready ASEAN', 'ASEAN Foundation', 'October 2025'],
].map(([id, title, issuer, date]) => ({
  id,
  title,
  issuer,
  date,
  category: 'Certificate',
  image: '/certificates.svg',
}))

export const journalSections = {
  Projects: projects,
  Certificate: certificates,
  Badges: badges,
}
