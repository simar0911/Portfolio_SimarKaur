import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown, ArrowUpRight, Github, Mail, Menu, X, Sparkles,
  Code2, BrainCircuit, Palette, Heart,
  GraduationCap, BriefcaseBusiness, MapPin, Sun, Moon
} from "lucide-react";
import ParticleUniverse from "./components/ParticleUniverse.jsx";
import ProjectCard from "./components/ProjectCard.jsx";
import Reveal from "./components/Reveal.jsx";

const projects = [
  {
    name: "AppSentinel",
    type: "Generative AI",
    status: "Planned / in development",
    description: "An enterprise-focused application intelligence concept for identifying issues and recommending improvements, with human approval.",
    stack: ["Generative AI", "Python", "Enterprise"],
    link: "",
    number: "01"
  },
  {
    name: "Rozgaar AI",
    type: "AI / ML",
    status: "In development",
    description: "An employment-support project focused on helping informal-sector workers discover relevant opportunities.",
    stack: ["AI", "Web", "Social impact"],
    link: "",
    number: "02"
  },
  {
    name: "ASRA",
    type: "Social impact",
    status: "In development",
    description: "A voice-first support concept connecting a simple device with a web/app experience for migration-affected rural households.",
    stack: ["IoT", "Voice UX", "Web"],
    link: "",
    number: "03"
  }
];

