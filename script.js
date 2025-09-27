// Get the canvas and its context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game variables
const paddleWidth = 15;
const paddleHeight = 100;
const ballSize = 15;
const paddleSpeed = 5;
const ballSpeed = 4;

// Left paddle (player 1)
let leftPaddle = {
    x: 20,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight
};

// Right paddle (player 2)
let rightPaddle = {
    x: canvas.width - 20 - paddleWidth,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight
};

// Ball
let ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: ballSize,
    dx: ballSpeed,
    dy: ballSpeed
};

// Score
let leftScore = 0;
let rightScore = 0;

// Game state
let gameOver = false;
let winner = null; // 'left' or 'right'
const WINNING_SCORE = 2; // Points needed to win

// Bitcoin logo image for victory screen (Option B)
let bitcoinLogo = null;

// Keyboard state tracking
const keys = {
    w: false,
    s: false,
    ArrowUp: false,
    ArrowDown: false
};

// Load Bitcoin logo image for victory screen (Option B)
function loadBitcoinLogo() {
    bitcoinLogo = new Image();
    bitcoinLogo.onload = function() {
        console.log('Bitcoin logo loaded successfully');
    };
    bitcoinLogo.onerror = function() {
        console.log('Failed to load Bitcoin logo, will use text instead');
        bitcoinLogo = null;
    };
    bitcoinLogo.src = 'https://cryptologos.cc/logos/bitcoin-btc-logo.png';
}

// Event listeners for keyboard input
document.addEventListener('keydown', (e) => {
    if (e.key in keys) {
        keys[e.key] = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key in keys) {
        keys[e.key] = false;
    }
});

// Function to draw a rectangle (for paddles)
function drawRect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

// Function to draw a circle (for the ball)
function drawCircle(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
}

