import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  Dribbble,
  Figma,
  Github,
  Layers,
  Linkedin,
  LockKeyhole,
  LogOut,
  Mail,
  MapPin,
  Moon,
  Palette,
  Plus,
  Save,
  Settings2,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  RotateCcw,
  ShieldCheck,
  Network,
  Terminal,
  Users,
  Fingerprint,
  Phone,
} from "lucide-react";
import { toast, Toaster } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Editable, ImageUpload, ItemControls } from "@/components/portfolio-editor";
import {
  makeDefaultPortfolio,
  migratePortfolio,
  readBackup,
  reorder,
  safeUrl,
  STORAGE_KEY,
  type Portfolio,
  type PortfolioItem,
  type Collection,
} from "@/lib/portfolio";
import networkImage from "@/assets/network-project.jpg";
import labImage from "@/assets/security-lab.jpg";
import portraitAsset from "@/assets/badhon-portrait.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MD. Badiujjaman Badhon — Cyber Security Portfolio" },
      {
        name: "description",
        content:
          "Software Engineering graduate specializing in Cyber Security. Explore Badhon’s vulnerability assessment projects, technical skills, experience, and education.",
      },
      { property: "og:title", content: "MD. Badiujjaman Badhon — Cyber Security" },
      {
        property: "og:description",
        content:
          "Cybersecurity assessments, Linux-based labs, and practical experience. Open to entry-level Cyber Security and IT opportunities.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PortfolioPage,
});
const sectionLabels = {
  about: "About",
  skills: "Expertise",
  work: "Work",
  journey: "Journey",
  contact: "Contact",
};
const skillIcons = [ShieldCheck, Terminal, Network, Terminal, Code2, Users, Code2, Users, Users];
function PortfolioPage() {
  const [data, setData] = useState<Portfolio>(() =>
    makeDefaultPortfolio(networkImage, labImage, portraitAsset.url),
  );
  const [editing, setEditing] = useState(false);
  const [dark, setDark] = useState(true);
  const [pinOpen, setPinOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [newPin, setNewPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [filter, setFilter] = useState("All");
  const [preview, setPreview] = useState<PortfolioItem | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [mailDraft, setMailDraft] = useState("");
  const [year, setYear] = useState(2026);
  const [activeSection, setActiveSection] = useState("about");
  const [dirty, setDirty] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  const lastSaved = useRef<Portfolio | null>(null);
  useEffect(() => {
    setYear(new Date().getFullYear());
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = migratePortfolio(
          readBackup(saved),
          makeDefaultPortfolio(networkImage, labImage, portraitAsset.url),
        );
        setData(parsed);
        lastSaved.current = parsed;
      }
    } catch {
      toast.error("Saved content could not be loaded. Your backup can still be imported.");
    }
    try {
      setDark(localStorage.getItem("portfolio-theme") !== "light");
    } catch {
      /* storage may be unavailable */
    }
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("light", !dark);
  }, [dark]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActiveSection(entry.target.id);
      },
      { rootMargin: "-15% 0px -60% 0px" },
    );
    document.querySelectorAll("section[id]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [data.sections]);
  useEffect(() => {
    const guard = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);
  function update<K extends keyof Portfolio>(key: K, value: Portfolio[K]) {
    setData((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  }
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      lastSaved.current = data;
      setDirty(false);
      toast.success("All changes saved on this device.");
      return true;
    } catch {
      toast.error("Device storage is full or unavailable. Export a backup to keep your changes.");
      return false;
    }
  }
  function updateItem(collection: Collection, id: string, key: keyof PortfolioItem, value: string) {
    update(
      collection,
      data[collection].map((item) => (item.id === id ? { ...item, [key]: value } : item)),
    );
  }
  function addItem(collection: Collection) {
    update(collection, [
      ...data[collection],
      {
        id: crypto.randomUUID(),
        title:
          collection === "skills"
            ? "New skill"
            : collection === "socials"
              ? "New social link"
              : "New title",
        detail: "Add your description",
        category: collection === "skills" ? "Security" : "New category",
        image: "",
        url: "",
      },
    ]);
    setFilter("All");
  }
  function controls(collection: Collection, item: PortfolioItem, index: number) {
    return editing ? (
      <ItemControls
        first={index === 0}
        last={index === data[collection].length - 1}
        onMove={(direction) => update(collection, reorder(data[collection], index, direction))}
        onDelete={() =>
          update(
            collection,
            data[collection].filter((i) => i.id !== item.id),
          )
        }
      />
    ) : null;
  }
  function text(
    key:
      | "name"
      | "shortName"
      | "role"
      | "tagline"
      | "availability"
      | "location"
      | "email"
      | "phone"
      | "bio"
      | "philosophy",
    className = "",
  ) {
    return (
      <Editable
        label={key}
        value={data[key]}
        editing={editing}
        onChange={(value) => update(key, value)}
        className={className}
      />
    );
  }
  function itemText(collection: Collection, item: PortfolioItem, key: keyof PortfolioItem) {
    return (
      <Editable
        label={`${item.title} ${key}`}
        value={item[key]}
        editing={editing}
        onChange={(value) => updateItem(collection, item.id, key, value)}
      />
    );
  }
  function socials() {
    return (
      <>
        {data.socials.map((social, i) => {
          const Icon = /github/i.test(social.title)
            ? Github
            : /linkedin/i.test(social.title)
              ? Linkedin
              : Fingerprint;
          return (
            <div key={social.id}>
              {editing ? (
                <div className="editor-panel">
                  {itemText("socials", social, "title")}
                  <input
                    className="admin-input"
                    aria-label={`${social.title} URL`}
                    value={social.url}
                    onChange={(e) => updateItem("socials", social.id, "url", e.target.value)}
                  />
                  {controls("socials", social, i)}
                </div>
              ) : (
                <Button asChild variant="ghost" size="icon" title={social.title}>
                  <a
                    href={safeUrl(social.url) || undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.title}
                  >
                    <Icon className="text-muted-foreground" />
                  </a>
                </Button>
              )}
            </div>
          );
        })}
        {editing && (
          <Button variant="outline" size="sm" onClick={() => addItem("socials")}>
            <Plus />
            Social
          </Button>
        )}
      </>
    );
  }
  function copy(key: string, fallback: string) {
    return (
      <Editable
        label={key}
        value={data.copy[key] ?? fallback}
        editing={editing}
        onChange={(value) => update("copy", { ...data.copy, [key]: value })}
      />
    );
  }
  function exportBackup() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "portfolio-backup.json";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Backup exported. Keep it private: it includes your editing PIN.");
  }
  function exitEditing() {
    if (dirty && !window.confirm("Leave edit mode and discard unsaved changes?")) return;
    if (dirty)
      setData(lastSaved.current ?? makeDefaultPortfolio(networkImage, labImage, portraitAsset.url));
    setDirty(false);
    setEditing(false);
  }
  return (
    <>
      <Toaster position="bottom-left" theme={dark ? "dark" : "light"} />
      {editing && (
        <div className="admin-bar">
          <Button size="sm" variant="portfolio" onClick={save}>
            <Save />
            Save All Changes{dirty && " •"}
          </Button>
          <Button variant="outline" size="sm" onClick={exportBackup}>
            <Download />
            Export Backup
          </Button>
          <Button variant="outline" size="sm" onClick={() => importRef.current?.click()}>
            <Upload />
            Import Backup
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (
                window.confirm(
                  "Reset all portfolio content and your PIN to defaults? Save to confirm the reset.",
                )
              ) {
                setData(makeDefaultPortfolio(networkImage, labImage, portraitAsset.url));
                setDirty(true);
              }
            }}
          >
            <RotateCcw />
            Reset Default
          </Button>
          <Button
            variant="ghost"
            size="icon"
            title="Section visibility & PIN"
            aria-label="Section visibility & PIN"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings2 />
          </Button>
          <Button variant="ghost" size="sm" onClick={exitEditing}>
            <LogOut />
            Exit Edit Mode
          </Button>
          <input
            ref={importRef}
            hidden
            type="file"
            accept="application/json,.json"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                const imported = readBackup(await file.text());
                setData(imported);
                setDirty(true);
                toast.success("Backup imported. Save to keep these changes.");
              } catch {
                toast.error("Invalid backup. Please choose a portfolio JSON export.");
              }
              e.target.value = "";
            }}
          />
        </div>
      )}
      <div className="nav-wrapper page-width">
        <nav className="navbar" aria-label="Main navigation">
          <a className="brand" href="#home">
            b<span className="brand-dot">.</span>
            <span className="sr-only">Badhon home</span>
          </a>
          <div className="nav-links">
            {Object.entries(sectionLabels).map(
              ([id, label]) =>
                data.sections[id as keyof Portfolio["sections"]] && (
                  <a key={id} href={`#${id}`} className={activeSection === id ? "active" : ""}>
                    {label}
                  </a>
                ),
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              onClick={() => {
                setDark(!dark);
                try {
                  localStorage.setItem("portfolio-theme", dark ? "light" : "dark");
                } catch {
                  /* theme still switches */
                }
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </Button>
            {data.sections.contact && (
              <Button variant="portfolio" size="sm" asChild>
                <a href="#contact">
                  Let's talk <ArrowUpRight />
                </a>
              </Button>
            )}
          </div>
        </nav>
      </div>
      <main className="page-width">
        <section className="hero reveal" id="home">
          <div className="relative">
            <div className="availability">
              <span className="status-dot" />
              {text("availability")}
            </div>
            <h1>
              Hi, I'm
              <br />
              <span className="gradient-text">
                {text("shortName")}
                <span>.</span>
              </span>
            </h1>
            <div className="hero-role">{text("role")}</div>
            <p className="hero-tagline">{text("tagline")}</p>
            <div className="hero-actions">
              {data.sections.contact && (
                <Button variant="portfolio" size="lg" asChild>
                  <a href="#contact">
                    Let's Talk <ArrowUpRight />
                  </a>
                </Button>
              )}
              {data.sections.work && (
                <Button variant="outline" size="lg" asChild>
                  <a href="#work">
                    Explore Work <ArrowDown />
                  </a>
                </Button>
              )}
            </div>
            <div className="social-row">{socials()}</div>
            {editing && (
              <div className="editor-panel">
                <label className="text-xs">Full name: {text("name")}</label>
              </div>
            )}
          </div>
          <div className="profile-wrap">
            <div className="profile-frame">
              {editing && (
                <ImageUpload className="frame-upload" onChange={(url) => update("photo", url)}>
                  Change profile photo
                </ImageUpload>
              )}
              <div className="profile-inner">
                {data.photo ? (
                  <img
                    src={data.photo}
                    alt={data.name}
                    style={{
                      objectPosition: `${data.photoX}% ${data.photoY}%`,
                      transform: `scale(${data.zoom})`,
                    }}
                  />
                ) : (
                  <div className="monogram">
                    <span>
                      {data.shortName.slice(0, 1).toUpperCase()}
                      <span className="text-cyan">.</span>
                    </span>
                    <small>{copy("monogram-label", "Curiosity meets creativity")}</small>
                  </div>
                )}
                <div className="frame-caption">{data.name}</div>
              </div>
            </div>
            {data.badges.specialty && (
              <div className="floating-badge specialty-badge">
                <Sparkles className="size-5 text-primary" />
                <div>
                  <small>{copy("specialty-label", "Made with intention")}</small>
                  {copy("specialty", "Design. Build. Create.")}
                </div>
                {editing && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete specialty badge"
                    onClick={() => update("badges", { ...data.badges, specialty: false })}
                  >
                    <Trash2 />
                  </Button>
                )}
              </div>
            )}
            {data.badges.location && (
              <div className="floating-badge location-badge">
                <MapPin className="size-4 text-cyan" />
                <div>
                  <small>{copy("location-label", "Based in")}</small>
                  {text("location")}
                </div>
                {editing && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete location badge"
                    onClick={() => update("badges", { ...data.badges, location: false })}
                  >
                    <Trash2 />
                  </Button>
                )}
              </div>
            )}
            {editing && (
              <div className="editor-panel photo-controls">
                <ImageUpload onChange={(url) => update("photo", url)} />
                <Button variant="ghost" size="sm" onClick={() => update("photo", "")}>
                  <Trash2 />
                  Delete Photo
                </Button>
                {data.photo && (
                  <>
                    {(["zoom", "photoX", "photoY"] as const).map((key) => (
                      <label key={key}>
                        {key === "zoom" ? "Zoom" : key === "photoX" ? "Horizontal" : "Vertical"}
                        <input
                          aria-label={key}
                          type="range"
                          min={key === "zoom" ? 1 : 0}
                          max={key === "zoom" ? 2 : 100}
                          step={key === "zoom" ? 0.01 : 1}
                          value={data[key]}
                          onChange={(e) => update(key, Number(e.target.value))}
                        />
                      </label>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </section>
        {data.sections.about && (
          <section className="section" id="about">
            <div className="section-heading">
              <div>
                <div className="section-label">{copy("about-eyebrow", "A little about me")}</div>
                <h2>{copy("about-heading", "More than a name.\nA mind full of possibilities.")}</h2>
              </div>
              <p className="section-subtitle">
                {copy(
                  "about-subtitle",
                  "The person behind the pixels,\nand the purpose behind the work.",
                )}
              </p>
            </div>
            <div className="bento">
              <article className="bento-story">
                <span className="card-eyebrow">{copy("story-label", "My story")}</span>
                <h3>{copy("story-heading", "Curious by nature.\nCreative by choice.")}</h3>
                <p>{text("bio")}</p>
                <div className="story-signature">
                  {text("shortName")} <span className="text-primary">↗</span>
                </div>
              </article>
              <div className="stats">
                {data.stats.map((stat) => (
                  <div className="stat" key={stat.id}>
                    <strong>
                      <Editable
                        label={`${stat.label} value`}
                        value={stat.value}
                        editing={editing}
                        onChange={(value) =>
                          update(
                            "stats",
                            data.stats.map((s) => (s.id === stat.id ? { ...s, value } : s)),
                          )
                        }
                      />
                    </strong>
                    <small>
                      <Editable
                        label={`${stat.label} label`}
                        value={stat.label}
                        editing={editing}
                        onChange={(label) =>
                          update(
                            "stats",
                            data.stats.map((s) => (s.id === stat.id ? { ...s, label } : s)),
                          )
                        }
                      />
                    </small>
                  </div>
                ))}
              </div>
              <div className="philosophy">
                <div className="flex items-center gap-3">
                  <Sparkles className="size-4 text-cyan" />
                  <span className="card-eyebrow">
                    {copy("philosophy-label", "What I bring to the table")}
                  </span>
                </div>
                <div className="philosophy-lines">{text("philosophy")}</div>
              </div>
            </div>
          </section>
        )}
        {data.sections.skills && (
          <section className="section" id="skills">
            <div className="section-heading">
              <div>
                <div className="section-label">{copy("skills-eyebrow", "My creative toolkit")}</div>
                <h2>{copy("skills-heading", "A few things I do well.")}</h2>
              </div>
              <div className="filters">
                {["All", ...new Set(data.skills.map((s) => s.category))].map((category) => (
                  <Button
                    key={category}
                    variant={filter === category ? "selected" : "filter"}
                    size="sm"
                    onClick={() => setFilter(category)}
                  >
                    {category}
                  </Button>
                ))}
              </div>
            </div>
            <div className="skills-grid">
              {data.skills.map((skill, i) => {
                if (!editing && filter !== "All" && skill.category !== filter) return null;
                const Icon = skillIcons[i % skillIcons.length] ?? Layers;
                return (
                  <div key={skill.id}>
                    <article className="skill-card">
                      <div className="skill-icon">
                        <Icon className="size-5" />
                      </div>
                      <div>
                        <h3>{itemText("skills", skill, "title")}</h3>
                        <p>{itemText("skills", skill, "detail")}</p>
                        {editing && (
                          <div className="mt-3 text-xs">
                            Category: {itemText("skills", skill, "category")}
                          </div>
                        )}
                      </div>
                    </article>
                    {controls("skills", skill, i)}
                  </div>
                );
              })}
            </div>
            {editing && (
              <Button variant="outline" className="mt-4" onClick={() => addItem("skills")}>
                <Plus />
                Add Skill
              </Button>
            )}
          </section>
        )}
        {data.sections.work && (
          <section className="section" id="work">
            <div className="section-heading">
              <div>
                <div className="section-label">{copy("work-eyebrow", "Selected work")}</div>
                <h2>{copy("work-heading", "Ideas brought to life.")}</h2>
              </div>
              <p className="section-subtitle">
                {copy(
                  "work-subtitle",
                  "A selection of concepts and explorations.\nEach one, a little piece of my perspective.",
                )}
              </p>
            </div>
            <div className="projects-grid">
              {data.projects.map((project, i) => (
                <article key={project.id}>
                  <div className="project-cover">
                    {project.image ? (
                      <img
                        loading="lazy"
                        width={1280}
                        height={832}
                        src={project.image}
                        alt={project.title}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Layers className="size-14 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  {editing && (
                    <div className="editor-panel">
                      <ImageUpload
                        onChange={(url) => updateItem("projects", project.id, "image", url)}
                      >
                        Replace image
                      </ImageUpload>
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Delete image"
                        aria-label="Delete image"
                        onClick={() => updateItem("projects", project.id, "image", "")}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  )}
                  <span className="project-category">
                    {itemText("projects", project, "category")}
                  </span>
                  <div className="project-title">
                    <h3>{itemText("projects", project, "title")}</h3>
                    {safeUrl(project.url) && !editing ? (
                      <Button variant="ghost" size="icon" asChild>
                        <a
                          href={safeUrl(project.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${project.title}`}
                        >
                          <ArrowUpRight />
                        </a>
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Preview ${project.title}`}
                        onClick={() => setPreview(project)}
                      >
                        <ArrowUpRight />
                      </Button>
                    )}
                  </div>
                  <p className="project-description">{itemText("projects", project, "detail")}</p>
                  {editing && (
                    <input
                      className="admin-input"
                      aria-label={`${project.title} project URL`}
                      placeholder="Project URL (https://...)"
                      value={project.url}
                      onChange={(e) => updateItem("projects", project.id, "url", e.target.value)}
                    />
                  )}
                  {controls("projects", project, i)}
                </article>
              ))}
            </div>
            {editing && (
              <Button variant="outline" className="mt-5" onClick={() => addItem("projects")}>
                <Plus />
                Add Project
              </Button>
            )}
          </section>
        )}
        {data.sections.journey && (
          <section className="section journey-grid" id="journey">
            <div>
              <div className="section-label">{copy("journey-eyebrow", "The journey so far")}</div>
              <h2>{copy("journey-heading", "Always learning.\nAlways evolving.")}</h2>
              <p className="section-subtitle mt-4">
                {copy(
                  "journey-subtitle",
                  "A few chapters that have shaped\nwhere I am, and where I'm going.",
                )}
              </p>
            </div>
            <div>
              {data.experience.map((item, i) => (
                <article className="timeline-item" key={item.id}>
                  <span className="card-eyebrow">{itemText("experience", item, "category")}</span>
                  <h3>{itemText("experience", item, "title")}</h3>
                  <p>{itemText("experience", item, "detail")}</p>
                  {controls("experience", item, i)}
                </article>
              ))}
              {editing && (
                <Button variant="outline" onClick={() => addItem("experience")}>
                  <Plus />
                  Add Experience / Education
                </Button>
              )}
            </div>
          </section>
        )}
        {data.sections.contact && (
          <section className="section contact-grid" id="contact">
            <div className="contact-intro">
              <div className="section-label">
                {copy("contact-eyebrow", "Let's make something great")}
              </div>
              <h2>
                {copy("contact-heading", "Good things start\nwith a")}{" "}
                <span className="gradient-text">{copy("contact-highlight", "hello.")}</span>
              </h2>
              <p className="section-subtitle">
                {copy(
                  "contact-subtitle",
                  "Have a project in mind, an interesting opportunity,\nor just want to say hi? My inbox is open.",
                )}
              </p>
              <div className="contact-info">
                <Mail className="size-5 text-primary" />
                <div>
                  <small>{copy("email-label", "Drop me a line")}</small>
                  {editing ? text("email") : <a href={`mailto:${data.email}`}>{data.email}</a>}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Copy email"
                  aria-label="Copy email"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(data.email);
                      toast.success("Email copied to clipboard.");
                    } catch {
                      toast.error("Could not copy email. Please select it manually.");
                    }
                  }}
                >
                  <Copy />
                </Button>
              </div>
              {(data.phone || editing) && (
                <div className="contact-info">
                  <Phone className="size-5 text-primary" />
                  <div>
                    <small>Call me</small>
                    {editing ? text("phone") : <a href={`tel:${data.phone}`}>{data.phone}</a>}
                  </div>
                </div>
              )}
              <div className="contact-info">
                <MapPin className="size-5 text-cyan" />
                <div>
                  <small>{copy("contact-location-label", "Somewhere on the map")}</small>
                  {text("location")}
                </div>
              </div>
              <div className="social-row">{socials()}</div>
            </div>
            {submitted ? (
              <div className="flex flex-col justify-center items-start gap-5 reveal">
                <CheckCircle2 className="size-12 text-success" />
                <h3 className="text-2xl">Your message is ready.</h3>
                <p className="text-sm text-muted-foreground">
                  Send it from your email app to finish getting in touch.
                </p>
                <Button asChild variant="portfolio">
                  <a href={mailDraft}>
                    <Mail />
                    Open email draft
                  </a>
                </Button>
                <Button variant="ghost" onClick={() => setSubmitted(false)}>
                  Write another message <ArrowRight />
                </Button>
              </div>
            ) : (
              <form
                className="contact-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = new FormData(e.currentTarget);
                  const name = String(form.get("name") ?? "").trim();
                  const subject = String(form.get("subject") ?? "").trim();
                  const message = String(form.get("message") ?? "").trim();
                  if (!name || !subject || !message) {
                    toast.error("Please fill in your name, subject, and message.");
                    return;
                  }
                  const body = `${message}\n\nFrom: ${name}\nEmail: ${String(form.get("email"))}`;
                  setMailDraft(
                    `mailto:${data.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
                  );
                  setSubmitted(true);
                }}
              >
                <div className="field">
                  <label htmlFor="contact-name">Your name</label>
                  <input
                    id="contact-name"
                    name="name"
                    placeholder="John Doe"
                    required
                    maxLength={100}
                  />
                </div>
                <div className="field">
                  <label htmlFor="contact-email">Your email</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    placeholder="john@example.com"
                    required
                  />
                </div>
                <div className="field full-field">
                  <label htmlFor="contact-subject">What's on your mind?</label>
                  <input
                    id="contact-subject"
                    name="subject"
                    placeholder="A project, an idea, a hello..."
                    required
                    maxLength={200}
                  />
                </div>
                <div className="field full-field">
                  <label htmlFor="contact-message">Your message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    placeholder="Tell me a little about it..."
                    required
                    maxLength={5000}
                  />
                </div>
                <Button className="full-field" variant="portfolio" type="submit">
                  Let's connect <ArrowUpRight />
                </Button>
              </form>
            )}
          </section>
        )}
      </main>
      <footer className="footer page-width">
        <div>
          © {year} {data.name}
        </div>
        <div className="flex items-center gap-2">
          Made with intention <Sparkles className="size-3 text-primary" />
        </div>
      </footer>
      {!editing && (
        <Button
          className="manage-button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setPinOpen(true);
            setPinInput("");
            setPinError("");
          }}
        >
          <Settings2 className="size-3" />
          Manage Portfolio
        </Button>
      )}
      <Dialog open={pinOpen} onOpenChange={setPinOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LockKeyhole className="size-5 text-primary" />A space to make it yours.
            </DialogTitle>
            <DialogDescription>
              Enter your editing PIN. This locks editing on this device only, not access to your
              public portfolio.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (pinInput === data.pin) {
                setEditing(true);
                setPinOpen(false);
                setFilter("All");
              } else setPinError("That PIN is not correct. Please try again.");
            }}
          >
            <input
              className="admin-input"
              aria-label="Editing PIN"
              type="password"
              inputMode="numeric"
              autoFocus
              placeholder="Enter PIN"
              maxLength={8}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
            />
            {pinError && (
              <p role="alert" className="text-sm text-destructive">
                {pinError}
              </p>
            )}
            <Button variant="portfolio" type="submit">
              Unlock editing <ArrowRight />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Portfolio settings</DialogTitle>
            <DialogDescription>Changes are saved with “Save All Changes”.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            {Object.entries(sectionLabels).map(([key, label]) => (
              <label key={key} className="flex justify-between items-center text-sm">
                {label}
                <Switch
                  aria-label={`Show ${label}`}
                  checked={data.sections[key as keyof Portfolio["sections"]]}
                  onCheckedChange={(checked) =>
                    update("sections", { ...data.sections, [key]: checked })
                  }
                />
              </label>
            ))}
            <div className="border-t pt-4">
              <div className="grid gap-3 mb-4">
                {(["specialty", "location"] as const).map((key) => (
                  <label className="flex justify-between items-center text-sm" key={key}>
                    Show {key} badge
                    <Switch
                      aria-label={`Show ${key} badge`}
                      checked={data.badges[key]}
                      onCheckedChange={(checked) =>
                        update("badges", { ...data.badges, [key]: checked })
                      }
                    />
                  </label>
                ))}
              </div>
              <label className="text-sm" htmlFor="new-pin">
                Change editing PIN
              </label>
              <div className="flex gap-2 mt-3">
                <input
                  className="admin-input"
                  id="new-pin"
                  type="password"
                  inputMode="numeric"
                  placeholder="4–8 digits"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                />
                <Button
                  variant="outline"
                  onClick={() => {
                    if (!/^\d{4,8}$/.test(newPin)) {
                      toast.error("Use a PIN with 4 to 8 digits.");
                      return;
                    }
                    update("pin", newPin);
                    setNewPin("");
                    toast.success("PIN updated. Save your changes to keep it.");
                  }}
                >
                  <Check />
                  Update
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog
        open={preview !== null}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
      >
        <DialogContent className="max-w-2xl">
          {preview && (
            <>
              <DialogHeader>
                <DialogTitle>{preview.title}</DialogTitle>
                <DialogDescription>{preview.category}</DialogDescription>
              </DialogHeader>
              {preview.image && (
                <img src={preview.image} alt={preview.title} className="w-full rounded-lg" />
              )}
              <p className="text-sm leading-relaxed text-muted-foreground">{preview.detail}</p>
              {safeUrl(preview.url) && (
                <Button variant="portfolio" asChild>
                  <a href={safeUrl(preview.url)} target="_blank" rel="noopener noreferrer">
                    Open project <ArrowUpRight />
                  </a>
                </Button>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
