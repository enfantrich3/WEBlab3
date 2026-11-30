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

function getValues() {
    return grid.map(row => row.map(tile => tile ? tile.value : 0));
}

function getLine(i, dir) {
    const line = [];
    for (let j = 0; j < SIZE; j++) {
        if (dir === 'left') line.push([i, j]);
        if (dir === 'right') line.push([i, SIZE - 1 - j]);
        if (dir === 'up') line.push([j, i]);
        if (dir === 'down') line.push([SIZE - 1 - j, i]);
    }
    return line;
}

function mergeLine(tiles) {
    let list = tiles.map(tile => ({ value: tile.value, sources: [tile] }));
    let merged = true;

    while (merged) {
        merged = false;
        const result = [];
        for (let k = 0; k < list.length; k++) {
            if (k + 1 < list.length && list[k].value === list[k + 1].value) {
                const value = list[k].value * 2;
                score += value;
                result.push({ value: value, sources: list[k].sources.concat(list[k + 1].sources) });
                k++;
                merged = true;
            } else {
                result.push(list[k]);
            }
        }
        list = result;
    }
    return list;
}

function move(dir) {
    const before = JSON.stringify(getValues());

    for (let i = 0; i < SIZE; i++) {
        const line = getLine(i, dir);
        const tiles = [];
        line.forEach(([r, c]) => {
            if (grid[r][c]) tiles.push(grid[r][c]);
            grid[r][c] = null;
        });

        const result = mergeLine(tiles);
        result.forEach((item, pos) => {
            const [r, c] = line[pos];
            if (item.sources.length === 1) {
                setPosition(item.sources[0], r, c);
                grid[r][c] = item.sources[0];
            } else {
                item.sources.forEach(tile => tile.el.remove());
                addTile(r, c, item.value);
            }
        });
    }

    if (JSON.stringify(getValues()) === before) return;

    addRandomTiles(Math.floor(Math.random() * 2) + 1);
    updateScore();
}

document.addEventListener('keydown', e => {
    const keys = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right'
    };
    if (keys[e.key]) {
        e.preventDefault();
        move(keys[e.key]);
    }
});

function newGame() {
    clearGrid();
    score = 0;
    addRandomTiles(Math.floor(Math.random() * 3) + 1);
    updateScore();
}

createBoard();
newGame();
