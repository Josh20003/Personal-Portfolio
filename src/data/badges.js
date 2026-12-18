// Keep the supplied order for these undated records. Each window frames one
// original badge in the shared upload, without resampling or redrawing it.
export const badges = [
  {
    id: 'aws-cloud-architecting',
    shortTitle: 'Cloud Architecting',
    category: 'Cloud Computing',
    fullDescription:
      'Completed AWS Academy Cloud Architecting training focused on understanding cloud architecture concepts and AWS cloud solution design.',
    viewBox: '51 18 92 98',
  },
  {
    id: 'aws-cloud-foundations',
    shortTitle: 'Cloud Foundations',
    category: 'Cloud Computing',
    fullDescription:
      'Completed AWS Academy Cloud Foundations training covering fundamental cloud computing concepts and AWS services.',
    viewBox: '412 18 92 98',
  },
  {
    id: 'aws-generative-ai-foundations',
    shortTitle: 'Generative AI Foundations',
    category: 'Artificial Intelligence',
    fullDescription:
      'Completed AWS Academy Generative AI Foundations training focused on fundamental concepts of generative artificial intelligence.',
    viewBox: '773 18 92 98',
  },
].map((badge) => ({
  ...badge,
  title: 'AWS Academy ' + badge.shortTitle,
  issuer: 'AWS Academy',
  type: 'Training Badge',
  status: 'Trained',
  image: '/aws-academy-training.png',
}))

export const badgeSlots = 9

export function badgePages(entries) {
  return Array.from({ length: Math.ceil(entries.length / badgeSlots) }, (_, page) =>
    entries.slice(page * badgeSlots, (page + 1) * badgeSlots),
  )
}