const skills = [
  { group: "Programming", items: ["Java", "Python", "SQL"] },
  { group: "Development", items: ["React", "JavaScript", "FastAPI", "HTML & CSS"] },
  { group: "AI & Data", items: ["Machine Learning", "Generative AI", "Data Handling"] },
  { group: "Currently exploring", items: ["AWS Cloud", "Cloud Fundamentals", "Deployment"] }
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [filter, setFilter] = useState("All");
  const [copied, setCopied] = useState(false);

  const siteRef = useRef(null);
  const heroRef = useRef(null);
  const progressRef = useRef(null);

  const categories = ["All", "AI / ML", "Generative AI", "Social impact"];
  const visibleProjects = useMemo(
    () => filter === "All" ? projects : projects.filter(p => p.type === filter),
    [filter]
  );

  // Subtle scroll-linked parallax & reading progress bar
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = null;

    const updateScroll = () => {
      rafId = null;
      const scrollY = window.scrollY || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      if (siteRef.current && !motionQuery.matches) {
        const clamped = Math.min(scrollY, 900);
        siteRef.current.style.setProperty("--scroll-y", `${clamped.toFixed(1)}px`);
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Subtle mouse-responsive parallax in Hero
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return undefined;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = null;
    let targetX = 0;
    let targetY = 0;

    const applyParallax = () => {
      rafId = null;
      hero.style.setProperty("--px", targetX.toFixed(3));
      hero.style.setProperty("--py", targetY.toFixed(3));
    };

    const handleMove = (e) => {
      if (motionQuery.matches || e.pointerType === "touch") return;
      const rect = hero.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (rafId === null) rafId = window.requestAnimationFrame(applyParallax);
    };

    const handleLeave = () => {
      targetX = 0;
      targetY = 0;
      if (rafId === null) rafId = window.requestAnimationFrame(applyParallax);
    };

    hero.addEventListener("pointermove", handleMove, { passive: true });
    hero.addEventListener("pointerleave", handleLeave, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      hero.removeEventListener("pointermove", handleMove);
      hero.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const copyEmail = async () => {
    const email = "YOUR_EMAIL@example.com";
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <main ref={siteRef} className={dark ? "site dark" : "site"}>
      <header className="nav-wrap">
        <div ref={progressRef} className="scroll-progress" aria-hidden="true" />
        <nav className="nav container">
          <a className="brand" href="#home" onClick={closeMenu}><span className="brand-mark">s.</span><span>Simar Kaur</span></a>
          <button className="mobile-toggle" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <div className={`nav-links ${menuOpen ? "open" : ""}`}>
            {["About", "Projects", "Skills", "Journey", "Contact"].map(item =>
              <a key={item} href={`#${item.toLowerCase()}`} onClick={closeMenu}>{item}</a>
            )}
            <a className="nav-cta" href="#contact" onClick={closeMenu}>Let's connect <ArrowUpRight size={15} /></a>
          </div>
          <button className="theme-toggle" aria-label="Toggle colour theme" onClick={() => setDark(!dark)}>
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </nav>
      </header>

      <div className="hero-section" id="home" ref={heroRef}>
        <div className="hero-backdrop" aria-hidden="true">
          <div className="aurora aurora-rose" />
          <div className="aurora aurora-lavender" />
          <div className="aurora aurora-plum" />
          <div className="hero-orb orb-one" />
          <div className="hero-orb orb-two" />
          <div className="hero-orb orb-three" />
          <ParticleUniverse dark={dark} containerRef={heroRef} />
          <div className="hero-vignette" />
        </div>

        <section className="hero container">
          <div className="hero-copy hero-enter">
            <div className="eyebrow"><span className="eyebrow-dot" /> OPEN TO LEARNING & OPPORTUNITIES</div>
            <p className="hello">Hello, I'm</p>
            <h1>Simar <em>Kaur.</em></h1>
            <h2>Curious mind. Creative builder.<br /><em>Future-focused engineer.</em></h2>
            <p className="hero-text">I explore the space where software engineering, AI and meaningful problem-solving meet — turning ideas into thoughtful digital experiences.</p>
            <div className="hero-actions">
              <a className="button primary" href="#projects">Explore my work <ArrowUpRight size={17} /></a>
              <a className="button secondary" href="#contact">Say hello <Heart size={16} /></a>
            </div>
            <div className="hero-meta"><span><MapPin size={14} /> India</span><span className="meta-line" /><span>Software • AI • Creativity</span></div>
          </div>
          <div className="hero-art hero-enter hero-enter-delayed" aria-label="Decorative abstract pink shapes">
            <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
            <div className="art-blob"><span className="blob-spark">✳</span><span className="blob-script">dream<br />in code</span></div>
            <div className="art-card card-top"><Sparkles size={17} /> A little curiosity goes a long way.</div>
            <div className="art-card card-bottom"><Code2 size={19} /> building with purpose</div>
            <div className="art-caption">A personal space<br />for ideas & growth.</div>
          </div>
          <a className="scroll-note" href="#about"><span /> SCROLL TO EXPLORE <ArrowDown size={14} /></a>
        </section>
      </div>

      <Reveal as="section" className="intro-strip container">
        <div><span className="strip-label">CURRENTLY EXPLORING</span><strong>AI & intelligent systems</strong></div>
        <div><span className="strip-label">BUILDING</span><strong>Real-world project ideas</strong></div>
        <div><span className="strip-label">ALWAYS</span><strong>Learning something new</strong></div>
      </Reveal>

      <section className="about-section" id="about">
        <div className="about-ambient" aria-hidden="true">
          <div className="liquid-blob liquid-blob-1" />
          <div className="liquid-blob liquid-blob-2" />
          <div className="liquid-blob liquid-blob-3" />
          <div className="ambient-wash" />
        </div>
        <div className="section container">
          <Reveal className="section-heading">
            <p className="eyebrow">01 / A LITTLE INTRODUCTION</p>
            <h2>More than just <em>the code.</em></h2>
          </Reveal>
          <Reveal className="about-grid" delay={90}>
            <div className="about-note"><span className="note-star">✳</span><p>“Stay curious.<br />Make it meaningful.”</p><span className="note-sign">— my little reminder</span></div>
            <div className="about-copy">
              <h3>Hi, I'm Simar — a student, builder and lifelong learner.</h3>
              <p>I'm interested in creating technology that solves practical problems. My learning journey spans programming, web development, databases and the exciting world of AI and Generative AI.</p>
              <p>Beyond code, I enjoy creative collaboration and have contributed as a design team member in two college clubs. I love bringing structure, creativity and a user-first mindset into the things I build.</p>
              <div className="about-pills"><span><Code2 size={14} /> Software development</span><span><BrainCircuit size={14} /> AI & ML</span><span><Palette size={14} /> Creative thinking</span></div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section projects-section" id="projects">
        <div className="projects-ambient" aria-hidden="true">
          <div className="projects-glow projects-glow-1" />
          <div className="projects-glow projects-glow-2" />
        </div>
        <div className="container section-inner">
          <Reveal className="section-heading heading-row">
            <div><p className="eyebrow">02 / SELECTED WORK</p><h2>Ideas in <em>progress.</em></h2></div>
            <p className="heading-aside">A few things I'm exploring, designing<br />and bringing to life.</p>
          </Reveal>
          <Reveal className="filters" delay={60} role="group" aria-label="Filter projects">
            {categories.map(c => (
              <button
                key={c}
                className={filter === c ? "filter active" : "filter"}
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
              >
                {c}
              </button>
            ))}
          </Reveal>
          <Reveal className="project-grid" delay={100} key={filter}>
            {visibleProjects.map((p, index) => (
              <ProjectCard key={p.name} project={p} delayIndex={index} />
            ))}
          </Reveal>
          <Reveal delay={140}>
            <p className="honesty-note"><Sparkles size={14} /> These projects are works in progress; details will be updated as features are completed.</p>
          </Reveal>
        </div>
      </section>

      <section className="skills-section" id="skills">
        <div className="skills-ambient" aria-hidden="true">
          <div className="tech-grid-bg" />
          <div className="tech-grid-glow tech-grid-glow-1" />
          <div className="tech-grid-glow tech-grid-glow-2" />
        </div>
        <div className="section container section-inner">
          <Reveal className="section-heading">
            <p className="eyebrow">03 / MY TOOLKIT</p>
            <h2>Things I work <em>with.</em></h2>
          </Reveal>
          <Reveal className="skills-grid" delay={80}>
            {skills.map((s, i) => (
              <div
                className="skill-card reveal-item"
                key={s.group}
                style={{ "--reveal-delay": `${i * 75}ms` }}
              >
                <span className="skill-node" aria-hidden="true" />
                <span className="skill-index">0{i + 1}</span>
                <h3>{s.group}</h3>
                <div className="skill-tags">{s.items.map(item => <span key={item}>{item}</span>)}</div>
              </div>
            ))}
          </Reveal>
          <Reveal delay={120}>
            <p className="skills-footnote">My toolkit is always evolving — I prefer showing what I'm learning and practising over claiming expertise I haven't earned yet.</p>
          </Reveal>
        </div>
      </section>

      <section className="section journey-section" id="journey">
        <div className="journey-ambient" aria-hidden="true">
          <div className="journey-glow" />
        </div>
        <div className="container section-inner">
          <Reveal className="section-heading">
            <p className="eyebrow">04 / THE JOURNEY</p>
            <h2>Growing with <em>every step.</em></h2>
          </Reveal>
          <Reveal className="journey-list" delay={80}>
            <div className="journey-item reveal-item" style={{ "--reveal-delay": "0ms" }}><div className="journey-icon"><GraduationCap size={20} /></div><div><span className="journey-kicker">EDUCATION</span><h3>Vellore Institute of Technology (VIT), Bhopal</h3><p>Expected Graduation: 2028</p></div></div>
            <div className="journey-item reveal-item" style={{ "--reveal-delay": "85ms" }}><div className="journey-icon"><BriefcaseBusiness size={20} /></div><div><span className="journey-kicker">COLLABORATION</span><h3>College club — Design Team</h3><p>Contributed to creative work and collaborated as a member of two college clubs.</p></div></div>
            <div className="journey-item reveal-item" style={{ "--reveal-delay": "170ms" }}><div className="journey-icon"><BrainCircuit size={20} /></div><div><span className="journey-kicker">LEARNING</span><h3>Generative AI & cloud fundamentals</h3><p>Exploring Generative AI and developing cloud knowledge through AWS learning.</p></div></div>
          </Reveal>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="contact-ambient" aria-hidden="true">
          <div className="contact-aurora contact-aurora-1" />
          <div className="contact-aurora contact-aurora-2" />
        </div>
        <Reveal className="container contact-inner section-inner">
          <p className="eyebrow">05 / LET'S MAKE SOMETHING MATTER</p>
          <h2>Have an idea?<br /><em>I'd love to hear it.</em></h2>
          <p className="contact-copy">Open to internships, collaborations, learning opportunities and conversations about technology.</p>
          <div className="contact-actions">
            <button className="button primary" onClick={copyEmail}><Mail size={17} />{copied ? "Email copied!" : "Copy email address"}</button>
            <a className="button secondary" href="https://www.linkedin.com/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={16} /></a>
            <a className="button secondary" href="https://github.com/simar0911" target="_blank" rel="noreferrer">GitHub <Github size={16} /></a>
          </div>
          <p className="email-reminder">Before publishing, replace YOUR_EMAIL@example.com with your actual email address.</p>
        </Reveal>
      </section>

      <footer className="footer container"><a className="brand" href="#home"><span className="brand-mark">s.</span><span>Simar Kaur</span></a><p>Made with curiosity <Heart size={13} /> and a little creativity.</p><a href="#home" className="back-top">BACK TO TOP ↑</a></footer>
    </main>
  );
}

export default App;