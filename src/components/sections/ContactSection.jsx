import React from 'react';
import './ContactSection.css';

const ContactSection = () => {
    return (
        <div className="contact-container">
            <div className="message-board">
                <div className="board-entry">
                    <span className="board-label">EMAIL:</span>
                    <a href="mailto:dev@example.com" className="board-link">johnjoshmenez@gmail.com</a>
                </div>
                <div className="board-entry">
                    <span className="board-label">GITHUB:</span>
                    <a href="https://github.com/developer" target="_blank" rel="noreferrer" className="board-link">https://github.com/Josh20003</a>
                </div>
                <div className="board-entry">
                    <span className="board-label">LINKEDIN:</span>
                    <a href="https://linkedin.com/in/developer" target="_blank" rel="noreferrer" className="board-link">linkedin.com/in/developer</a>
                </div>
            </div>

            <div className="footer-message">
                <p>"Let's build something great together"</p>
                <p className="copyright">© 2026 ★ CRAFTED WITH PIXELS, CODE & COFFEE ★</p>
            </div>
        </div>
    );
};

export default ContactSection;
