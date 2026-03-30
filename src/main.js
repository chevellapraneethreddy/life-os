import { createIcons, Target, Calendar, Zap, Database, Layers, BookOpen, RefreshCw } from 'lucide';
// Anti-gravity Drift Engine
const setupDriftEngine = () => {
    const driftElements = document.querySelectorAll('.floating');
    window.addEventListener('mousemove', (e) => {
        const { clientX, clientY } = e;
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        driftElements.forEach((el) => {
            const factor = parseFloat(el.getAttribute('data-drift') || '0.03');
            // Calculate movement based on distance from center
            const moveX = (clientX - centerX) * factor;
            const moveY = (clientY - centerY) * factor;
            // Calculate tilt
            const rotateX = (clientY - centerY) * factor * -0.5;
            const rotateY = (clientX - centerX) * factor * 0.5;
            // Apply transformation (keep the floating animation's Y translate if possible, or combine)
            // We use a custom property to not interfere with the CSS animation directly if we don't have to, 
            // but here we'll just apply it to the transform.
            el.style.transform = `translate(${moveX}px, ${moveY}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
    });
};
// Galactic Particle System
const setupParticles = () => {
    const container = document.getElementById('particle-canvas-container');
    if (!container)
        return;
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx)
        return;
    let particles = [];
    const particleCount = 150;
    class Particle {
        x;
        y;
        size;
        speedX;
        speedY;
        opacity;
        color;
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.1;
            this.speedX = Math.random() * 0.4 - 0.2;
            this.speedY = Math.random() * 0.4 - 0.2;
            this.opacity = Math.random() * 0.5 + 0.1;
            const colors = ['#00f2ff', '#7000ff', '#ffffff'];
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x > canvas.width)
                this.x = 0;
            if (this.x < 0)
                this.x = canvas.width;
            if (this.y > canvas.height)
                this.y = 0;
            if (this.y < 0)
                this.y = canvas.height;
        }
        draw() {
            if (!ctx)
                return;
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.opacity;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            // Subtle glow
            if (this.size > 1.5) {
                ctx.shadowBlur = 10;
                ctx.shadowColor = this.color;
            }
            else {
                ctx.shadowBlur = 0;
            }
        }
    }
    const init = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    };
    const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    };
    window.addEventListener('resize', init);
    init();
    animate();
};
// Initialize Core Systems
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    createIcons({
        icons: {
            Target,
            Calendar,
            Zap,
            Database,
            Layers,
            BookOpen,
            RefreshCw
        }
    });
    setupParticles();
    setupDriftEngine();
    console.log('LifeOS Core Initialized');
});
//# sourceMappingURL=main.js.map