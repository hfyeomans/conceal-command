// Missile Command Game Logic

let canvas;
let ctx;

// Game state
let gameState = {
    running: false,
    score: 0,
    level: 1,
    ammo: 30,
    cities: [],
    enemyMissiles: [],
    playerMissiles: [],
    explosions: [],
    particles: []
};

// Game constants
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const GROUND_HEIGHT = 550;
const CITY_WIDTH = 40;
const CITY_HEIGHT = 30;
const NUM_CITIES = 6;
const ENEMY_MISSILE_SPEED = 1;
const PLAYER_MISSILE_SPEED = 5;
const EXPLOSION_RADIUS = 50;
const EXPLOSION_DURATION = 60;

// City class
class City {
    constructor(x) {
        this.x = x;
        this.y = GROUND_HEIGHT - CITY_HEIGHT;
        this.width = CITY_WIDTH;
        this.height = CITY_HEIGHT;
        this.alive = true;
    }

    draw() {
        if (!this.alive) return;

        ctx.fillStyle = '#00ff00';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Draw building details
        ctx.fillStyle = '#000';
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                ctx.fillRect(
                    this.x + 5 + i * 12,
                    this.y + 5 + j * 8,
                    5, 5
                );
            }
        }
    }

    checkHit(x, y, radius) {
        if (!this.alive) return false;

        const cityCenter = {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2
        };

        const distance = Math.sqrt(
            Math.pow(x - cityCenter.x, 2) +
            Math.pow(y - cityCenter.y, 2)
        );

        if (distance < radius) {
            this.alive = false;
            gameState.score = Math.max(0, gameState.score - 100);
            return true;
        }
        return false;
    }
}

// Missile class
class EnemyMissile {
    constructor(level) {
        this.startX = Math.random() * CANVAS_WIDTH;
        this.startY = 0;
        this.x = this.startX;
        this.y = this.startY;

        // Target random city or ground
        const targetCity = gameState.cities[Math.floor(Math.random() * gameState.cities.length)];
        this.targetX = targetCity.alive ?
            targetCity.x + targetCity.width / 2 :
            Math.random() * CANVAS_WIDTH;
        this.targetY = GROUND_HEIGHT;

        // Calculate velocity
        const angle = Math.atan2(
            this.targetY - this.startY,
            this.targetX - this.startX
        );

        const speed = ENEMY_MISSILE_SPEED * (1 + level * 0.1);
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        this.trail = [];
        this.active = true;
    }

    update() {
        if (!this.active) return;

        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 20) this.trail.shift();

        this.x += this.vx;
        this.y += this.vy;

        // Check if reached ground
        if (this.y >= GROUND_HEIGHT) {
            this.active = false;
            createExplosion(this.x, this.y, true);
        }
    }

    draw() {
        if (!this.active) return;

        // Draw trail
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < this.trail.length; i++) {
            const alpha = i / this.trail.length;
            ctx.globalAlpha = alpha;
            if (i === 0) {
                ctx.moveTo(this.trail[i].x, this.trail[i].y);
            } else {
                ctx.lineTo(this.trail[i].x, this.trail[i].y);
            }
        }
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Draw missile head
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Player missile class
class PlayerMissile {
    constructor(targetX, targetY) {
        this.x = CANVAS_WIDTH / 2;
        this.y = GROUND_HEIGHT;
        this.targetX = targetX;
        this.targetY = targetY;

        const distance = Math.sqrt(
            Math.pow(targetX - this.x, 2) +
            Math.pow(targetY - this.y, 2)
        );

        const angle = Math.atan2(
            this.targetY - this.y,
            this.targetX - this.x
        );

        this.vx = Math.cos(angle) * PLAYER_MISSILE_SPEED;
        this.vy = Math.sin(angle) * PLAYER_MISSILE_SPEED;

        this.trail = [];
        this.active = true;
        this.distance = distance;
    }

    update() {
        if (!this.active) return;

        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 15) this.trail.shift();

        this.x += this.vx;
        this.y += this.vy;

        // Check if reached target
        const distToTarget = Math.sqrt(
            Math.pow(this.targetX - this.x, 2) +
            Math.pow(this.targetY - this.y, 2)
        );

