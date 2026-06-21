export class Effects {
    constructor() {
        this.canvas = document.getElementById('effects-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.maxParticles = 200; // Limit total particles for performance
        this._resize();
        
        window.addEventListener('resize', () => this._resize());
        this._animate();
    }

    _resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    explodeAtCells(cellElements, colorHex) {
        // Only process first 5 cells to prevent lag on big clears
        const cellsToProcess = cellElements.slice(0, 5);
        
        cellsToProcess.forEach(el => {
            const rect = el.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            this._createBurst(x, y, colorHex);
        });
    }

    _createBurst(x, y, color) {
        // Reduced particle count for better performance
        const particleCount = 8;
        
        for (let i = 0; i < particleCount; i++) {
            // Check particle limit
            if (this.particles.length >= this.maxParticles) break;
            
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 2;
            const size = Math.random() * 4 + 2; // Smaller particles
            
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 2,
                life: 1.0,
                color: color,
                size: size
            });
        }
        
        // Add just a few sparkles
        const sparkleCount = 4;
        for (let i = 0; i < sparkleCount; i++) {
            if (this.particles.length >= this.maxParticles) break;
            
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4 + 1;
            
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1,
                life: 1.0,
                color: '#fbbf24',
                size: Math.random() * 2 + 1,
                isSparkle: true
            });
        }
    }

    _animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Batch filter for performance
        this.particles = this.particles.filter(p => p.life > 0);
        
        // Batch render all particles
        this.particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.3; // Slightly less gravity for smoother motion
            p.life -= 0.03; // Faster fade out
            
            this.ctx.globalAlpha = p.life;
            this.ctx.fillStyle = p.color;
            
            if (p.isSparkle) {
                // Simple circle for sparkles (faster than star shape)
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
                this.ctx.fill();
            } else {
                // Simple circle for particles (much faster than rotated rectangles)
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
                this.ctx.fill();
            }
        });
        
        this.ctx.globalAlpha = 1.0;
        requestAnimationFrame(() => this._animate());
    }
}