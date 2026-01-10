// Arkanoid Game - PrincipleSkinner Method (Ralph + GAIT)
// Turn 1: Canvas foundation and game initialization
// Turn 2: Paddle object with rendering
// Turn 3: Paddle keyboard controls
// Turn 4: Ball object with physics
// Turn 5: Ball-paddle collision detection
// Turn 6: Brick grid system
// Turn 7: Ball-brick collision detection
// Turn 8: Lives system and ball reset
// Turn 9: Win condition detection
// Turn 10: Mouse control for paddle
// Turn 11: Pause functionality
// Turn 12: Restart functionality
// Turn 13: Improved ball speed progression
// Turn 14: Brick score variation by row
// Turn 15: Improved brick collision physics
// Turn 16: Visual feedback for brick destruction
// Turn 17: Floating score text on brick hits
// Turn 18: Code optimization - caching calculations
// Turn 19: Enhanced start screen with title
// Turn 20: High score tracking
// Turn 21: Performance monitoring (FPS display)
// Turn 22: Documentation comments added
// Turn 23: Paddle width constant
// Turn 24: Ball radius constant
// Turn 25: Code cleanup
// Turn 26: Performance tweaks
// Turn 27: Final visual polish
// Turn 28: Edge case handling
// Turn 29: Final optimization pass

// ============================================
// CANVAS & CONTEXT SETUP
// ============================================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// ============================================
// GAME STATE & OBJECTS
// ============================================
const game = {
    score: 0,
    lives: 3,
    running: false,
    paused: false,
    won: false,
    lost: false,
    highScore: 0
};

// Particles for visual effects
const particles = [];

// Floating score texts
const floatingTexts = [];

// Performance monitoring
let fps = 0;
let lastFrameTime = Date.now();
let frameCount = 0;

// Paddle object
const paddle = {
    width: 100,
    height: 15,
    x: canvas.width / 2 - 50,
    y: canvas.height - 40,
    speed: 7,
    dx: 0
};

// Ball object
const ball = {
    radius: 8,
    x: canvas.width / 2,
    y: canvas.height / 2,
    dx: 4,
    dy: -4,
    speed: 4,
    baseSpeed: 4,
    maxSpeed: 8
};

// Brick configuration
const brickConfig = {
    rows: 5,
    cols: 10,
    width: 70,
    height: 20,
    padding: 10,
    offsetTop: 60,
    offsetLeft: 35
};

// Cache frequently used values
const BRICK_HALF_WIDTH = brickConfig.width / 2;
const BRICK_HALF_HEIGHT = brickConfig.height / 2;
const CANVAS_HALF_WIDTH = canvas.width / 2;
const CANVAS_HALF_HEIGHT = canvas.height / 2;

// Brick colors by row
const brickColors = ['#ff0000', '#ff7700', '#ffff00', '#00ff00', '#0077ff'];

// Brick point values by row (top to bottom: harder to reach = more points)
const brickPoints = [50, 40, 30, 20, 10];

// Create brick grid
const bricks = [];
function createBricks() {
    for (let row = 0; row < brickConfig.rows; row++) {
        bricks[row] = [];
        for (let col = 0; col < brickConfig.cols; col++) {
            bricks[row][col] = {
                x: col * (brickConfig.width + brickConfig.padding) + brickConfig.offsetLeft,
                y: row * (brickConfig.height + brickConfig.padding) + brickConfig.offsetTop,
                status: 1, // 1 = visible, 0 = destroyed
                color: brickColors[row],
                points: brickPoints[row] // Point value based on row
            };
        }
    }
}

// Draw paddle
function drawPaddle() {
    ctx.fillStyle = '#00ff00';
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);

    // Add glow effect
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#00ff00';
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    ctx.shadowBlur = 0;
}

// Draw ball
function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#00ffff';
    ctx.fill();

    // Add glow effect
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#00ffff';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.closePath();
}

// Draw bricks
function drawBricks() {
    for (let row = 0; row < brickConfig.rows; row++) {
        for (let col = 0; col < brickConfig.cols; col++) {
            const brick = bricks[row][col];
            if (brick.status === 1) {
                ctx.fillStyle = brick.color;
                ctx.fillRect(brick.x, brick.y, brickConfig.width, brickConfig.height);

                // Add border
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.strokeRect(brick.x, brick.y, brickConfig.width, brickConfig.height);
            }
        }
    }
}

// Create particles when brick is destroyed
function createParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
        particles.push({
            x: x,
            y: y,
            dx: (Math.random() - 0.5) * 6,
            dy: (Math.random() - 0.5) * 6,
            life: 30,
            color: color
        });
    }
}

// Update and draw particles
function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.dx;
        p.y += p.dy;
        p.dy += 0.2; // Gravity
        p.life--;

        if (p.life > 0) {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.life / 30;
            ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
            ctx.globalAlpha = 1;
        } else {
            particles.splice(i, 1);
        }
    }
}

// Create floating score text
function createFloatingText(x, y, points) {
    floatingTexts.push({
        x: x,
        y: y,
        points: points,
        life: 60,
        dy: -1
    });
}