        if (distToTarget < PLAYER_MISSILE_SPEED) {
            this.active = false;
            createExplosion(this.x, this.y, false);
        }
    }

    draw() {
        if (!this.active) return;

        // Draw trail
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < this.trail.length; i++) {
            const alpha = i / this.trail.length;
            ctx.globalAlpha = alpha;
            if (i === 0) {
                ctx.moveTo(this.trail[i].x, this.trail[i].y);
            } else {
                ctx.lineTo(this.trail[i].x, this.trail[i].y);
            }
        }
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Draw missile head
        ctx.fillStyle = '#00ff00';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Explosion class
class Explosion {
    constructor(x, y, isEnemy) {
        this.x = x;
        this.y = y;
        this.isEnemy = isEnemy;
        this.radius = 0;
        this.maxRadius = EXPLOSION_RADIUS;
        this.duration = EXPLOSION_DURATION;
        this.age = 0;
        this.active = true;
    }

    update() {
        this.age++;

        if (this.age < this.duration / 2) {
            this.radius += (this.maxRadius / (this.duration / 2));
        } else {
            this.radius -= (this.maxRadius / (this.duration / 2));
        }

        if (this.age >= this.duration) {
            this.active = false;
            this.radius = 0;
        }

        // Check collisions with enemy missiles (only player explosions)
        if (!this.isEnemy && this.radius > 0) {
            gameState.enemyMissiles.forEach(missile => {
                if (!missile.active) return;

                const dist = Math.sqrt(
                    Math.pow(this.x - missile.x, 2) +
                    Math.pow(this.y - missile.y, 2)
                );

                if (dist < this.radius) {
                    missile.active = false;
                    gameState.score += 10;
                    createParticles(missile.x, missile.y);
                }
            });
        }

        // Check collisions with cities (only enemy explosions)
        if (this.isEnemy && this.radius > 0) {
            gameState.cities.forEach(city => {
                city.checkHit(this.x, this.y, this.radius);
            });
        }
    }

    draw() {
        if (!this.active || this.radius <= 0) return;

        const color = this.isEnemy ? '#ff0000' : '#ffff00';
        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, this.radius
        );

        gradient.addColorStop(0, color);
        gradient.addColorStop(0.5, `${color}88`);
        gradient.addColorStop(1, `${color}00`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Draw outer ring
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.stroke();
    }
}

// Particle class for visual effects
class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 4;
        this.vy = (Math.random() - 0.5) * 4;
        this.life = 30;
        this.maxLife = 30;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
    }

    draw() {
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ffff00';
        ctx.fillRect(this.x, this.y, 3, 3);
        ctx.globalAlpha = 1;
    }
}

// Helper functions
function createExplosion(x, y, isEnemy) {
    gameState.explosions.push(new Explosion(x, y, isEnemy));
}

function createParticles(x, y) {
    for (let i = 0; i < 10; i++) {
        gameState.particles.push(new Particle(x, y));
    }
}

function initGame() {
    gameState.cities = [];
    const spacing = CANVAS_WIDTH / (NUM_CITIES + 1);

    for (let i = 0; i < NUM_CITIES; i++) {
        gameState.cities.push(
            new City(spacing * (i + 1) - CITY_WIDTH / 2)
        );
    }
}

function startGame() {
    gameState.running = true;
    gameState.score = 0;
    gameState.level = 1;
    gameState.ammo = 30;
    gameState.enemyMissiles = [];
    gameState.playerMissiles = [];
    gameState.explosions = [];
    gameState.particles = [];

    initGame();

    document.getElementById('instructions').classList.add('hidden');
    document.getElementById('gameOver').classList.add('hidden');

    spawnWave();
    gameLoop();
}

function spawnWave() {
    const numMissiles = 5 + gameState.level * 2;

    for (let i = 0; i < numMissiles; i++) {
        setTimeout(() => {
            if (gameState.running) {
                gameState.enemyMissiles.push(
                    new EnemyMissile(gameState.level)
                );
            }
        }, i * 1000);
    }
}

