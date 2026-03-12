import React, { useState, useEffect, useRef } from 'react';
import './VillageMap.css';
import { playMenuSelect } from '../utils/SoundManager';

const HOUSES = {
    about: { id: 'about', label: '🏠 ABOUT', src: '/yellow-house.png', size: 95 },
    projects: { id: 'projects', label: '⚔️ QUESTS', src: '/red-house.png', size: 95 },
    skills: { id: 'skills', label: '🛡️ SKILLS', src: '/blue-house.png', size: 100 },
    arcade: { id: 'arcade', label: '🕹️ ARCADE', src: '/green-house.png', size: 95 },
    contact: { id: 'contact', label: '📜 COMMS', src: '/purple-house.png', size: 80 }
};

// Continuous circular track mapped to the user's specific red line
const RING_PATH = [
    { x: 21, y: 34, houseId: 'about' },      // 0
    { x: 25, y: 24 },
    { x: 33, y: 15 },
    { x: 42, y: 13 },
    { x: 48, y: 22 },
    { x: 51, y: 34, houseId: 'projects' },   // 5
    { x: 51, y: 44 },
    { x: 58, y: 48 },
    { x: 68, y: 45 },
    { x: 74, y: 38 },
    { x: 80, y: 34, houseId: 'skills' },     // 10
    { x: 77, y: 45 },
    { x: 74, y: 60 },
    { x: 69, y: 78, houseId: 'contact' },    // 13
    { x: 63, y: 65 },
    { x: 55, y: 55 },
    { x: 45, y: 53 },
    { x: 38, y: 65 },
    { x: 32.5, y: 78, houseId: 'arcade' },   // 18
    { x: 27, y: 88 },
    { x: 22, y: 85 },
    { x: 22, y: 70 },
    { x: 26, y: 58 },
    { x: 31, y: 48 },
    { x: 27, y: 40 }                         // 24. Closes back to 0
];

const VillageMap = ({ onHouseClick }) => {
    // Character state includes position, transition duration, and horizontal flip (facing direction)
    const [charState, setCharState] = useState({
        x: RING_PATH[0].x,
        y: RING_PATH[0].y,
        duration: 0,
        flip: 1
    });
    const [isMoving, setIsMoving] = useState(false);
    const [currentHouseId, setCurrentHouseId] = useState('about');

    // Animate movement queue
    const movementQueue = useRef([]);

    const processQueue = () => {
        if (movementQueue.current.length === 0) {
            setIsMoving(false);
            return;
        }

        setIsMoving(true);
        const nextTarget = movementQueue.current.shift();

        setCharState(prev => {
            // Calculate distance to determine animation duration
            const dx = Math.abs(prev.x - nextTarget.x);
            const dy = Math.abs(prev.y - nextTarget.y);
            const distance = Math.sqrt(dx * dx + dy * dy);
            // Ensuring smooth CSS execution by bumping slightly. Floor removed so corners stay fast
            const duration = Math.max(150, Math.floor(distance * 60));

            // Determine facing direction. Buffer against tiny 0px changes causing a flip.
            const flip = nextTarget.x < prev.x - 0.1 ? -1 : (nextTarget.x > prev.x + 0.1 ? 1 : prev.flip);

            // Trigger the next step after this animation finishes
            if (nextTarget.isFinal) {
                setTimeout(() => {
                    onHouseClick(nextTarget.houseId);
                    setCurrentHouseId(nextTarget.houseId);
                    setIsMoving(false); // Make sure to stop the walking bob animation!
                }, duration + 600);
            } else {
                setTimeout(processQueue, duration);
            }

            return { x: nextTarget.x, y: nextTarget.y, duration, flip };
        });
    };

    const handleHouseClick = (houseId) => {
        if (isMoving || houseId === currentHouseId) return;

        // Play RPG select sound
        playMenuSelect();

        const startIndex = RING_PATH.findIndex(p => p.houseId === currentHouseId);
        const endIndex = RING_PATH.findIndex(p => p.houseId === houseId);

        // Build clockwise path array of indices
        let pathCw = [];
        let cur = startIndex;
        while (cur !== endIndex) {
            cur = (cur + 1) % RING_PATH.length;
            pathCw.push(cur);
        }

        // Build counter-clockwise path array of indices
        let pathCcw = [];
        cur = startIndex;
        while (cur !== endIndex) {
            cur = (cur - 1 + RING_PATH.length) % RING_PATH.length;
            pathCcw.push(cur);
        }

        // Choose shortest path direction along the circle
        const chosenPath = pathCw.length <= pathCcw.length ? pathCw : pathCcw;

        const queue = chosenPath.map((idx, i) => {
            const isFinal = (i === chosenPath.length - 1);
            return {
                x: RING_PATH[idx].x,
                y: RING_PATH[idx].y,
                isFinal: isFinal,
                houseId: isFinal ? houseId : undefined
            };
        });

        movementQueue.current = queue;

        if (!isMoving) {
            processQueue();
        }
    };

    return (
        <div className="nav-village-container">
            {/* Map Background */}
            <img src="/village-bg.png" alt="RPG Village Map" className="map-bg-img" />

            {/* Render Houses by finding their matching ring node coordinate */}
            {Object.values(HOUSES).map((house) => {
                const nodeNode = RING_PATH.find(p => p.houseId === house.id);
                // The door coordinates are perfectly matched to the house's footprint in the image
                const renderX = nodeNode.x;
                const renderY = nodeNode.y - 6;

                return (
                    <div
                        key={house.id}
                        className="house-item"
                        style={{ left: `${renderX}%`, top: `${renderY}%` }}
                        onClick={() => handleHouseClick(house.id)}
                        title={house.label}
                    >
                        <div className="house-label">{house.label}</div>
                        <img src={house.src} alt={house.label} className="house-img" style={{ width: `${house.size}px` }} />
                    </div>
                );
            })}

            {/* Render Player Character */}
            <div
                className={`player-sprite float-anim ${isMoving ? 'walking' : ''}`}
                style={{
                    left: `${charState.x}%`,
                    top: `${charState.y}%`,
                    transitionDuration: `${charState.duration}ms`
                }}
            >
                <img
                    src="/character.png"
                    alt="Player"
                    className="char-img"
                    style={{ transform: `scaleX(${charState.flip})` }}
                />
            </div>
        </div>
    );
};

export default VillageMap;