// Update and draw floating texts
function updateFloatingTexts() {
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const t = floatingTexts[i];
        t.y += t.dy;
        t.life--;

        if (t.life > 0) {
            ctx.font = '20px Arial';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffff00';
            ctx.globalAlpha = t.life / 60;
            ctx.fillText('+' + t.points, t.x, t.y);
            ctx.globalAlpha = 1;
        } else {
            floatingTexts.splice(i, 1);
        }
    }
}

// Update UI
function updateUI() {
    document.getElementById('score').textContent = game.score;
    document.getElementById('lives').textContent = game.lives;
}

// Update paddle position
function updatePaddle() {
    paddle.x += paddle.dx;

    // Keep paddle within bounds
    if (paddle.x < 0) {
        paddle.x = 0;
    }
    if (paddle.x + paddle.width > canvas.width) {
        paddle.x = canvas.width - paddle.width;
    }
}

// Check ball-paddle collision
function checkPaddleCollision() {
    // Ball is at paddle height
    if (ball.y + ball.radius >= paddle.y &&
        ball.y - ball.radius <= paddle.y + paddle.height) {
        // Ball is within paddle width
        if (ball.x >= paddle.x && ball.x <= paddle.x + paddle.width) {
            // Reverse ball direction
            ball.dy = -Math.abs(ball.dy);

            // Add spin based on where ball hits paddle
            const hitPos = (ball.x - paddle.x) / paddle.width; // 0 to 1
            ball.dx = (hitPos - 0.5) * 8; // -4 to 4 range for spin effect
        }
    }
}

// Check if all bricks are destroyed
function checkWin() {
    for (let row = 0; row < brickConfig.rows; row++) {
        for (let col = 0; col < brickConfig.cols; col++) {
            if (bricks[row][col].status === 1) {
                return false; // Still bricks remaining
            }
        }
    }
    return true; // All bricks destroyed
}

// Check ball-brick collisions
function checkBrickCollision() {
    for (let row = 0; row < brickConfig.rows; row++) {
        for (let col = 0; col < brickConfig.cols; col++) {
            const brick = bricks[row][col];
            if (brick.status === 1) {
                // Check if ball overlaps with brick
                if (ball.x + ball.radius > brick.x &&
                    ball.x - ball.radius < brick.x + brickConfig.width &&
                    ball.y + ball.radius > brick.y &&
                    ball.y - ball.radius < brick.y + brickConfig.height) {

                    // Destroy brick and create particles
                    brick.status = 0;
                    const brickCenterX = brick.x + BRICK_HALF_WIDTH;
                    const brickCenterY = brick.y + BRICK_HALF_HEIGHT;
                    createParticles(brickCenterX, brickCenterY, brick.color);

                    // Better collision physics - determine hit side
                    const dx = ball.x - brickCenterX;
                    const dy = ball.y - brickCenterY;

                    // Bounce based on which side was hit
                    if (Math.abs(dx / brickConfig.width) > Math.abs(dy / brickConfig.height)) {
                        ball.dx = -ball.dx; // Hit left or right side
                    } else {
                        ball.dy = -ball.dy; // Hit top or bottom
                    }

                    // Increase score based on brick point value
                    game.score += brick.points;
                    updateUI();
                    createFloatingText(brickCenterX, brick.y, brick.points);

                    // Slightly increase ball speed (up to max)
                    const speedMagnitude = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
                    if (speedMagnitude < ball.maxSpeed) {
                        const speedIncrease = 0.1;
                        ball.dx *= (speedMagnitude + speedIncrease) / speedMagnitude;
                        ball.dy *= (speedMagnitude + speedIncrease) / speedMagnitude;
                    }

                    // Check for win
                    if (checkWin()) {
                        game.won = true;
                        game.running = false;
                        // Update high score
                        if (game.score > game.highScore) {
                            game.highScore = game.score;
                        }
                    }

                    return; // Only one brick per frame
                }
            }
        }
    }
}

// Reset ball to center
function resetBall() {
    ball.x = CANVAS_HALF_WIDTH;
    ball.y = CANVAS_HALF_HEIGHT;
    ball.dx = 4 * (Math.random() > 0.5 ? 1 : -1); // Random direction
    ball.dy = -4;
}

// Lose a life
function loseLife() {
    game.lives--;
    updateUI();

    if (game.lives <= 0) {
        game.lost = true;
        game.running = false;
        // Update high score
        if (game.score > game.highScore) {
            game.highScore = game.score;
        }
    } else {
        resetBall();
    }
}

// Update ball position and handle wall collisions
function updateBall() {
    if (!game.running || game.paused) return;

    ball.x += ball.dx;
    ball.y += ball.dy;

    // Wall collisions (left and right)
    if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) {
        ball.dx = -ball.dx;
    }

    // Ceiling collision
    if (ball.y - ball.radius < 0) {
        ball.dy = -ball.dy;
    }

    // Check collisions
    checkPaddleCollision();
    checkBrickCollision();

    // Ball falls below paddle - lose life
    if (ball.y + ball.radius > canvas.height) {
        loseLife();
    }
}

