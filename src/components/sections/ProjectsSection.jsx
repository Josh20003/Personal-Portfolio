import React from 'react';
import './ProjectsSection.css';

const projects = [
    {
        id: 1,
        title: "QUEST 01 — Cloud Platform",
        status: "CLEARED",
        description: "Scalable microservices architecture with real-time monitoring dashboard.",
        tech: ["React", "Go", "K8s", "gRPC"],
        xp: "+500 XP"
    },
    {
        id: 2,
        title: "QUEST 02 — AI Code Review",
        status: "CLEARED",
        description: "Automated code review tool using LLMs for pull request analysis.",
        tech: ["Python", "FastAPI", "OpenAI", "Redis"],
        xp: "+420 XP"
    },
    {
        id: 3,
        title: "QUEST 03 — Dev Tools CLI",
        status: "CLEARED",
        description: "Command-line toolkit for scaffolding and deploying full-stack apps.",
        tech: ["Rust", "TypeScript", "Node.js"],
        xp: "+380 XP"
    },
    {
        id: 4,
        title: "QUEST 04 — Real-time Collab",
        status: "ACTIVE",
        description: "Collaborative editing platform with conflict-free replicated data types.",
        tech: ["React", "WebSocket", "CRDT", "Postgres"],
        xp: "+350 XP",
        isActive: true
    }
];

const ProjectsSection = () => {
    return (
        <div className="projects-grid">
            {projects.map(project => (
                <div key={project.id} className="quest-card">
                    <div className="quest-header">
                        <h3>{project.title}</h3>
                        <span className={`quest-status ${project.isActive ? 'active' : 'cleared'}`}>{project.status}</span>
                    </div>
                    <p className="quest-desc">{project.description}</p>
                    <div className="quest-tech">
                        {project.tech.map(t => <span key={t} className="tech-tag">{t}</span>)}
                    </div>
                    <div className="quest-xp">★ {project.xp}</div>
                </div>
            ))}
        </div>
    );
};

export default ProjectsSection;
