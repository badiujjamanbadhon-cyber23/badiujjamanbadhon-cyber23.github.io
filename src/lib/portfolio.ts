import { z } from "zod";

export const DEFAULT_PIN = "1234";
export const STORAGE_KEY = "badhon-portfolio-v1";
const item = z.object({
  id: z.string(),
  title: z.string(),
  detail: z.string(),
  category: z.string(),
  image: z.string(),
  url: z.string(),
});
export const portfolioSchema = z.object({
  name: z.string(),
  shortName: z.string(),
  role: z.string(),
  tagline: z.string(),
  availability: z.string(),
  location: z.string(),
  email: z.string(),
  phone: z.string().default(""),
  bio: z.string(),
  philosophy: z.string(),
  stats: z.array(z.object({ id: z.string(), value: z.string(), label: z.string() })),
  photo: z.string(),
  zoom: z.number().min(1).max(2),
  photoX: z.number().min(0).max(100),
  photoY: z.number().min(0).max(100),
  skills: z.array(item),
  projects: z.array(item),
  experience: z.array(item),
  socials: z.array(item),
  sections: z.object({
    about: z.boolean(),
    skills: z.boolean(),
    work: z.boolean(),
    journey: z.boolean(),
    contact: z.boolean(),
  }),
  copy: z.record(z.string(), z.string()).default({}),
  badges: z
    .object({ specialty: z.boolean(), location: z.boolean() })
    .default({ specialty: true, location: true }),
  pin: z.string().regex(/^\d{4,8}$/),
});
export type Portfolio = z.infer<typeof portfolioSchema>;
export type PortfolioItem = z.infer<typeof item>;
export type Collection = "skills" | "projects" | "experience" | "socials";
function makeLegacyPortfolio(finance: string, brand: string): Portfolio {
  return {
    copy: {},
    badges: { specialty: true, location: true },
    name: "MD. Badiujjaman Badhon",
    shortName: "Badhon",
    role: "Creative designer & digital maker",
    tagline:
      "I turn thoughtful ideas into meaningful digital experiences.\nA little curiosity. A lot of craft. Always with purpose.",
    availability: "Available for projects & opportunities",
    location: "Bangladesh",
    email: "hello@example.com",
    phone: "",
    bio: "I’m Badhon — a curious mind with a love for design, technology, and the space where they meet. I enjoy turning complex challenges into simple, thoughtful experiences. From the first sketch to the final detail, I believe the best work is made with intention. Currently exploring new ideas and open to the next great collaboration.",
    philosophy: "Thoughtful by design.\nCuriosity over convention.\nDetails make the difference.",
    stats: [
      { id: "s1", value: "03+", label: "Years of exploration" },
      { id: "s2", value: "12+", label: "Projects crafted" },
      { id: "s3", value: "02", label: "Languages spoken" },
    ],
    photo: "",
    zoom: 1,
    photoX: 50,
    photoY: 50,
    skills: [
      {
        id: "k1",
        title: "UI / UX Design",
        detail: "Interfaces that feel right",
        category: "Design",
        image: "",
        url: "",
      },
      {
        id: "k2",
        title: "Brand Identity",
        detail: "Distinctive from the start",
        category: "Design",
        image: "",
        url: "",
      },
      {
        id: "k3",
        title: "Web Development",
        detail: "From concept to code",
        category: "Development",
        image: "",
        url: "",
      },
      {
        id: "k4",
        title: "Figma",
        detail: "My creative playground",
        category: "Tools",
        image: "",
        url: "",
      },
      {
        id: "k5",
        title: "Creative Thinking",
        detail: "A fresh perspective",
        category: "Design",
        image: "",
        url: "",
      },
      {
        id: "k6",
        title: "React & Tailwind",
        detail: "Building for the modern web",
        category: "Development",
        image: "",
        url: "",
      },
    ],
    projects: [
      {
        id: "p1",
        title: "Finova — finance, simplified",
        detail:
          "A calmer way to keep an eye on your finances. A concept exploring clarity, confidence, and everyday control.",
        category: "Product design",
        image: finance,
        url: "",
      },
      {
        id: "p2",
        title: "Lumora — naturally different",
        detail:
          "A fresh identity for a mindful skincare concept. Where a bold visual language meets a gentler everyday ritual.",
        category: "Brand identity",
        image: brand,
        url: "",
      },
    ],
    experience: [
      {
        id: "e1",
        title: "Independent Creative",
        detail: "Exploring digital products, brand identities, and thoughtful web experiences.",
        category: "2024 — Present",
        image: "",
        url: "",
      },
      {
        id: "e2",
        title: "Design & Technology",
        detail:
          "Building a foundation in visual communication, creative problem-solving, and development.",
        category: "2022 — 2024",
        image: "",
        url: "",
      },
    ],
    socials: [
      {
        id: "l1",
        title: "LinkedIn",
        detail: "",
        category: "",
        image: "",
        url: "https://www.linkedin.com/",
      },
      {
        id: "l2",
        title: "GitHub",
        detail: "",
        category: "",
        image: "",
        url: "https://github.com/",
      },
      {
        id: "l3",
        title: "Dribbble",
        detail: "",
        category: "",
        image: "",
        url: "https://dribbble.com/",
      },
    ],
    sections: { about: true, skills: true, work: true, journey: true, contact: true },
    pin: DEFAULT_PIN,
  };
}
export function makeDefaultPortfolio(network: string, lab: string, portrait = ""): Portfolio {
  const base = makeLegacyPortfolio(network, lab);
  const entry = (
    id: string,
    title: string,
    detail: string,
    category: string,
    image = "",
    url = "",
  ): PortfolioItem => ({ id, title, detail, category, image, url });
  return {
    ...base,
    role: "Software Engineering Graduate | Cyber Security",
    tagline:
      "Assessing vulnerabilities. Understanding networks. Strengthening defenses.\nReady to contribute to Cyber Security, IT Support, and Technical Operations.",
    availability: "Open to entry-level opportunities",
    location: "Khagan Bazar, Daffodil Road",
    email: "badiujjaman.badhon.bd@gmail.com",
    phone: "+8801782228894",
    photo: portrait,
    bio: "I’m Badhon, a Software Engineering graduate specializing in Cyber Security from Daffodil International University. My experience includes supporting vulnerability assessments, cybersecurity audits, security logging, and Linux-based labs. I completed a three-month cybersecurity internship at Backdoor Private Ltd. and supported practical learning as a Trainer Assistant at DIU’s Cyber Security Center. I’m seeking an entry-level opportunity in Cyber Security, IT Support, Network Support, or Technical Operations.",
    philosophy:
      "Test responsibly in controlled environments.\nDocument findings and practical remediation.\nCommunicate clearly and keep learning.",
    stats: [
      { id: "s1", value: "3.62", label: "B.Sc. CGPA / 4.00" },
      { id: "s2", value: "02", label: "Security lab projects" },
      { id: "s3", value: "02", label: "Bangla & English" },
    ],
    copy: {
      "specialty-label": "Core focus",
      specialty: "Cyber Security",
      "location-label": "Based in",
      "monogram-label": "Security with purpose",
      "about-eyebrow": "The person behind the work",
      "about-heading": "A curious mind.\nA security-first perspective.",
      "about-subtitle": "Software engineering foundations.\nHands-on security experience.",
      "story-label": "My background",
      "story-heading": "Understanding systems.\nBuilding stronger defenses.",
      "skills-eyebrow": "My technical toolkit",
      "skills-heading": "Skills for a safer digital world.",
      "work-eyebrow": "Projects & lab work",
      "work-heading": "Learning through practice.",
      "work-subtitle":
        "Controlled security assessments and lab exercises.\nIllustrative covers; project details from my CV.",
      "journey-eyebrow": "Experience, education & training",
      "journey-heading": "A foundation in software.\nA focus on security.",
      "journey-subtitle": "Professional experience, academic milestones,\nand practical training.",
      "contact-eyebrow": "Open to opportunities",
      "contact-subtitle":
        "Hiring for Cyber Security, IT Support, or Network Support?\nLet’s discuss how I can contribute.",
      "contact-location-label": "Location",
    },
    skills: [
      entry(
        "k1",
        "Vulnerability Assessment",
        "Network scanning, security auditing & ethical hacking",
        "Security",
      ),
      entry(
        "k2",
        "Security Tools",
        "Nmap, Nessus, Burp Suite, Sqlmap, Nikto, Hydra & DNSDumpster",
        "Tools",
      ),
      entry(
        "k3",
        "Network Analysis",
        "Wireshark, basic networking & network-security verification",
        "Security",
      ),
      entry(
        "k4",
        "Linux & Operating Systems",
        "Kali Linux, Ubuntu, Windows & basic Linux commands",
        "Systems",
      ),
      entry("k5", "Programming", "Python, Bash, Java, JavaScript & C", "Development"),
      entry(
        "k6",
        "Collaboration & Leadership",
        "Communication, teamwork, problem-solving & time management",
        "Professional",
      ),
      entry("k7", "OpenSSL & Git", "Additional tools in my technical toolkit", "Tools"),
      entry("k8", "Bangla", "Native proficiency", "Languages"),
      entry("k9", "English", "Intermediate · professional working proficiency", "Languages"),
    ],
    projects: [
      entry(
        "p1",
        "Network Vulnerability Assessment",
        "Conducted vulnerability scanning in a controlled network using Nmap, Nessus, and Sqlmap. Identified open ports, vulnerabilities, and misconfigurations; documented findings and practical remediation recommendations.",
        "Assessment & penetration testing",
        network,
      ),
      entry(
        "p2",
        "Ethical Hacking & Digital Forensics Lab",
        "Configured Linux-based security labs for controlled testing. Practiced penetration testing, vulnerability scanning, and packet analysis with Kali Linux and Wireshark, exploring weaknesses and defensive techniques.",
        "Controlled security lab",
        lab,
      ),
    ],
    experience: [
      entry(
        "e1",
        "Cybersecurity Intern",
        "Backdoor Private Ltd. — supported enterprise vulnerability assessments, cybersecurity audits, security logging, network-security verification, and technical reporting under senior supervision.",
        "Experience · 3 months",
      ),
      entry(
        "e2",
        "Trainer Assistant & Lab Mentor",
        "Cyber Security Center, Daffodil International University — assisted ethical-hacking and network-security labs, supported students with Kali Linux and Wireshark, and completed the Practical Ethical Hacking program.",
        "Experience · 6 months",
      ),
      entry(
        "e3",
        "Treasurer · SkillUP Club (HRDI)",
        "Daffodil International University — supported financial record-keeping, budget planning, resource allocation, and student skill-development activities.",
        "Student leadership",
      ),
      entry(
        "e4",
        "B.Sc. in Software Engineering",
        "Daffodil International University, Dhaka · Major: Cyber Security · CGPA: 3.62/4.00.",
        "Education · Completed 7 January 2026",
      ),
      entry(
        "e5",
        "Higher Secondary Certificate (HSC)",
        "Dinajpur Board · GPA: 4.67/5.00.",
        "Education · 2020",
      ),
      entry(
        "e6",
        "Secondary School Certificate (SSC)",
        "Dinajpur Board · GPA: 4.64/5.00.",
        "Education · 2017",
      ),
      entry(
        "e7",
        "Practical Ethical Hacking",
        "Certification program at the Cyber Security Center, Daffodil International University.",
        "Training & certification",
      ),
      entry(
        "e8",
        "Cybersecurity & Raspberry Pi Training",
        "Additional practical training in cybersecurity and Raspberry Pi.",
        "Additional training",
      ),
    ],
    socials: [
      entry("l1", "ORCID", "Researcher profile", "", "", "https://orcid.org/0009-0005-1352-5644"),
    ],
  };
}

