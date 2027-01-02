export const profile = {
  name: 'Ethan Vletter',
  role: 'Software Developer',
  // the hero text: label (small, above), headline (big), subline (optional, leave '' for none)
  hero: {
    label: 'Software Developer',
    headline: 'Ethan Vletter',
    subline: 'I build software solutions and full-stack web apps that make everyday life as efficient as possible. "I can make it happen."',
  },
  // the second fact under the hero, beside 'Based in' (set to null to show only 'Based in')
  focus: { label: 'Focus', value: 'Full-stack development' } as { label: string; value: string } | null,
  location: 'Gauteng, South Africa',
  // what the contact buttons and the top bar say
  contactLabel: 'Contact me',
  email: 'ethan.vletter@gmail.com',
  github: 'https://github.com/EthanVletter',
  linkedin: 'https://www.linkedin.com/in/ethan-vletter/',
  resume: '/Ethan-Vletter-Resume.pdf',
  about: [
    'I am a software developer based in Gauteng, South Africa, with a BSc in Computer Science from the University of Pretoria.',
    'I like figuring out how things work and I enjoy a complex problem. Most of what I build are full-stack web apps, and I care about making them feel fast and simple to use.',
    'Outside of work, most of my screen time goes to personal development and video games. Away from the screen, you can find me around motorcycles, cars, and guitars.',
  ],
  interests: ['Full-stack web apps', 'Problem solving', 'Personal development', 'Video games', 'Motorcycles and cars', 'Guitars'],
}

// newest first; work and study share one timeline. Each point is one bullet.
export const timeline: {
  type: 'work' | 'education'
  title: string
  place: string
  period: string
  points: string[]
}[] = [
  {
    type: 'work',
    title: 'SAP Software Developer',
    place: 'Lark & Stern Core Services',
    period: '2026 - present',
    points: [
      'Build XSteps and related SAP functionality for manufacturing',
      'Built a React, Next.js and Node app for tracking change requests, budgets and approvals, with live locking so several people can work in it at once, and local saving for low latency on any continent',
      'Web development for the company site',
      'Arduino code for ESP32 electronics, with 3D printed parts for demonstrations',
    ],
  },
  {
    type: 'education',
    title: 'BSc Computer Science',
    place: 'University of Pretoria',
    period: '2022 - 2025',
    points: [
      'Capstone: B.R.A.D., a bot that analyses and reports abusive domains with containerised microservices',
      'DevOps engineer on the capstone: Docker, GitHub workflows and CI/CD',
      'Group projects in databases, web development and design patterns in C++',
    ],
  },
  {
    type: 'education',
    title: 'National Senior Certificate',
    place: 'Hoërskool Jeugland, Kempton Park',
    period: '2017 - 2021',
    points: [],
  },
]