function checkWaveComplete() {
    const activeEnemies = gameState.enemyMissiles.filter(m => m.active).length;
    const activeExplosions = gameState.explosions.filter(e => e.active).length;

    if (activeEnemies === 0 && activeExplosions === 0) {
        // Check if any cities are alive
        const aliveCities = gameState.cities.filter(c => c.alive).length;

        if (aliveCities === 0) {
            endGame();
        } else {
            // Wave complete - next level
            gameState.level++;
            gameState.ammo += 20;
            setTimeout(() => {
                if (gameState.running) {
                    spawnWave();
                }
            }, 2000);
        }
    }
}

function endGame() {
    gameState.running = false;

    document.getElementById('finalScore').textContent = gameState.score;
    document.getElementById('finalLevel').textContent = gameState.level;
    document.getElementById('gameOver').classList.remove('hidden');
}

function updateUI() {
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('level').textContent = gameState.level;
    document.getElementById('ammo').textContent = gameState.ammo;
}

function drawGround() {
    ctx.fillStyle = '#654321';
    ctx.fillRect(0, GROUND_HEIGHT, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_HEIGHT);

    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_HEIGHT);
    ctx.lineTo(CANVAS_WIDTH, GROUND_HEIGHT);
    ctx.stroke();
}

function drawLauncher() {
    const launcherX = CANVAS_WIDTH / 2;
    const launcherY = GROUND_HEIGHT;

    ctx.fillStyle = '#0000ff';
    ctx.beginPath();
    ctx.moveTo(launcherX - 20, launcherY);
    ctx.lineTo(launcherX + 20, launcherY);
    ctx.lineTo(launcherX, launcherY - 30);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 2;
    ctx.stroke();
}

function gameLoop() {
    if (!gameState.running) return;

    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw stars in background
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 50; i++) {
        const x = (i * 123) % CANVAS_WIDTH;
        const y = (i * 456) % (GROUND_HEIGHT - 100);
        ctx.fillRect(x, y, 1, 1);
    }

    // Draw ground and launcher
    drawGround();
    drawLauncher();

    // Update and draw cities
    gameState.cities.forEach(city => city.draw());

    // Update and draw enemy missiles
    gameState.enemyMissiles.forEach(missile => {
        missile.update();
        missile.draw();
    });

    // Update and draw player missiles
    gameState.playerMissiles.forEach(missile => {
        missile.update();
        missile.draw();
    });

    // Update and draw explosions
    gameState.explosions.forEach(explosion => {
        explosion.update();
        explosion.draw();
    });

    // Update and draw particles
    gameState.particles = gameState.particles.filter(p => p.life > 0);
    gameState.particles.forEach(particle => {
        particle.update();
        particle.draw();
    });

    // Clean up inactive objects
    gameState.enemyMissiles = gameState.enemyMissiles.filter(m => m.active);
    gameState.playerMissiles = gameState.playerMissiles.filter(m => m.active);
    gameState.explosions = gameState.explosions.filter(e => e.active);

    // Check wave completion
    checkWaveComplete();

    // Update UI
    updateUI();

    requestAnimationFrame(gameLoop);
}

// Event listeners
canvas.addEventListener('click', (e) => {
    if (!gameState.running || gameState.ammo <= 0) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    gameState.playerMissiles.push(new PlayerMissile(x, y));
    gameState.ammo--;

    if (gameState.ammo === 0) {
        // Check if game should end
        setTimeout(() => {
            const activeEnemies = gameState.enemyMissiles.filter(m => m.active).length;
            if (activeEnemies > 0 && gameState.ammo === 0) {
                endGame();
            }
        }, 3000);
    }
});

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Get canvas and context
    canvas = document.getElementById('gameCanvas');
    if (!canvas) {
        console.error('Canvas element not found! Game cannot initialize.');
        return;
    }

    ctx = canvas.getContext('2d');
    if (!ctx) {
        console.error('Could not get 2D context from canvas!');
        return;
    }

    // Setup event listeners
    const startBtn = document.getElementById('startBtn');
    const restartBtn = document.getElementById('restartBtn');

    if (startBtn) {
        startBtn.addEventListener('click', startGame);
    } else {
        console.error('Start button not found!');
    }

    if (restartBtn) {
        restartBtn.addEventListener('click', startGame);
    } else {
        console.error('Restart button not found!');
    }

    console.log('Missile Command loaded and ready!');
});
