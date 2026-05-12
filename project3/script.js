class Bubble {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = 20;
        this.maxSize = 100;
        this.isGrowing = true;
        this.isFloating = false;
        this.element = document.createElement('div');
        this.element.classList.add('bubble');
        this.createBubble();
        
        this.element.addEventListener('click', () => this.pop());
    }

    createBubble() {
        this.element.style.width = this.size + 'px';
        this.element.style.height = this.size + 'px';
        this.element.style.left = (this.x - this.size / 2) + 'px';
        this.element.style.top = (this.y - this.size / 2) + 'px';
        document.getElementById('bubbleContainer').appendChild(this.element);
    }

    grow() {
        if (this.isGrowing && !this.isFloating && this.size < this.maxSize) {
            this.size += 2;
            this.updatePosition();
        }
    }

    updatePosition() {
        this.element.style.width = this.size + 'px';
        this.element.style.height = this.size + 'px';
        this.element.style.left = (this.x - this.size / 2) + 'px';
        this.element.style.top = (this.y - this.size / 2) + 'px';
    }

    startFloating() {
        this.isGrowing = false;
        this.isFloating = true;
        this.element.classList.add('floating');
        
        // Remove bubble after animation
        setTimeout(() => {
            if (this.element.parentNode) {
                this.element.remove();
            }
        }, 4000);
    }

    pop() {
        // Stop floating animation if it's floating
        if (this.isFloating) {
            this.element.classList.remove('floating');
        }

        // Get current position from the element (accounts for floating animation)
        const currentLeft = parseFloat(this.element.style.left);
        const currentTop = parseFloat(this.element.style.top);
        const currentX = currentLeft + this.size / 2;
        const currentY = currentTop + this.size / 2;

        // Play pop sound
        playPopSound();

        // Create pop burst effect at current position
        const burst = document.createElement('div');
        burst.classList.add('bubble-pop');
        burst.style.width = this.size + 'px';
        burst.style.height = this.size + 'px';
        burst.style.left = (currentX - this.size / 2) + 'px';
        burst.style.top = (currentY - this.size / 2) + 'px';
        burst.style.background = `radial-gradient(circle, rgba(100, 200, 255, 0.8), rgba(100, 200, 255, 0))`;
        document.getElementById('bubbleContainer').appendChild(burst);

        setTimeout(() => burst.remove(), 500);

        // Create water particles at current position
        this.createWaterSprinkle(currentX, currentY);

        // Remove bubble
        this.element.remove();
        bubbles = bubbles.filter(b => b !== this);
    }

    createWaterSprinkle(x = this.x, y = this.y) {
        const particleCount = 12;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.classList.add('particle');
            
            // Random particle properties
            const angle = (i / particleCount) * Math.PI * 2;
            const velocity = 50 + Math.random() * 100;
            const tx = Math.cos(angle) * velocity;
            const ty = Math.sin(angle) * velocity + 50; // Gravity effect
            
            particle.style.left = x + 'px';
            particle.style.top = y + 'px';
            particle.style.width = '8px';
            particle.style.height = '8px';
            particle.style.background = `hsl(200, 100%, ${50 + Math.random() * 30}%)`;
            particle.style.borderRadius = '50%';
            particle.style.setProperty('--tx', tx + 'px');
            particle.style.setProperty('--ty', ty + 'px');
            
            document.getElementById('bubbleContainer').appendChild(particle);
            
            // Trigger animation
            setTimeout(() => {
                particle.classList.add('falling');
            }, 10);
            
            // Remove particle after animation
            setTimeout(() => particle.remove(), 800);
        }
    }
}

let bubbles = [];
let mouseDown = false;
let currentBubble = null;
let mouseX = 0;
let mouseY = 0;

// Track mouse position
document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

// Create bubble on mouse down
document.addEventListener('mousedown', (e) => {
    // Don't create bubble if clicking on UI elements at top or on existing bubbles
    if (e.clientY < 150) return;
    if (e.target.classList.contains('bubble')) return;
    
    mouseDown = true;
    currentBubble = new Bubble(mouseX, mouseY);
    bubbles.push(currentBubble);
});

// Grow bubble while mouse is down
document.addEventListener('mousemove', () => {
    if (currentBubble) {
        currentBubble.grow();
    }
});

// Stop growing and start floating on mouse up
document.addEventListener('mouseup', () => {
    if (currentBubble) {
        currentBubble.startFloating();
        currentBubble = null;
    }
    mouseDown = false;
});

// Continue growing for all active bubbles
setInterval(() => {
    if (currentBubble) {
        currentBubble.grow();
    }
}, 30);

// Create soothing pop sound using Web Audio API
function playPopSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        const now = audioContext.currentTime;
        
        // Create multiple oscillators for a soothing effect
        const osc1 = audioContext.createOscillator();
        const osc2 = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(audioContext.destination);
        
        // Soothing pop with lower frequencies
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(80, now);
        osc1.frequency.exponentialRampToValueAtTime(40, now + 0.2);
        
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(120, now);
        osc2.frequency.exponentialRampToValueAtTime(60, now + 0.2);
        
        // Gentle volume envelope
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.05, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.25);
        osc2.stop(now + 0.25);
    } catch (e) {
        console.log('Pop sound could not be played');
    }
}

// Add click feedback with sound variation
document.addEventListener('click', (e) => {
    // Check if clicked on bubble is handled by bubble's own click handler
    if (!e.target.classList.contains('bubble')) {
        // Optional: Small feedback sound for empty clicks
    }
});

console.log('🫧 Bubble Pop loaded! Click and drag to create bubbles!');
