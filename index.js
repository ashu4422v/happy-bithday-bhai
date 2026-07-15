document.addEventListener("DOMContentLoaded", () => {
    const introScreen = document.getElementById("intro-screen");
    const mainDashboard = document.getElementById("main-dashboard");
    const envelope = document.getElementById("envelope");
    const musicBtn = document.getElementById("music-btn");
    const music = document.getElementById("birthday-music");
    const photoCard = document.getElementById("interactive-photo-card");
    const reactionButtons = document.querySelectorAll(".reaction-btn");
    
    // Canvas Setup
    const canvas = document.getElementById("particle-canvas");
    const ctx = canvas.getContext("2d");
    
    let canvasWidth = window.innerWidth;
    let canvasHeight = window.innerHeight;
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    
    window.addEventListener("resize", () => {
        canvasWidth = window.innerWidth;
        canvasHeight = window.innerHeight;
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
    });

    // Particle classes and variables
    const particles = [];
    const EMOJIS_LIMIT = 150;
    const STARS_LIMIT = 45;
    
    class Star {
        constructor() {
            this.reset();
        }
        
        reset() {
            this.x = Math.random() * canvasWidth;
            this.y = Math.random() * canvasHeight;
            this.size = Math.random() * 2.5 + 0.5;
            this.speed = Math.random() * 0.15 + 0.05;
            this.opacity = Math.random() * 0.5 + 0.3;
            this.fadeSpeed = Math.random() * 0.005 + 0.002;
            this.fadeDir = Math.random() > 0.5 ? 1 : -1;
            this.color = Math.random() > 0.7 ? '#fccf31' : '#ffffff';
        }
        
        update() {
            this.y -= this.speed;
            if (this.y < 0) {
                this.y = canvasHeight;
                this.x = Math.random() * canvasWidth;
            }
            
            // Twinkling
            this.opacity += this.fadeSpeed * this.fadeDir;
            if (this.opacity > 0.8) {
                this.fadeDir = -1;
            } else if (this.opacity < 0.2) {
                this.fadeDir = 1;
            }
        }
        
        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.shadowBlur = 8;
            ctx.shadowColor = this.color;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
    
    class EmojiParticle {
        constructor(x, y, emoji) {
            this.x = x;
            this.y = y;
            this.emoji = emoji;
            this.size = Math.random() * 20 + 20; // Size between 20px and 45px
            
            // Random direction shoot Out
            const angle = Math.random() * Math.PI * 2;
            const force = Math.random() * 12 + 5;
            this.vx = Math.cos(angle) * force;
            this.vy = Math.sin(angle) * force - 6; // Tendency to pop upwards
            
            this.gravity = 0.35;
            this.friction = 0.98;
            this.rotation = Math.random() * Math.PI * 2;
            this.rotationSpeed = (Math.random() - 0.5) * 0.2;
            this.opacity = 1.0;
            this.fadeSpeed = Math.random() * 0.015 + 0.01;
        }
        
        update() {
            this.vx *= this.friction;
            this.vy *= this.friction;
            this.vy += this.gravity;
            
            this.x += this.vx;
            this.y += this.vy;
            
            this.rotation += this.rotationSpeed;
            this.opacity -= this.fadeSpeed;
        }
        
        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.font = `${this.size}px Arial`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.fillText(this.emoji, 0, 0);
            ctx.restore();
        }
    }

    // Populate background stars
    const activeStars = [];
    for (let i = 0; i < STARS_LIMIT; i++) {
        activeStars.push(new Star());
    }

    // Particle Animation Loop
    function animate() {
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        
        // Stars background rendering
        activeStars.forEach(star => {
            star.update();
            star.draw();
        });
        
        // Active Emojis / Confetti rendering
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.update();
            p.draw();
            
            // Remove faded particles
            if (p.opacity <= 0) {
                particles.splice(i, 1);
            }
        }
        
        requestAnimationFrame(animate);
    }
    animate();

    // Helper: spawn local emoji explosion
    function spawnExplosion(x, y, emojiSymbol, count = 25) {
        if (particles.length > EMOJIS_LIMIT) {
            // Remove oldest elements to preserve performance
            particles.splice(0, count);
        }
        for (let i = 0; i < count; i++) {
            particles.push(new EmojiParticle(x, y, emojiSymbol));
        }
    }

    // Trigger Envelope Open Screen Transition
    envelope.addEventListener("click", () => {
        // Start playing music
        music.play().then(() => {
            musicBtn.classList.add("playing");
        }).catch(err => {
            console.log("Autoplay blocked by browser. Play started on user interaction.");
        });
        
        // Envelope animation styling
        envelope.classList.add("open");
        
        // Brief timeout for animations, then transition pages
        setTimeout(() => {
            introScreen.classList.add("hidden");
            mainDashboard.classList.remove("hidden");
            
            // 3D entry animation trigger
            mainDashboard.style.opacity = 0;
            mainDashboard.style.transition = "opacity 0.8s ease-in-out";
            setTimeout(() => {
                mainDashboard.style.opacity = 1;
            }, 50);

            // Initial celebration blast (multiple spots on screen)
            const centerX = canvasWidth / 2;
            const centerY = canvasHeight / 2;
            
            spawnExplosion(centerX - 150, centerY, "🎈", 20);
            spawnExplosion(centerX + 150, centerY, "🎉", 20);
            spawnExplosion(centerX, centerY - 100, "✨", 20);
            spawnExplosion(centerX, centerY + 100, "🎂", 15);
        }, 800);
    });

    // Tap anywhere on canvas/body to spawn sparkles after intro
    window.addEventListener("click", (e) => {
        // Only trigger clicks once intro is hidden
        if (introScreen.classList.contains("hidden")) {
            // Ignore if clicked on buttons or interactive cards to avoid conflicts
            if (e.target.tagName !== "BUTTON" && !e.target.closest(".glass-card") && !e.target.closest(".music-toggle")) {
                const sparkles = ["✨", "🌟", "💖", "🎉", "🔥", "🌸"];
                const pickSparkle = sparkles[Math.floor(Math.random() * sparkles.length)];
                spawnExplosion(e.clientX, e.clientY, pickSparkle, 12);
            }
        }
    });

    // Music Player Controller
    musicBtn.addEventListener("click", () => {
        if (music.paused) {
            music.play();
            musicBtn.classList.add("playing");
        } else {
            music.pause();
            musicBtn.classList.remove("playing");
        }
    });

    // 3D Card Hover-Tilt Effect for Manish's Photo
    photoCard.addEventListener("mousemove", (e) => {
        const rect = photoCard.getBoundingClientRect();
        
        // Mouse coordinates relative to card center
        const cardWidth = rect.width;
        const cardHeight = rect.height;
        const mouseX = e.clientX - rect.left - (cardWidth / 2);
        const mouseY = e.clientY - rect.top - (cardHeight / 2);
        
        // Angle constraints (max 15 degrees tilting rotation)
        const angleX = -(mouseY / (cardHeight / 2)) * 12;
        const angleY = (mouseX / (cardWidth / 2)) * 12;
        
        photoCard.style.transform = `rotateX(${angleX}deg) rotateY(${angleY}deg) scale3d(1.02, 1.02, 1.02)`;
        
        // Dynamic lighting shimmer shift
        const glowBorder = photoCard.querySelector(".photo-glow-border");
        if (glowBorder) {
            const glowDirection = (Math.atan2(mouseY, mouseX) * 180 / Math.PI) + 90;
            glowBorder.style.background = `linear-gradient(${glowDirection}deg, var(--primary), var(--secondary)) border-box`;
        }
    });
    
    photoCard.addEventListener("mouseleave", () => {
        photoCard.style.transform = "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
        photoCard.style.transition = "transform 0.5s ease-out";
        
        const glowBorder = photoCard.querySelector(".photo-glow-border");
        if (glowBorder) {
            glowBorder.style.background = "linear-gradient(135deg, var(--primary), var(--secondary)) border-box";
        }
    });
    
    photoCard.addEventListener("mouseenter", () => {
        photoCard.style.transition = "none";
    });

    // Reaction Buttons click listeners to burst local emojis
    reactionButtons.forEach(btn => {
        btn.addEventListener("click", (e) => {
            const rect = btn.getBoundingClientRect();
            // Center of the clicked button
            const clickX = rect.left + (rect.width / 2);
            const clickY = rect.top + (rect.height / 2);
            const emoji = btn.getAttribute("data-emoji");
            
            // Pop button visually
            btn.style.transform = "scale(0.9)";
            setTimeout(() => { btn.style.transform = ""; }, 100);
            
            // Shoot emojis
            spawnExplosion(clickX, clickY, emoji, 20);
        });
    });
});
