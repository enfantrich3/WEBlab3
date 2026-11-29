const SIZE = 4;

const boardEl = document.getElementById('board');
const gameOverEl = document.getElementById('game-over');
const scoreEl = document.getElementById('score');

let grid = [];
let score = 0;

function createBoard() {
    for (let i = 0; i < SIZE * SIZE; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        boardEl.insertBefore(cell, gameOverEl);
    }
}

function setPosition(tile, r, c) {
    tile.el.style.setProperty('--x', c);
    tile.el.style.setProperty('--y', r);
}

function addTile(r, c, value) {
    const el = document.createElement('div');
    el.className = 'tile tile-' + (value > 2048 ? 'super' : value);

    const inner = document.createElement('div');
    inner.className = 'tile-inner';
    inner.textContent = value;
    el.appendChild(inner);

    const tile = { value: value, el: el };
    setPosition(tile, r, c);
    boardEl.appendChild(el);
    grid[r][c] = tile;
}

function getEmptyCells() {
    const cells = [];
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            if (!grid[r][c]) cells.push([r, c]);
        }
    }
    return cells;
}

function addRandomTiles(count) {
    const empty = getEmptyCells();
    for (let i = 0; i < count && empty.length > 0; i++) {
        const index = Math.floor(Math.random() * empty.length);
        const [r, c] = empty.splice(index, 1)[0];
        addTile(r, c, Math.random() < 0.9 ? 2 : 4);
    }
}

function clearGrid() {
    document.querySelectorAll('.tile').forEach(el => el.remove());
    grid = [];
    for (let r = 0; r < SIZE; r++) {
        grid.push(new Array(SIZE).fill(null));
    }
}

function updateScore() {
    scoreEl.textContent = score;
}

function newGame() {
    clearGrid();
    score = 0;
    addRandomTiles(Math.floor(Math.random() * 3) + 1);
    updateScore();
}

createBoard();
newGame();
