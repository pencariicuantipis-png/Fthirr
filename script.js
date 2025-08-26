document.addEventListener('DOMContentLoaded', function() {
    // Elemen DOM
    const startScreen = document.getElementById('start-screen');
    const gameScreen = document.getElementById('game-screen');
    const gameOverScreen = document.getElementById('game-over');
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const leftBtn = document.getElementById('left-btn');
    const rightBtn = document.getElementById('right-btn');
    const gameArea = document.getElementById('game-area');
    const player = document.getElementById('player');
    const scoreElement = document.getElementById('score');
    const livesElement = document.getElementById('lives');
    const timeElement = document.getElementById('time');
    const finalScoreElement = document.getElementById('final-score');

    // Variabel game
    let gameRunning = false;
    let score = 0;
    let lives = 3;
    let timeLeft = 60;
    let playerX = gameArea.offsetWidth / 2 - player.offsetWidth / 2;
    let gameInterval;
    let countdownInterval;
    let obstacles = [];
    let collectibles = [];
    let keysPressed = {};

    // Ukuran area game
    const gameWidth = gameArea.offsetWidth;
    const gameHeight = gameArea.offsetHeight;

    // Inisialisasi game
    function initGame() {
        score = 0;
        lives = 3;
        timeLeft = 60;
        playerX = gameArea.offsetWidth / 2 - player.offsetWidth / 2;
        obstacles = [];
        collectibles = [];

        // Reset UI
        scoreElement.textContent = score;
        livesElement.textContent = lives;
        timeElement.textContent = timeLeft;
        player.style.left = playerX + 'px';

        // Hapus semua obstacles dan collectibles sebelumnya
        document.querySelectorAll('.obstacle, .collectible').forEach(el => el.remove());

        // Mulai game loop
        gameRunning = true;

        // Generate obstacles dan collectibles secara berkala
        gameInterval = setInterval(() => {
            if (!gameRunning) return;

            generateObstacle();
            generateCollectible();
        }, 1500);

        // Countdown timer
        countdownInterval = setInterval(() => {
            if (!gameRunning) return;

            timeLeft--;
            timeElement.textContent = timeLeft;

            if (timeLeft <= 0) {
                endGame(true); // Menang
            }
        }, 1000);
    }

    // Generate obstacle
    function generateObstacle() {
        const obstacle = document.createElement('div');
        obstacle.className = 'obstacle';

        const x = Math.random() * (gameWidth - 60);
        obstacle.style.left = x + 'px';
        obstacle.style.top = '-60px';

        gameArea.appendChild(obstacle);

        obstacles.push({
            element: obstacle,
            x: x,
            y: -60,
            speed: 2 + Math.random() * 3
        });
    }

    // Generate collectible
    function generateCollectible() {
        const collectible = document.createElement('div');
        collectible.className = 'collectible';

        const x = Math.random() * (gameWidth - 40);
        collectible.style.left = x + 'px';
        collectible.style.top = '-40px';

        gameArea.appendChild(collectible);

        collectibles.push({
            element: collectible,
            x: x,
            y: -40,
            speed: 1 + Math.random() * 2
        });
    }

    // Update game state
    function update() {
        if (!gameRunning) return;

        // Update player position
        if (keysPressed['ArrowLeft'] || keysPressed['Left']) {
            moveLeft();
        }
        if (keysPressed['ArrowRight'] || keysPressed['Right']) {
            moveRight();
        }

        // Update obstacles
        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obstacle = obstacles[i];
            obstacle.y += obstacle.speed;
            obstacle.element.style.top = obstacle.y + 'px';

            // Hapus obstacle jika keluar layar
            if (obstacle.y > gameHeight) {
                gameArea.removeChild(obstacle.element);
                obstacles.splice(i, 1);
            }

            // Deteksi tabrakan
            if (detectCollision(player, obstacle.element)) {
                gameArea.removeChild(obstacle.element);
                obstacles.splice(i, 1);
                decreaseLives();
            }
        }

        // Update collectibles
        for (let i = collectibles.length - 1; i >= 0; i--) {
            const collectible = collectibles[i];
            collectible.y += collectible.speed;
            collectible.element.style.top = collectible.y + 'px';

            // Hapus collectible jika keluar layar
            if (collectible.y > gameHeight) {
                gameArea.removeChild(collectible.element);
                collectibles.splice(i, 1);
            }

            // Deteksi koleksi
            if (detectCollision(player, collectible.element)) {
                gameArea.removeChild(collectible.element);
                collectibles.splice(i, 1);
                increaseScore();
            }
        }

        // Lanjutkan update
        requestAnimationFrame(update);
    }

    // Deteksi tabrakan
    function detectCollision(a, b) {
        const aRect = a.getBoundingClientRect();
        const bRect = b.getBoundingClientRect();

        return !(
            aRect.bottom < bRect.top ||
            aRect.top > bRect.bottom ||
            aRect.right < bRect.left ||
            aRect.left > bRect.right
        );
    }

    // Gerakkan player ke kiri
    function moveLeft() {
        playerX -= 8;
        if (playerX < 0) playerX = 0;
        player.style.left = playerX + 'px';
    }

    // Gerakkan player ke kanan
    function moveRight() {
        playerX += 8;
        if (playerX > gameWidth - player.offsetWidth) playerX = gameWidth - player.offsetWidth;
        player.style.left = playerX + 'px';
    }

    // Tambah skor
    function increaseScore() {
        score += 10;
        scoreElement.textContent = score;

        // Efek visual ketika mendapatkan bintang
        player.style.transform = 'scale(1.2)';
        setTimeout(() => {
            player.style.transform = 'scale(1)';
        }, 300);
    }

    // Kurangi nyawa
    function decreaseLives() {
        lives--;
        livesElement.textContent = lives;

        // Efek visual ketika kena rintangan
        player.style.backgroundColor = '#e74c3c';
        setTimeout(() => {
            player.style.backgroundColor = '';
        }, 300);

        if (lives <= 0) {
            endGame(false); // Kalah
        }
    }

    // Akhiri game
    function endGame(isWin) {
        gameRunning = false;
        clearInterval(gameInterval);
        clearInterval(countdownInterval);

        finalScoreElement.textContent = score;

        if (isWin) {
            document.querySelector('.game-over-text').textContent = 'ANDA MENANG!';
            document.querySelector('.game-over-text').style.color = '#2ecc71';
        } else {
            document.querySelector('.game-over-text').textContent = 'GAME OVER';
            document.querySelector('.game-over-text').style.color = '#e74c3c';
        }

        gameScreen.style.display = 'none';
        gameOverScreen.style.display = 'flex';
    }

    // Event listeners untuk tombol
    startBtn.addEventListener('click', () => {
        startScreen.style.display = 'none';
        gameScreen.style.display = 'flex';
        initGame();
        update();
    });

    restartBtn.addEventListener('click', () => {
        gameOverScreen.style.display = 'none';
        gameScreen.style.display = 'flex';
        initGame();
        update();
    });

    // Kontrol keyboard
    document.addEventListener('keydown', (e) => {
        keysPressed[e.key] = true;
    });

    document.addEventListener('keyup', (e) => {
        keysPressed[e.key] = false;
    });

    // Kontrol touch untuk HP
    leftBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        keysPressed['Left'] = true;
    });

    leftBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        keysPressed['Left'] = false;
    });

    rightBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        keysPressed['Right'] = true;
    });

    rightBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        keysPressed['Right'] = false;
    });

    // Mencegah zoom pada tombol touch
    document.querySelectorAll('.control-btn').forEach(btn => {
        btn.addEventListener('touchstart', (e) => {
            e.preventDefault();
        });
    });
});