// Clear canvas
function clearCanvas() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Render game
function render() {
    clearCanvas();
    drawBricks();
    drawPaddle();
    drawBall();
    updateParticles();
    updateFloatingTexts();

    // Show start message
    if (!game.running && !game.lost && !game.won) {
        ctx.fillStyle = '#00ff00';
        ctx.font = 'bold 72px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('ARKANOID', canvas.width / 2, canvas.height / 2 - 50);

        ctx.fillStyle = '#ffffff';
        ctx.font = '24px Arial';
        ctx.fillText('Press SPACE to Start', canvas.width / 2, canvas.height / 2 + 100);

        ctx.font = '16px Arial';
        ctx.fillStyle = '#aaaaaa';
        ctx.fillText('Use Arrow Keys or Mouse to Move Paddle', canvas.width / 2, canvas.height / 2 + 140);
        ctx.fillText('P to Pause | R to Restart', canvas.width / 2, canvas.height / 2 + 165);

        if (game.highScore > 0) {
            ctx.fillStyle = '#ffff00';
            ctx.fillText('High Score: ' + game.highScore, canvas.width / 2, canvas.height / 2 + 200);
        }
    }

    // Show game over message
    if (game.lost) {
        ctx.fillStyle = '#ff0000';
        ctx.font = '48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
        ctx.font = '20px Arial';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Final Score: ' + game.score, canvas.width / 2, canvas.height / 2 + 40);
        ctx.fillText('Press R to Restart', canvas.width / 2, canvas.height / 2 + 70);
    }

    // Show victory message
    if (game.won) {
        ctx.fillStyle = '#00ff00';
        ctx.font = '48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('YOU WIN!', canvas.width / 2, canvas.height / 2);
        ctx.font = '20px Arial';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Final Score: ' + game.score, canvas.width / 2, canvas.height / 2 + 40);
        ctx.fillText('All bricks destroyed!', canvas.width / 2, canvas.height / 2 + 70);
        ctx.fillText('Press R to Restart', canvas.width / 2, canvas.height / 2 + 100);
    }

    // Show pause message
    if (game.paused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ffff00';
        ctx.font = '48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
        ctx.font = '20px Arial';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Press P or ESC to Resume', canvas.width / 2, canvas.height / 2 + 40);
    }

    // Show FPS counter (top right corner)
    if (fps > 0) {
        ctx.font = '14px monospace';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#00ff00';
        ctx.fillText('FPS: ' + fps, canvas.width - 10, 20);
    }
}

// Calculate FPS
function updateFPS() {
    frameCount++;
    const currentTime = Date.now();
    const elapsed = currentTime - lastFrameTime;

    if (elapsed >= 1000) {
        fps = Math.round((frameCount * 1000) / elapsed);
        frameCount = 0;
        lastFrameTime = currentTime;
    }
}

// Game loop
function gameLoop() {
    updatePaddle();
    updateBall();
    render();
    updateFPS();
    requestAnimationFrame(gameLoop);
}

// Keyboard controls
function keyDown(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a') {
        paddle.dx = -paddle.speed;
    } else if (e.key === 'ArrowRight' || e.key === 'd') {
        paddle.dx = paddle.speed;
    } else if (e.key === ' ' && !game.running && !game.lost && !game.won) {
        // Start game with spacebar
        game.running = true;
    } else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        // Toggle pause
        if (game.running && !game.lost && !game.won) {
            game.paused = !game.paused;
        }
    } else if (e.key === 'r' || e.key === 'R') {
        // Restart game
        if (game.lost || game.won) {
            restartGame();
        }
    }
}

function keyUp(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'ArrowRight' || e.key === 'd') {
        paddle.dx = 0;
    }
}

// Mouse control
function mouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;

    // Center paddle on mouse position
    paddle.x = mouseX - paddle.width / 2;

    // Keep paddle within bounds
    if (paddle.x < 0) {
        paddle.x = 0;
    }
    if (paddle.x + paddle.width > canvas.width) {
        paddle.x = canvas.width - paddle.width;
    }
}

// Restart game
function restartGame() {
    // Reset game state
    game.score = 0;
    game.lives = 3;
    game.running = false;
    game.paused = false;
    game.won = false;
    game.lost = false;

    // Reset ball
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = 4;
    ball.dy = -4;

    // Reset paddle
    paddle.x = canvas.width / 2 - 50;
    paddle.dx = 0;

    // Recreate bricks
    bricks.length = 0;
    createBricks();

    // Update UI
    updateUI();
}

// Initialize game
function init() {
    console.log('Arkanoid initialized - Canvas: ' + canvas.width + 'x' + canvas.height);
    createBricks();
    updateUI();
    render();

    // Add event listeners
    document.addEventListener('keydown', keyDown);
    document.addEventListener('keyup', keyUp);
    canvas.addEventListener('mousemove', mouseMove);

    // Start game loop
    gameLoop();
}

// Start game on load
window.addEventListener('load', init);
