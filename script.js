const SIZE = 4;

const boardEl = document.getElementById('board');
const gameOverEl = document.getElementById('game-over');
const scoreEl = document.getElementById('score');
const gameOverText = document.getElementById('game-over-text');
const saveForm = document.getElementById('save-form');
const nameInput = document.getElementById('name-input');
const undoBtn = document.getElementById('undo-btn');
const leadersModal = document.getElementById('leaders-modal');
const leadersBody = document.getElementById('leaders-body');

let grid = [];
let score = 0;
let gameOver = false;
let prevState = null;
let recordSaved = false;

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

function addTile(r, c, value, type) {
    const el = document.createElement('div');
    el.className = 'tile tile-' + (value > 8192 ? 'super' : value);
    if (type) el.classList.add('tile-' + type);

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
        addTile(r, c, Math.random() < 0.9 ? 2 : 4, 'new');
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

function canMove() {
    if (getEmptyCells().length > 0) return true;
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            const value = grid[r][c].value;
            if (c < SIZE - 1 && grid[r][c + 1].value === value) return true;
            if (r < SIZE - 1 && grid[r + 1][c].value === value) return true;
        }
    }
    return false;
}

function updateControls() {
    const hide = gameOver || !leadersModal.classList.contains('hidden');
    document.body.classList.toggle('no-controls', hide);
}

function showGameOver() {
    if (recordSaved) {
        gameOverText.textContent = 'Ваш рекорд сохранен';
        saveForm.classList.add('hidden');
    } else {
        gameOverText.textContent = 'Игра окончена! Ваш счёт: ' + score;
        saveForm.classList.remove('hidden');
        nameInput.value = '';
    }
    gameOverEl.classList.remove('hidden');
    updateControls();
}

function setGrid(values) {
    clearGrid();
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            if (values[r][c]) addTile(r, c, values[r][c]);
        }
    }
}

function updateUndo() {
    undoBtn.disabled = !prevState || gameOver;
}

function undo() {
    if (!prevState || gameOver) return;
    setGrid(prevState.grid);
    score = prevState.score;
    prevState = null;
    updateScore();
    updateUndo();
    saveGame();
}

function saveGame() {
    const state = {
        grid: getValues(),
        score: score,
        gameOver: gameOver,
        recordSaved: recordSaved,
        prevState: prevState
    };
    localStorage.setItem('game2048', JSON.stringify(state));
}

function loadGame() {
    const state = JSON.parse(localStorage.getItem('game2048'));
    if (!state) {
        newGame();
        return;
    }
    setGrid(state.grid);
    score = state.score;
    gameOver = state.gameOver;
    recordSaved = state.recordSaved;
    prevState = state.prevState;
    updateScore();
    updateUndo();
    if (gameOver) showGameOver();
}

function move(dir) {
    if (gameOver) return;
    const oldValues = getValues();
    const oldScore = score;
    const before = JSON.stringify(oldValues);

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
                item.sources.forEach(tile => {
                    setPosition(tile, r, c);
                    setTimeout(() => tile.el.remove(), 150);
                });
                addTile(r, c, item.value, 'merged');
            }
        });
    }

    if (JSON.stringify(getValues()) === before) return;

    prevState = { grid: oldValues, score: oldScore };
    addRandomTiles(Math.floor(Math.random() * 2) + 1);
    updateScore();

    if (!canMove()) {
        gameOver = true;
        showGameOver();
    }
    updateUndo();
    saveGame();
}

document.addEventListener('keydown', e => {
    const keys = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right'
    };
    if (keys[e.key] && !gameOver && leadersModal.classList.contains('hidden')) {
        e.preventDefault();
        move(keys[e.key]);
    }
});

function newGame() {
    clearGrid();
    score = 0;
    gameOver = false;
    recordSaved = false;
    prevState = null;
    gameOverEl.classList.add('hidden');
    updateControls();
    addRandomTiles(Math.floor(Math.random() * 3) + 1);
    updateScore();
    updateUndo();
    saveGame();
}

function getLeaders() {
    return JSON.parse(localStorage.getItem('leaders2048')) || [];
}

function saveRecord(name) {
    const leaders = getLeaders();
    leaders.push({ name: name, score: score, date: new Date().toISOString() });
    leaders.sort((a, b) => b.score - a.score);
    localStorage.setItem('leaders2048', JSON.stringify(leaders.slice(0, 10)));
}

function renderLeaders() {
    const leaders = getLeaders();
    leadersBody.innerHTML = '';

    if (leaders.length === 0) {
        leadersBody.innerHTML = '<tr><td colspan="3">Пока нет рекордов</td></tr>';
        return;
    }

    leaders.forEach(item => {
        const row = document.createElement('tr');
        const cells = [item.name, item.score, new Date(item.date).toLocaleString('ru-RU')];
        cells.forEach(text => {
            const td = document.createElement('td');
            td.textContent = text;
            row.appendChild(td);
        });
        leadersBody.appendChild(row);
    });
}

function openLeaders() {
    renderLeaders();
    leadersModal.classList.remove('hidden');
    updateControls();
}

function closeLeaders() {
    leadersModal.classList.add('hidden');
    updateControls();
}

saveForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = nameInput.value.trim();
    if (!name) return;
    saveRecord(name);
    recordSaved = true;
    showGameOver();
    saveGame();
});

document.getElementById('leaders-btn').addEventListener('click', openLeaders);
document.getElementById('close-modal-btn').addEventListener('click', closeLeaders);
leadersModal.addEventListener('click', e => {
    if (e.target === leadersModal) closeLeaders();
});

document.querySelectorAll('.control-btn').forEach(btn => {
    btn.addEventListener('click', () => move(btn.dataset.dir));
});

document.getElementById('new-game-btn').addEventListener('click', newGame);
document.getElementById('restart-btn').addEventListener('click', newGame);
undoBtn.addEventListener('click', undo);

createBoard();
loadGame();