// Replace only untouched demo fields; retain deliberate local edits and their editing PIN.
export function migratePortfolio(saved: Portfolio, current: Portfolio): Portfolio {
  const legacy = makeLegacyPortfolio("", "");
  const merged = { ...saved };
  for (const key of Object.keys(current) as (keyof Portfolio)[]) {
    if (JSON.stringify(saved[key]) === JSON.stringify(legacy[key])) {
      Object.assign(merged, { [key]: current[key] });
    }
  }
  if (
    saved.projects.length === 2 &&
    saved.projects.every((project, i) => {
      const old = legacy.projects[i];
      return (
        old &&
        project.title === old.title &&
        project.detail === old.detail &&
        project.category === old.category &&
        project.url === old.url
      );
    })
  )
    merged.projects = current.projects;
  return merged;
}
export function readBackup(value: string): Portfolio {
  return portfolioSchema.parse(JSON.parse(value));
}
export function reorder<T>(items: T[], index: number, direction: number): T[] {
  const next = [...items];
  const target = index + direction;
  const a = next[index];
  const b = next[target];
  if (a === undefined || b === undefined) return next;
  next[index] = b;
  next[target] = a;
  return next;
}
export function safeUrl(url: string): string {
  return /^https?:\/\//i.test(url) ? url : "";
}
export async function compressPhoto(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
  if (file.size > 20 * 1024 * 1024) throw new Error("Please choose an image smaller than 20 MB.");
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process this photo.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.78);
}
