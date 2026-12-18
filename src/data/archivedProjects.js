// Historical records kept outside the public portfolio and its production bundle.
import { profile } from './profile.js'

export const archivedProjects = [
  {
    id: 'mykitchen',
    title: 'MyKitchen',
    shortDescription: 'Collect and share recipes that fit a dorm kitchen, right from your phone.',
    category: 'Android',
    status: 'Source available',
    fullDescription: 'An Android recipe manager for people cooking in dorm kitchens.',
    problem: 'Students need a way to keep recipes suited to the space and equipment they have.',
    objective: 'Make dorm-friendly recipes easy to collect and share on a phone.',
    contribution: 'I worked on the Android interface and connected screens to the API.',
    decision:
      'Jetpack Compose renders the screens. ViewModels keep screen state separate from the API client.',
    features: ['Recipe dashboard', 'Add a recipe', 'Profile management'],
    technologies: ['Kotlin', 'Jetpack Compose', 'Retrofit'],
    image: '/kitchen.svg',
    screenshots: [
      ['/kitchen-login.webp', 'MyKitchen sign-in screen'],
      ['/kitchen-register.webp', 'Registration with field validation'],
      ['/kitchen-dashboard.webp', 'Recipe dashboard with quick actions'],
    ],
    alt: 'Illustration of a steaming bowl and chopsticks',
    githubUrl: `${profile.github}/Mykitchen_android`,
  },
  {
    id: 'portfolio-village',
    title: 'Portfolio Village',
    shortDescription: 'Explore a pixel-art village, meet Georgy and Alex, and visit the arcade.',
    category: 'Web',
    status: 'Playable here',
    fullDescription: 'A pixel-art village where each house opens a chapter of this portfolio.',
    problem:
      'An interactive map can slow down a visitor who just needs a project or an email address.',
    objective: 'Offer a short path to every section while keeping the village fun to explore.',
    contribution: 'I built the village navigation and added game sounds, music and Snake.',
    decision:
      'Both views share the same content. The map adds character movement to ordinary section navigation.',
    features: [
      'Village travel and conversations',
      'Georgy and Alex',
      'Skill tree',
      'Portfolio terminal',
      'Snake arcade',
    ],
    technologies: ['React', 'Vite', 'Web Audio'],
    image: '/village.jpg',
    screenshots: [['/village.jpg', 'The playable village and its five destinations']],
    alt: 'Forest paths on the portfolio village map',
    githubUrl: `${profile.github}/Personal-Portfolio`,
  },
]
