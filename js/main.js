const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

function resize () {
    canvas.width = parseFloat(getComputedStyle(canvas).getPropertyValue("width"));
    canvas.height = parseFloat(getComputedStyle(canvas).getPropertyValue("height"));
}

resize();
window.onresize = resize;

const ROWS = 8;
const COLUMNS = 9;

const colors = {
    bg: "rgb(13, 24, 36)",
    redChips: "rgb(219, 8, 8)",
    blueChips: "rgb(17, 48, 187)",
    cover: "rgb(85, 107, 139)",
};

const chipDiam = 30;
const chipPadding = 12;
const boardOffsetY = 30;

// 1 -> Player, 2 -> Computer
let turn = Math.round(Math.random()) + 1;

// 0 -> Empty, 1 -> Red, 2 -> Blue
let board = Array.from(
    { length: COLUMNS },
    () => new Array(ROWS).fill(0)
);

const mouse = {
    x: canvas.width/2,
    y: canvas.height/2,
};

window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX - (window.innerWidth/2 - canvas.offsetWidth/2);
    mouse.y = e.clientY - (window.innerHeight/2 - canvas.offsetHeight/2);
});

function drawCover () {
    const boardWidth = (chipDiam + chipPadding) * COLUMNS + chipPadding;
    const boardHeight = (chipDiam + chipPadding) * ROWS + chipPadding;

    ctx.fillStyle = colors.cover;
    ctx.beginPath();
    ctx.roundRect(
        canvas.width/2 - boardWidth/2, 
        boardOffsetY + canvas.height/2 - boardHeight/2, 
        boardWidth, boardHeight, 15
    );
    ctx.fill();
    ctx.closePath();

    for (let j = 0; j < ROWS; j++) {
        for (let i = 0; i < COLUMNS; i++) {
            ctx.fillStyle = colors.bg;
            if (board[i][j] == 1) ctx.fillStyle = colors.redChips;
            if (board[i][j] == 2) ctx.fillStyle = colors.blueChips;
            ctx.beginPath();
            ctx.arc(
                canvas.width/2 - boardWidth/2 + chipPadding + chipDiam/2 + (chipDiam + chipPadding) * i,
                boardOffsetY + canvas.height/2 - boardHeight/2 + chipPadding + chipDiam/2 + (chipDiam + chipPadding) * j,
                chipDiam/2, 0, Math.PI * 2
            );
            ctx.fill();
            ctx.closePath();
        }
    }
}

function playerTurn (idx) {
    const boardWidth = (chipDiam + chipPadding) * COLUMNS + chipPadding;
    const boardHeight = (chipDiam + chipPadding) * ROWS + chipPadding;

    ctx.fillStyle = colors.redChips;
    ctx.beginPath();
    ctx.arc(
        canvas.width/2 - boardWidth/2 + chipPadding + chipDiam/2 + (chipDiam + chipPadding) * idx, 
        canvas.height/2 - boardHeight/2 + boardOffsetY - chipPadding * 2 - chipDiam/2,
        chipDiam/2, 0, Math.PI * 2
    );
    ctx.fill();
    ctx.closePath();
}

function calculatePlayerIdx () {
    const boardWidth = (chipDiam + chipPadding) * COLUMNS + chipPadding;
    
    let ranged = mouse.x - (canvas.width/2 - boardWidth/2) - chipPadding/2;
    let idx = Math.floor(ranged / (chipDiam + chipPadding));

    return Math.min(Math.max(idx, 0), COLUMNS - 1);
}

function addChip (idx) {
    let stack = board[idx];
    console.log(stack);

    if (stack[0] != 0)
        return false;

    for (let i = ROWS - 1; i >= 0; i--) {
        console.log(stack[i]);
        if (stack[i] == 0) {
            stack[i] = turn;
            break;
        }
    }

    return true;
}

function mouseup() {
    if (turn == 1) {
        const idx = calculatePlayerIdx();
        addChip(idx) && (turn = 2);
    }
}

function computerTurn () {
    return Math.floor(Math.random() * COLUMNS);
}

function isBoardFull () {
    for (let i = 0; i < COLUMNS; i++) {
        for (let j = 0; j < ROWS; j++) {
            if (board[i][j] == 0)
                return false;
        }
    }

    return true;
}

function equal(a, b, c, d, v) {
    return a == v && a == b && b == c && c == d;
}

function didWin (player) {
    // Horizontal Rows
    for (let j = 0; j < COLUMNS - 3; j++) {
        for (let i = 0; i < ROWS; i++) {
            let a = board[j + 0][i],
                b = board[j + 1][i],
                c = board[j + 2][i],
                d = board[j + 3][i];
            
            if (equal(a, b, c, d, player))
                return true;
        }
    }

    // Vertical Rows
    for (let j = 0; j < COLUMNS; j++) {
        for (let i = 0; i < ROWS - 3; i++) {
            let a = board[j][i + 0],
                b = board[j][i + 1],
                c = board[j][i + 2],
                d = board[j][i + 3];
    
            if (equal(a, b, c, d, player))
                return true;
        }
    }

    // Cross Rows \
    for (let j = 0; j < ROWS - 3; j++) {
        for (let i = 0; i < COLUMNS - 3; i++) {
            let a = board[i + 0][j + 0],
                b = board[i + 1][j + 1],
                c = board[i + 2][j + 2],
                d = board[i + 3][j + 3];
            
            if (equal(a, b, c, d, player))
                return true;
        }
    }

    // Cross Rows /
    for (let j = 0; j < ROWS - 3; j++) {
        for (let i = 0; i < COLUMNS - 3; i++) {
            let a = board[i + 3][j + 0],
                b = board[i + 2][j + 1],
                c = board[i + 1][j + 2],
                d = board[i + 0][j + 3];
        
            if (equal(a, b, c, d, player))
                return true;
        }
    }

    return false;
}

function animate () {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawCover();

    if (turn == 1) {
        const idx = calculatePlayerIdx();
        playerTurn(idx);
    }
    else if (turn == 2) {
        const idx = computerTurn();
        addChip(idx) && (turn = 1);
    }

    if (isBoardFull())
        turn = 3;

    requestAnimationFrame(animate);
}

window.onload = () => {
    requestAnimationFrame(animate);
}

window.addEventListener("mouseup", mouseup);


