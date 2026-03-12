import React from 'react';
import './AboutSection.css';

const AboutSection = () => {
    return (
        <div className="about-section">
            <div className="command-line">
                <span className="prompt">▶</span> <span className="command">PLAYER.identify()</span>
            </div>
            <div className="output">
                <span className="return-arrow">↳</span> Full Stack Developer
            </div>

            <div className="command-line">
                <span className="prompt">▶</span> <span className="command">PLAYER.loadSkills()</span>
            </div>
            <div className="output">
                <span className="return-arrow">↳</span> React | TypeScript | Node.js | Python
            </div>

            <div className="command-line">
                <span className="prompt">▶</span> <span className="command">PLAYER.getQuest()</span>
            </div>
            <div className="output">
                <span className="return-arrow">↳</span> Building things that matter_
            </div>

            <div className="cursor-line">
                <span className="prompt">▶</span> <span className="cursor cursor-blink">█</span>
            </div>

            <div className="stats-container">
                <div className="stat-row">
                    <span className="stat-label">HP</span>
                    <div className="stat-bar hp-bar">
                        {Array.from({ length: 10 }).map((_, i) => <div key={i} className="block active"></div>)}
                    </div>
                </div>
                <div className="stat-row">
                    <span className="stat-label">MP</span>
                    <div className="stat-bar mp-bar">
                        {Array.from({ length: 10 }).map((_, i) => <div key={i} className={`block ${i < 7 ? 'active' : ''}`}></div>)}
                    </div>
                </div>
                <div className="stat-row">
                    <span className="stat-label">XP</span>
                    <div className="stat-bar xp-bar">
                        {Array.from({ length: 10 }).map((_, i) => <div key={i} className={`block ${i < 8 ? 'active' : ''}`}></div>)}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AboutSection;
