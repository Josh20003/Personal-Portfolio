import React from 'react';
import './TerminalModal.css';

const TerminalModal = ({ title, isOpen, onClose, children }) => {
    if (!isOpen) return null;

    return (
        <div className="terminal-overlay" onClick={onClose}>
            <div
                className="terminal-modal terminal-box"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="terminal-header">
                    <h2 className="terminal-title">{title}</h2>
                    <button className="terminal-close" onClick={onClose}>X</button>
                </div>
                <div className="terminal-content">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default TerminalModal;
