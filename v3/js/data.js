// Central content data. Keeping content separate from markup means the
// projects/skills/contact lists can be rendered generically here, and later
// dropped straight into React as props/state with no reshaping.

export const nav = [
  { label: "Home", href: "#top" },
  { label: "About Me", href: "#aboutme" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contactinfo" },
];

export const hero = {
  greeting: "Hello!",
  name: "Ethan",
  role: "Computer Science Student | Junior Software Engineer",
  cvHref: "../EthanVletter CV.pdf",
  contactHref: "#contactinfo",
};

export const about = {
  paragraphs: [
    [
      "I'm a 21 year old, final-year ",
      { text: "BSc Computer Science", color: "var(--vermilion)" },
      " student at the ",
      { text: "University of Pretoria", color: "var(--marian-blue)" },
      ", based in Kempton Park, Gauteng.",
    ],
    ["My main goal is to learn and expand my skill set. I want to grow both as a person and as a programmer."],
    [
      "I don't claim to know everything, but I love ",
      { text: "figuring out", color: "var(--vermilion)" },
      " how things work and I enjoy engaging with ",
      { text: "complex problems", color: "var(--marian-blue)" },
      ". Whether working independently or in a team, I want to build well-structured solutions.",
    ],
    [
      "I put ",
      { text: "a lot of effort", color: "var(--vermilion)" },
      " into my work and hope that it reflects in the results. I'm an ",
      { text: "open-minded", color: "var(--marian-blue)" },
      " person and I would appreciate constructive feedback to improve on myself and my work.",
    ],
    ["Unrelated — I also like video games and motorcycles :)"],
  ],
  images: ["/images/AboutMe1.jpg", "/images/AboutMe2.jpg", "/images/AboutMe3.jpg"],
};

export const skills = [
  { icon: "/images/logos/html-5-white.png", alt: "HTML5" },
  { icon: "/images/logos/css-3-white.png", alt: "CSS3" },
  { icon: "/images/logos/js.png", alt: "JavaScript" },
  { icon: "/images/logos/c-.png", alt: "C++" },
  { icon: "/images/logos/java.png", alt: "Java" },
];

export const projects = [
  {
    image: "/images/Presentation.png",
    title: "App concept presentation",
    description: "Collaboration on conceptualizing the design and presenting a mobile application.",
    tags: "Public speaking, group-work",
  },
  {
    image: "/images/Property_Viewing.png",
    title: "Property viewing website",
    description:
      "Developed a functional property listing website similar to Property24 including account creation and verification, property listing and viewing, and remembering user settings using browser cookies.",
    tags: "Public speaking, website creation, working under strict deadlines.",
  },
  {
    image: "/images/Movie_Rating.png",
    title: "Movie rating website",
    description:
      "Developed a functional movie-rating website with a group of members including account creation, finding movies, and seeing reviews as well as leaving a review; the site also gives movie recommendations using the phpMyAdmin data.",
    tags: "Public speaking, group-work, website creation, collaborative coding",
  },
  {
    image: "/images/Design_Patterns.png",
    title: "Design patterns in C++",
    description: "We created various projects to show the aspects of how design patterns can be used.",
    tags: "Group-work, understanding design patterns, working under strict deadlines",
  },
  {
    image: "/images/City_Builder.png",
    title: "City builder in C++",
    description:
      "I was part of a seven-member team that created a fully playable terminal city building game in C++, focusing on using design patterns to complete various goals and making different functions and files collaborate with each other.",
    tags: "Group-work, understanding design patterns, working under strict deadlines",
  },
];

export const contact = [
  { name: "GitHub", href: "https://github.com/EthanVletter", icon: "/images/logos/github.png", label: "EthanVletter" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/ethan-vletter/", icon: "/images/logos/linkedin.png", label: "ethan-vletter" },
  { name: "Mail", href: "mailto:ethan.vletter@gmail.com", icon: "/images/logos/google.png", label: "ethan.vletter@gmail.com" },
];
