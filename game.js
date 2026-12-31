const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let gameRunning = false;
let gameStarted = false;

let speed = 0;
let nitro = 100;
let seconds = 0;
let roadOffset = 0;

const keys = {};

const player = {
    x: 0,
    y: 0,
    width: 42,
    height: 75
};

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    player.x = canvas.width / 2;
    player.y = canvas.height * 0.78;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

window.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;

    if (e.code === "Space") {
        keys.space = true;
        e.preventDefault();
    }
});

window.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;

    if (e.code === "Space") {
        keys.space = false;
    }
});

function startGame() {
    document.getElementById("menu").style.display = "none";

    speed = 0;
    nitro = 100;
    seconds = 0;
    roadOffset = 0;

    gameRunning = true;
    gameStarted = false;

    player.x = canvas.width / 2;

    let count = 3;

    const countdown = document.getElementById("countdown");

    countdown.style.display = "block";
    countdown.innerText = count;

    const interval = setInterval(() => {
        count--;

        if (count > 0) {
            countdown.innerText = count;
        } else if (count === 0) {
            countdown.innerText = "GO!";
        } else {
            clearInterval(interval);

            countdown.style.display = "none";
            gameStarted = true;
        }
    }, 1000);
}

function drawRoad() {
    const w = canvas.width;
    const h = canvas.height;

    const roadWidth = w * 0.65;
    const roadLeft = (w - roadWidth) / 2;

    ctx.fillStyle = "#16852b";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#555";
    ctx.fillRect(roadLeft, 0, roadWidth, h);

    ctx.fillStyle = "white";

    ctx.fillRect(roadLeft, 0, 5, h);
    ctx.fillRect(roadLeft + roadWidth - 5, 0, 5, h);

    ctx.fillStyle = "#ffcc00";

    for (let i = -1; i < 15; i++) {
        let y = (i * 100 + roadOffset) % (h + 100);

        ctx.fillRect(
            w / 2 - 4,
            y,
            8,
            50
        );
    }
}

function drawPlayer() {
    const x = player.x;
    const y = player.y;

    // Car shadow
    ctx.fillStyle = "rgba(0,0,0,0.4)";

    ctx.fillRect(
        x - 19,
        y + 5,
        42,
        75
    );

    // Car body
    ctx.fillStyle = "#ed1515";

    ctx.beginPath();

    ctx.roundRect(
        x - 21,
        y,
        42,
        75,
        8
    );

    ctx.fill();

    // Windshield
    ctx.fillStyle = "#87ceeb";

    ctx.fillRect(
        x - 15,
        y + 12,
        30,
        18
    );

    // Rear window
    ctx.fillStyle = "#222";

    ctx.fillRect(
        x - 15,
        y + 40,
        30,
        12
    );

    // Headlights
    ctx.fillStyle = "#ffff00";

    ctx.fillRect(x - 17, y + 3, 9, 5);
    ctx.fillRect(x + 8, y + 3, 9, 5);

    // Rear lights
    ctx.fillStyle = "#ff0000";

    ctx.fillRect(x - 17, y + 65, 9, 6);
    ctx.fillRect(x + 8, y + 65, 9, 6);

    // Wheels
    ctx.fillStyle = "#111";

    ctx.fillRect(x - 25, y + 15, 5, 17);
    ctx.fillRect(x + 20, y + 15, 5, 17);

    ctx.fillRect(x - 25, y + 48, 5, 17);
    ctx.fillRect(x + 20, y + 48, 5, 17);
}

function updateGame() {
    if (!gameStarted || !gameRunning) return;

    if (keys["w"] || keys["arrowup"]) {
        speed += 1.2;
    } else {
        speed -= 0.5;
    }

    if (keys["a"] || keys["arrowleft"]) {
        player.x -= 5;
    }

    if (keys["d"] || keys["arrowright"]) {
        player.x += 5;
    }

    if (keys.space && nitro > 0) {
        speed += 1.5;
        nitro -= 0.7;
    } else {
        nitro = Math.min(100, nitro + 0.25);
    }

    speed = Math.max(0, Math.min(speed, 250));

    const roadWidth = canvas.width * 0.65;
    const roadLeft = (canvas.width - roadWidth) / 2;

    player.x = Math.max(
        roadLeft + 35,
        Math.min(
            player.x,
            roadLeft + roadWidth - 35
        )
    );

    roadOffset += speed / 15;

    if (roadOffset > 100) {
        roadOffset = 0;
    }

    seconds += 1 / 60;

    const speedDisplay = document.getElementById("speed");
    const nitroDisplay = document.getElementById("nitroFill");
    const timerDisplay = document.getElementById("timer");

    if (speedDisplay) {
        speedDisplay.innerText = Math.round(speed) + " KM/H";
    }

    if (nitroDisplay) {
        nitroDisplay.style.width = nitro + "%";
    }

    if (timerDisplay) {
        timerDisplay.innerText = seconds.toFixed(1);
    }
}

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawRoad();

    updateGame();

    // Always draw the player's car
    drawPlayer();

    requestAnimationFrame(gameLoop);
}

function restartGame() {
    gameRunning = false;
    gameStarted = false;

    speed = 0;
    nitro = 100;
    seconds = 0;

    document.getElementById("finishScreen").style.display = "none";
    document.getElementById("menu").style.display = "flex";
    document.getElementById("countdown").style.display = "none";
}

document.getElementById("startbutton").addEventListener(
    "click",
    startGame
);

gameLoop();