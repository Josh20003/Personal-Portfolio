const givenNames = 'John Joshua'
const surname = 'Meñez'
const name = `${givenNames} L. ${surname}`
const displayName = `${givenNames} ${surname}`
const education = 'Cebu Institute of Technology – University'
const headline = 'Web & Android Developer'

// The original character profile and library dialogue use the shorter name and bio.
export const about = {
  name: displayName,
  headline,
  intro: `I am ${displayName}, a developer passionate about building web applications and Android experiences. I enjoy creating functional, user-focused solutions while continuously exploring cybersecurity and cloud computing. I am constantly learning new technologies and improving my ability to build secure, scalable, and meaningful software.`,
  education: `${education} (CIT-U)`,
  specialty: 'Web Development and Android Application Development.',
  interests: [
    { name: 'Web Development', icon: 'code' },
    { name: 'Android Development', icon: 'phone' },
    { name: 'Cybersecurity', icon: 'shield' },
    { name: 'Cloud Computing', icon: 'cloud' },
    { name: 'Software Engineering', icon: 'layers' },
    { name: 'Interactive Applications', icon: 'game' },
  ],
  resume: '',
}

export const profile = {
  name,
  heroName: `Josh ${surname}`,
  headline,
  education,
  degree: 'Bachelor of Science in Information Technology',
  graduation: 'June 2027',
  intro: `I am ${name}, an Information Technology student at ${education} with an interest in building web applications and Android experiences. I enjoy developing practical software solutions, exploring modern technologies, and continuously improving my technical skills. I am also interested in cybersecurity and cloud computing, particularly in understanding how to build secure, reliable, and scalable applications.`,
  location: 'Minglanilla, Cebu, Philippines',
  email: 'johnjoshmenez@gmail.com',
  github: 'https://github.com/Josh20003',
  linkedin: 'https://www.linkedin.com/in/joshmenez/',
  site: 'https://personal-portfolio-gules-nine-57.vercel.app/',
  links: [],
}

export const description = `${name} is an Information Technology student at ${education} and a web and Android developer in ${profile.location}. Explore his projects in an interactive RPG village.`