// Function to draw text (for score)
function drawText(text, x, y, color, fontSize) {
    ctx.fillStyle = color;
    ctx.font = `${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y);
}

// Function to update paddle positions based on keyboard input
function updatePaddles() {
    // Only update paddles if game is not over
    if (gameOver) return;

    // Left paddle controls (W and S)
    if (keys.w && leftPaddle.y > 0) {
        leftPaddle.y -= paddleSpeed;
    }
    if (keys.s && leftPaddle.y < canvas.height - paddleHeight) {
        leftPaddle.y += paddleSpeed;
    }

    // Right paddle controls (Arrow keys)
    if (keys.ArrowUp && rightPaddle.y > 0) {
        rightPaddle.y -= paddleSpeed;
    }
    if (keys.ArrowDown && rightPaddle.y < canvas.height - paddleHeight) {
        rightPaddle.y += paddleSpeed;
    }
}

// Function to update ball position and handle collisions
function updateBall() {
    // Only update ball if game is not over
    if (gameOver) return;

    // Move the ball
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Bounce off top and bottom walls
    if (ball.y <= ball.size || ball.y >= canvas.height - ball.size) {
        ball.dy = -ball.dy;
    }

    // Check collision with left paddle
    if (ball.x - ball.size <= leftPaddle.x + leftPaddle.width &&
        ball.x + ball.size >= leftPaddle.x &&
        ball.y >= leftPaddle.y &&
        ball.y <= leftPaddle.y + leftPaddle.height) {
        ball.dx = Math.abs(ball.dx); // Make sure ball goes right
        // Add some angle based on where the ball hits the paddle
        let hitPos = (ball.y - leftPaddle.y) / leftPaddle.height;
        ball.dy = (hitPos - 0.5) * 8;
    }

    // Check collision with right paddle
    if (ball.x + ball.size >= rightPaddle.x &&
        ball.x - ball.size <= rightPaddle.x + rightPaddle.width &&
        ball.y >= rightPaddle.y &&
        ball.y <= rightPaddle.y + rightPaddle.height) {
        ball.dx = -Math.abs(ball.dx); // Make sure ball goes left
        // Add some angle based on where the ball hits the paddle
        let hitPos = (ball.y - rightPaddle.y) / rightPaddle.height;
        ball.dy = (hitPos - 0.5) * 8;
    }

    // Check if ball went past left paddle (right player scores)
    if (ball.x < 0) {
        rightScore++;
        resetBall();
        checkWinCondition(); // Check if game is over after scoring
    }

    // Check if ball went past right paddle (left player scores)
    if (ball.x > canvas.width) {
        leftScore++;
        resetBall();
        checkWinCondition(); // Check if game is over after scoring
    }
}

// Function to reset ball to center
function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * ballSpeed;
    ball.dy = (Math.random() - 0.5) * ballSpeed * 2;
}

// Function to check if either player has reached the winning score
function checkWinCondition() {
    if (leftScore >= WINNING_SCORE) {
        gameOver = true;
        winner = 'left';
        console.log('Left player wins!');
    } else if (rightScore >= WINNING_SCORE) {
        gameOver = true;
        winner = 'right';
        console.log('Right player wins!');
    }
}

// Function to draw victory screen (Option A: Text)
function drawVictoryText() {
    // Clear the canvas with black background
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw "BTC$$$" in large bold letters
    ctx.fillStyle = '#FFD700'; // Gold color
    ctx.font = 'bold 72px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('BTC$$$', canvas.width / 2, canvas.height / 2);
    
    // Add a subtitle showing who won
    ctx.fillStyle = 'white';
    ctx.font = '24px Arial';
    const winnerText = winner === 'left' ? 'Left Player Wins!' : 'Right Player Wins!';
    ctx.fillText(winnerText, canvas.width / 2, canvas.height / 2 + 60);
}

// Function to draw victory screen (Option B: Bitcoin logo)
function drawVictoryLogo() {
    // Clear the canvas with black background
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    if (bitcoinLogo && bitcoinLogo.complete) {
        // Calculate logo size and position (centered)
        const logoSize = 200;
        const logoX = (canvas.width - logoSize) / 2;
        const logoY = (canvas.height - logoSize) / 2 - 30;
        
        // Draw the Bitcoin logo
        ctx.drawImage(bitcoinLogo, logoX, logoY, logoSize, logoSize);
        
        // Add winner text below the logo
        ctx.fillStyle = 'white';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        const winnerText = winner === 'left' ? 'Left Player Wins!' : 'Right Player Wins!';
        ctx.fillText(winnerText, canvas.width / 2, logoY + logoSize + 40);
    } else {
        // Fallback to text if logo didn't load
        drawVictoryText();
    }
}

// Function to draw everything on the canvas
function draw() {
    // If game is over, show victory screen
    if (gameOver) {
        // Choose victory screen option:
        // Option A: Text-based victory screen
        drawVictoryText();
        
        // Option B: Logo-based victory screen (uncomment the line below and comment out the line above)
        // drawVictoryLogo();
        
        return; // Exit early, don't draw the game
    }

    // Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw paddles
    drawRect(leftPaddle.x, leftPaddle.y, leftPaddle.width, leftPaddle.height, 'white');
    drawRect(rightPaddle.x, rightPaddle.y, rightPaddle.width, rightPaddle.height, 'white');

    // Draw ball
    drawCircle(ball.x, ball.y, ball.size, 'white');

    // Draw center line
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw scores
    drawText(leftScore.toString(), canvas.width / 4, 50, 'white', 48);
    drawText(rightScore.toString(), 3 * canvas.width / 4, 50, 'white', 48);
}

// Main game loop
function gameLoop() {
    // Update game state (only if game is not over)
    if (!gameOver) {
        updatePaddles();
        updateBall();
    }

    // Draw everything (including victory screen if game is over)
    draw();

    // Continue the game loop
    requestAnimationFrame(gameLoop);
}

// Initialize the game
function initGame() {
    // Load the Bitcoin logo for Option B victory screen
    loadBitcoinLogo();
    
    // Start the game loop
    gameLoop();
}

// Start the game
initGame();
