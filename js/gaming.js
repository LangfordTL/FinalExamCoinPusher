const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const startLine = 190;
const dropLine = 625;
const gravity = 0.35;
//coin images
const coinImages = [
    "img/pokerchips/Black Chip.png",
    "img/pokerchips/Blue Chip.png",
    "img/pokerchips/Green Chip.png",
    "img/pokerchips/Red Chip.png",
    "img/pokerchips/Casino coin.png"
];
//coin values
const coinValues = {
    "img/pokerchips/Black Chip.png": 1,
    "img/pokerchips/Blue Chip.png": 5,
    "img/pokerchips/Green Chip.png": 10,
    "img/pokerchips/Red Chip.png": 15,
    "img/pokerchips/Casino coin.png": 1000
};

let spawnCounter = 0;
let gameStart = false;
let score = 0;
let coins = [];
let value = [

]
// Pusher settings
let pusher = {
    x: 0,
    y: 0,
    width: 800,
    height: 130,
    speed: 1.5,
    direction: 1,
    isMovingForward: true
};
// Dropper settings 
let dropper = {
    x: 0,
    y: 625,
    width: 800,
    height: 75,
}

function drawGame() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw pusher
    ctx.fillStyle = 'black';
    ctx.fillRect(
        pusher.x,
        pusher.y,
        pusher.width,
        pusher.height
    );

    //draws the dropper
    ctx.fillStyle = 'black';
    ctx.fillRect(
        dropper.x,
        dropper.y,
        dropper.width,
        dropper.height
    );

    // Draw red starting line
    ctx.strokeStyle = 'gray';
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(-20, startLine);
    ctx.lineTo(900, startLine);
    ctx.stroke();

    // Draw gray drop line
    ctx.strokeStyle = 'gray';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-20, dropLine);
    ctx.lineTo(900, dropLine);
    ctx.stroke();
}

function pusherAnimation() {

    pusher.y += pusher.speed * pusher.direction;

    // Stop at the red line
    if (pusher.y + pusher.height >= startLine) {
        pusher.y = startLine - pusher.height;
        pusher.direction = -1;
    }

    // Return to starting position
    if (pusher.y <= 10) {
        pusher.y = 10;
        pusher.direction = 1;
    }
}

function addCoin() {
    const ci = new Image();

    let src;
    //Rare chance for a golden coin to spawn and give $1000
    if (Math.floor(Math.random() * 10000) === 0) {
        src = "img/pokerchips/Casino coin.png";
    } else {
        const randomCoin = Math.floor(Math.random() * (coinImages.length - 1));
        src = coinImages[randomCoin];
    }
    ci.src = src;

    const coin = {
        x: Math.random() * (canvas.width - 50),
        y: startLine,
        width: 50,
        height: 50,
        image: ci,
        speedX: 0,
        speedY: 0,
        value: coinValues[src],
        pushed: false,
        fromButton: false,
        pushRemain: 0
    };
    coins.push(coin);
}
function updateCoins() {
    for (let i = coins.length - 1; i >= 0; i--) {
        const coin = coins[i];
        const previousY = coin.y;

        if (coin.pushed) {
            const step = pusher.speed;
            coin.speedY = 0.5;

            if (coin.pushRemain > 0) {
                coin.pushRemain -= step;
                if (coin.pushRemain <= 0 && coin.y + coin.height < dropLine) {
                    coin.pushed = false;
                }
            }
        } else {
            coin.speedY += gravity;
        }

        coin.x += coin.speedX;
        coin.y += coin.speedY;
        if (coin.fromButton && coin.y > startLine) {
            coin.y = startLine;
            coin.speedY = 0;
        }


        if (coin.x <= 0) {
            coin.x = 0;
            coin.speedX = 0;
        }
        if (coin.x + coin.width >= canvas.width) {
            coin.x = canvas.width - coin.width;
            coin.speedX = 0;
        }
        if (coin.y >= dropLine) {
            score += coin.value;
            document.getElementById('scoreValue').textContent = score;
            coins.splice(i, 1);
            continue;
        }
        if (!coin.pushed && coin.y + coin.height >= dropLine) {
            coin.y = dropLine - coin.height;
            coin.speedY = 0;
            coin.fromButton = false;
        }

        if (!coin.pushed) {
            for (let j = 0; j < coins.length; j++) {
                if (i !== j) {
                    const coinA = coins[j];
                    const hOverlap =
                        coin.x < coinA.x + coinA.width &&
                        coin.x + coin.width > coinA.x;

                    const landedOnCoin =
                        previousY + coin.height <= coinA.y + 5 &&
                        coin.y + coin.height >= coinA.y;

                    if (hOverlap && landedOnCoin && coin.speedY > 0) {
                        if (coinA.y - coin.height >= startLine) {
                            coin.y = coinA.y - coin.height;
                        }
                        coin.speedY = 0;
                    }
                }
            }
        }
    }
}

//gives the coin their image
function drawCoins() {
    for (const coin of coins) {
        if (coin.image.complete && coin.image.naturalWidth > 0) {
            ctx.drawImage(coin.image, coin.x, coin.y, coin.width, coin.height);
        }
    }
}
//limits how many coins are spawned 
/*function spawnCoin() {
    spawnCounter++;
    if (spawnCounter >= 5 && coins.length < 90) {
        addCoin();
        spawnCounter = 0;
    }
}*/

function pushCoins(newCoin) {
    const pushDist = Math.max(15, startLine - (pusher.y + pusher.height));
    for (const coin of coins) {
        if (coin === newCoin) {
            continue;
        }
        const hOverlap2 =
            newCoin.x < coin.x + coin.width &&
            newCoin.x + newCoin.width > coin.x;

        const coinUnder =
            coin.y >= newCoin.y;

        if (hOverlap2 && coinUnder) {
            coin.speedY = 1;
            coin.pushed = true;
            coin.pushRemain = pushDist;
        }
    }
}

//adds a coin each time the user clicks on it and need to code it where it takes money from the user to add a coin
document.getElementById("coinButton").addEventListener('click', function () {
    gameStart = true;
    addCoin();
    const newCoin = coins[coins.length - 1];

    newCoin.y = startLine
    newCoin.fromButton = true;
});

function collisonDetection() {
    if (!gameStart) return;
    for (const coin of coins) {
        if (
            (pusher.direction === 1 || pusher.y + pusher.height >= startLine) &&
            coin.x < pusher.x + pusher.width &&
            coin.x + coin.width > pusher.x &&
            coin.y <= pusher.y + pusher.height &&
            coin.y + coin.height > pusher.y
        ) {
            if (coin.fromButton) {
                pushCoins(coin);
                coin.fromButton = false;
            }
            const targetY = pusher.y + pusher.height;
            const blocked = coins.some(other =>
                other !== coin &&
                coin.x < other.x + other.width &&
                coin.x + coin.width > other.x &&
                targetY + coin.height > other.y &&
                coin.y < other.y
            );

            if (blocked) {
                pushCoins(coin);
                coin.pushRemain = Math.max(15, startLine - targetY);
            } else {
                coin.y = targetY;
                coin.speedY = pusher.speed;
            }
        }
    }
}

function gameLoop() {
    pusherAnimation();
    collisonDetection();
    updateCoins();
    drawGame();
    drawCoins();
    requestAnimationFrame(gameLoop);
}
//Adds 250 coins to the game 
for (let i = 0; i < 250; i++) {
    addCoin();
    const c = coins[coins.length - 1];
    c.y = startLine + 50 + Math.random() * (dropLine - startLine - 100);
}
gameLoop();


