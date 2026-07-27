import { nav, hero, about, skills, projects, contact } from "./data.js";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------------------------------------------------------------- Rendering

function renderNav() {
  const list = document.getElementById("nav-links");
  list.innerHTML = nav.map((item) => `<li><a href="${item.href}">${item.label}</a></li>`).join("");
}

function renderHero() {
  document.getElementById("hero-greeting").textContent = hero.greeting;
  document.getElementById("hero-name").textContent = hero.name;
  document.getElementById("hero-role").textContent = hero.role;
  document.getElementById("cv-link").setAttribute("href", hero.cvHref);
  document.getElementById("contact-link").setAttribute("href", hero.contactHref);
}

function renderRichText(parts) {
  return parts
    .map((part) => (typeof part === "string" ? part : `<span style="color: ${part.color}">${part.text}</span>`))
    .join("");
}

function renderAbout() {
  const textCol = document.getElementById("about-text");
  textCol.innerHTML = about.paragraphs.map((p, i) => `<p class="reveal" data-reveal="up" style="--i:${i}">${renderRichText(p)}</p>`).join("");

  const imageCol = document.getElementById("about-images");
  imageCol.innerHTML = about.images
    .map((src, i) => `<div class="card reveal" data-reveal="scale" style="--i:${i}"><img class="aboutme-image" src="${src}" alt="Photo of Ethan" loading="lazy" /></div>`)
    .join("");

  const skillsGrid = document.getElementById("skills-grid");
  skillsGrid.innerHTML = skills
    .map((s, i) => `<img class="lang-icon reveal" data-reveal="up" style="--i:${i}" src="${s.icon}" alt="${s.alt}" loading="lazy" />`)
    .join("");
}

function renderProjects() {
  const grid = document.getElementById("projects-grid");
  grid.innerHTML = projects
    .map(
      (p, i) => `
      <div class="flip-card reveal" data-reveal="up" style="--i:${i}" tabindex="0" role="button" aria-pressed="false" aria-label="${p.title}, click or press enter to flip">
        <div class="flip-card-inner">
          <div class="flip-card-front">
            <img class="flip-card-image" src="${p.image}" alt="${p.title}" loading="lazy" />
            <div class="title">${p.title}</div>
            <p>Click me!</p>
          </div>
          <div class="flip-card-back">
            <div class="title">${p.title}</div>
            <p>${p.description}</p>
            <p class="flip-card-tags">${p.tags}</p>
          </div>
        </div>
      </div>`
    )
    .join("");

  grid.querySelectorAll(".flip-card").forEach((card) => {
    const flip = () => {
      const flipped = card.classList.toggle("flipped");
      card.setAttribute("aria-pressed", String(flipped));
    };
    card.addEventListener("click", flip);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        flip();
      }
    });
  });
}

function renderContact() {
  const grid = document.getElementById("contact-grid");
  grid.innerHTML = contact
    .map(
      (c, i) => `
      <div class="logo-block reveal" data-reveal="up" style="--i:${i}">
        <a href="${c.href}" target="_blank" rel="noopener">
          <div class="logo-block-inner">
            <p class="logoheading">${c.name}</p>
            <img class="logo" src="${c.icon}" alt="${c.name} logo" loading="lazy" />
            <p class="logoheading">${c.label}</p>
          </div>
        </a>
      </div>`
    )
    .join("");
}

// ---------------------------------------------------------------- Behaviour

function initRevealAnimation() {
  const revealEls = document.querySelectorAll(".reveal");

  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("in-view"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealEls.forEach((el) => observer.observe(el));
}

function initActiveNavHighlight() {
  const sections = document.querySelectorAll("main > section[id]");
  const links = document.querySelectorAll("#nav-links a");

  const setActive = (id) => {
    links.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${id}`));
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(visible.target.id);
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

function initMobileNav() {
  const toggle = document.getElementById("nav-toggle");
  const links = document.getElementById("nav-links");

  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  links.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

// -------------------------------------------------------------------- Init

renderNav();
renderHero();
renderAbout();
renderProjects();
renderContact();

initMobileNav();
initActiveNavHighlight();
initRevealAnimation();
