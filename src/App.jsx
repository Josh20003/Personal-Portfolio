import React, { useRef, useState } from 'react';
import './index.css';
import VillageMap from './components/VillageMap';
import AboutSection from './components/sections/AboutSection';
import ProjectsSection from './components/sections/ProjectsSection';
import SkillsSection from './components/sections/SkillsSection';
import ArcadeSection from './components/sections/ArcadeSection';
import ContactSection from './components/sections/ContactSection';

function App() {
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const audioRef = useRef(null);

  const sectionRefs = {
    about: useRef(null),
    projects: useRef(null),
    skills: useRef(null),
    arcade: useRef(null),
    contact: useRef(null),
  };

  const handleHouseClick = (houseId) => {
    // Scroll to the respective section
    if (sectionRefs[houseId] && sectionRefs[houseId].current) {
      sectionRefs[houseId].current.scrollIntoView({ behavior: 'smooth' });
    }

    // Auto-play music on first interaction if not already playing (browsers require interaction to play audio)
    if (!isMusicPlaying && audioRef.current) {
      audioRef.current.play().then(() => setIsMusicPlaying(true)).catch(e => console.log("Audio autoplay blocked:", e));
    }
  };

  const toggleMusic = () => {
    if (isMusicPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsMusicPlaying(!isMusicPlaying);
  };

  return (
    <div className="app-container grid-bg">
      {/* Background Music Player */}
      <audio ref={audioRef} src="/village-theme.wav" loop volume="0.3" />

      <header className="top-nav">
        <div className="logo-container">
          <span className="logo-icon"></span>
          <h1>JOSH MEñEZ PORTFOLIO</h1>
        </div>
        <div className="nav-controls">
          <button className="music-toggle-btn" onClick={toggleMusic} title="Toggle RPG Music">
            {isMusicPlaying ? '🔊 MUSIC ON' : '🔈 MUSIC OFF'}
          </button>
          <p className="instruction blink-text">CLICK A HOUSE TO EXPLORE</p>
        </div>
      </header>

      <main className="map-container">
        <VillageMap onHouseClick={handleHouseClick} />
      </main>

      <div className="content-sections">
        <section ref={sectionRefs.about} id="about" className="page-section">
          <div className="section-header-block">
            <div className="section-category">🏠 ABOUT</div>
            <h2 className="section-title"><span className="title-arrow">▶</span> CHARACTER INFO</h2>
          </div>
          <AboutSection />
        </section>

        <section ref={sectionRefs.skills} id="skills" className="page-section">
          <div className="section-header-block">
            <div className="section-category">⚔️ SKILLS</div>
            <h2 className="section-title"><span className="title-arrow">▶</span> SKILL TREE</h2>
          </div>
          <SkillsSection />
        </section>

        <section ref={sectionRefs.projects} id="projects" className="page-section">
          <div className="section-header-block">
            <div className="section-category">📜 QUESTS</div>
            <h2 className="section-title"><span className="title-arrow">▶</span> QUEST LOG</h2>
          </div>
          <ProjectsSection />
        </section>

        <section ref={sectionRefs.arcade} id="arcade" className="page-section">
          <div className="section-header-block">
            <div className="section-category">🕹️ ARCADE</div>
            <h2 className="section-title"><span className="title-arrow">▶</span> MINI GAME</h2>
          </div>
          <ArcadeSection />
        </section>

        <section ref={sectionRefs.contact} id="contact" className="page-section">
          <div className="section-header-block">
            <div className="section-category">📬 MAIL</div>
            <h2 className="section-title"><span className="title-arrow">▶</span> MESSAGE BOARD</h2>
          </div>
          <ContactSection />
        </section>
      </div>
    </div>
  );
}

export default App;
