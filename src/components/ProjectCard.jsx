import React, { useRef } from "react";
import { BrainCircuit, ExternalLink, Heart, Sparkles } from "lucide-react";

export default function ProjectCard({ project, delayIndex = 0 }) {
  const cardRef = useRef(null);

  const handlePointerMove = (e) => {
    const el = cardRef.current;
    if (!el || e.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--mx", `${x.toFixed(1)}px`);
    el.style.setProperty("--my", `${y.toFixed(1)}px`);

    // Subtle 3D tilt (restrained and elegant)
    const rx = ((y / rect.height) - 0.5) * -3.6;
    const ry = ((x / rect.width) - 0.5) * 3.6;
    el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <article
      ref={cardRef}
      className="project-card reveal-item"
      style={{ "--reveal-delay": `${delayIndex * 90}ms` }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="project-card-content">
        <div className="project-top">
          <span className="project-number">{project.number} / 03</span>
          <span className="project-status">{project.status}</span>
        </div>
        <div className="project-icon">
          {project.type === "AI / ML" ? (
            <BrainCircuit />
          ) : project.type === "Generative AI" ? (
            <Sparkles />
          ) : (
            <Heart />
          )}
        </div>
        <p className="project-type">{project.type}</p>
        <h3>{project.name}</h3>
        <p className="project-desc">{project.description}</p>
        <div className="stack">
          {project.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        {project.link ? (
          <a
            className="project-link"
            href={project.link}
            target="_blank"
            rel="noreferrer"
          >
            View repository <ExternalLink size={15} />
          </a>
        ) : (
          <span className="project-link muted">
            Details coming as the project develops
          </span>
        )}
      </div>
    </article>
  );
}
