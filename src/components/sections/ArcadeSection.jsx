import React from 'react';
import './ArcadeSection.css';

const ArcadeSection = () => {
    return (
        <div className="arcade-container">
            <div className="arcade-screen">
                <div className="arcade-header">
                    <span>SCORE: 00000</span>
                    <span>HI-SCORE: 99999</span>
                </div>
                <div className="arcade-game-area">
                    <div className="game-title blink-text">SNAKE.EXE</div>
                    <div className="press-start blink-text">PRESS SPACE TO START</div>
                </div>
            </div>
            <div className="arcade-controls">
                <p>CONTROLS: WASD / ARROW KEYS</p>
            </div>
        </div>
    );
};

export default ArcadeSection;
