import React from 'react';
import './SkillsSection.css';

const skills = [
    { name: "React / JavaScript", level: 9, max: 10, color: "var(--accent-gold)" },
    { name: "Node.js / Python", level: 8, max: 10, color: "var(--text-primary)" },
    { name: "PostgreSQL / Redis", level: 7, max: 10, color: "var(--accent-blue)" },
    { name: "Docker / Kubernetes", level: 6, max: 10, color: "var(--text-secondary)" },
    { name: "Rust", level: 5, max: 10, color: "#ff5555" }
];

const SkillsSection = () => {
    return (
        <div className="skills-container">
            {skills.map(skill => (
                <div key={skill.name} className="skill-row">
                    <div className="skill-info">
                        <span className="skill-lvl">LVL {skill.level}</span>
                        <span className="skill-name">{skill.name}</span>
                    </div>
                    <div className="skill-progress">
                        {Array.from({ length: skill.max }).map((_, i) => (
                            <div
                                key={i}
                                className={`skill-block ${i < skill.level ? 'active' : ''}`}
                                style={{ backgroundColor: i < skill.level ? skill.color : '#111', borderColor: i < skill.level ? skill.color : '#333' }}
                            ></div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default SkillsSection;
