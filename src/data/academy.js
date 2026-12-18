export const mentorDialogue = [
  'Welcome, adventurer. The crystal in the middle of the room shows how Josh’s skills connect. Pick a glowing node to see where he used it.',
  'Looking for a specific tool? The open book beside my desk lists learned skills by subject. The small blue orb across the room holds the research journal.',
  'Try the training dummies under the east windows. Each round explains its answers. Your score stays here in the training hall.',
  'The trophy cabinet holds project milestones. For screenshots and source code, head down the stairs and visit the gallery inside the red Projects House.',
]

export const reading = [
  {
    id: 'react',
    title: 'Sharing state between components',
    url: 'https://react.dev/learn/sharing-state-between-components',
  },
  {
    id: 'ts',
    title: 'Narrowing types',
    url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html',
  },
  {
    id: 'kotlin',
    title: 'Kotlin for Android',
    url: 'https://developer.android.com/kotlin',
  },
  { id: 'flutter', title: 'Flutter documentation', url: 'https://docs.flutter.dev/' },
]

export const drills = [
  {
    level: 'Beginner',
    tasks: [
      {
        topic: 'JavaScript',
        question: 'What does [2, 3, 4].filter(n => n % 2 === 0) return?',
        options: ['[3]', '[2, 4]', '6'],
        correct: 1,
        explanation:
          'The remainder is zero for even numbers. Filter keeps the two values that pass the test.',
      },
      {
        topic: 'HTML & CSS',
        question:
          'Which element supports keyboard activation for a “Save” action without custom key handlers?',
        options: ['A button', 'A div with a pointer cursor', 'A bold span'],
        correct: 0,
        explanation: 'A native button receives focus and supports both Enter and Space.',
      },
      {
        topic: 'Programming logic',
        question: 'A door opens when hasKey && !locked is true. Which values will open it?',
        options: ['Both true', 'Both false', 'hasKey true, locked false'],
        correct: 2,
        explanation: 'Both sides of && must be true. The ! operator reverses locked.',
      },
    ],
  },
  {
    level: 'Intermediate',
    tasks: [
      {
        topic: 'TypeScript',
        question:
          'A value is typed as string | number. Which check allows value.toUpperCase() inside the branch?',
        options: ['typeof value === "string"', 'value !== null', 'Boolean(value)'],
        correct: 0,
        explanation: 'A typeof check narrows this union to string, which provides toUpperCase().',
      },
      {
        topic: 'SQL',
        question:
          'Which clause keeps only rows where the score is at least 80, including 80 itself?',
        options: ['ORDER BY score', 'WHERE score > 80', 'WHERE score >= 80'],
        correct: 2,
        explanation: 'WHERE filters the rows. The >= comparison includes the boundary value.',
      },
      {
        topic: 'REST APIs',
        question: 'Which HTTP method is intended to read a recipe without changing it?',
        options: ['PATCH', 'GET', 'DELETE'],
        correct: 1,
        explanation:
          'GET requests a representation of a resource. PATCH applies changes and DELETE removes it.',
      },
    ],
  },
  {
    level: 'Advanced',
    tasks: [
      {
        topic: 'Software testing',
        question:
          'A field accepts whole numbers from 1 to 100. Which test set covers both sides of both boundaries?',
        options: ['1, 50, 100', '0, 1, 100, 101', '0, 50, 101'],
        correct: 1,
        explanation:
          'Pair each valid limit with its nearest invalid neighbor to catch off-by-one mistakes.',
      },
      {
        topic: 'Account recovery',
        question:
          'An account recovery link has expired. What should the server do before allowing a password change?',
        options: [
          'Trust an email typed into the form',
          'Trust the browser’s clock',
          'Require a fresh, valid recovery token',
        ],
        correct: 2,
        explanation:
          'The server must verify the token and its expiry before it accepts the change.',
      },
      {
        topic: 'Asynchronous JavaScript',
        question:
          'Two searches run at once. The older response arrives last. How can the UI keep the latest results?',
        options: [
          'Only apply the response matching the current request ID',
          'Always display the last response to arrive',
          'Delay both results by one second',
        ],
        correct: 0,
        explanation:
          'A request ID ties the response to the active search even when responses arrive out of order.',
      },
    ],
  },
]
