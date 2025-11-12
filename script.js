/* Tabs */
const tabs = document.querySelectorAll('.tab');
tabs.forEach(t => t.addEventListener('click', () => {
  tabs.forEach(x => x.classList.remove('active'));
  t.classList.add('active');
  const show = t.dataset.tab;
  document.getElementById('snake').style.display = show === 'snake' ? '' : 'none';
  document.getElementById('t3').style.display = show === 't3' ? '' : 'none';
  document.getElementById('guess').style.display = show === 'guess' ? '' : 'none';
}));

/* Snake game */
(() => {
  const canvas = document.getElementById('snakeCanvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const highEl = document.getElementById('high');
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const resetBtn = document.getElementById('resetBtn');
  const speedSel = document.getElementById('speedSel');
  const upBtn = document.getElementById('upBtn');
  const downBtn = document.getElementById('downBtn');
  const leftBtn = document.getElementById('leftBtn');
  const rightBtn = document.getElementById('rightBtn');

  const grid = 12;
  let cols, rows, snake, dir, food, score, high, timer, speed;

  function init() {
    cols = Math.floor(canvas.width / grid);
    rows = Math.floor(canvas.height / grid);
    snake = [{x: Math.floor(cols/2), y: Math.floor(rows/2)}];
    dir = {x: 1, y: 0};
    placeFood();
    score = 0;
    speed = parseInt(speedSel.value, 10);
    render();
    updateScore();
    high = parseInt(localStorage.getItem('snakeHigh') || '0', 10);
    highEl.textContent = high;
  }

  function placeFood() {
    food = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
    if (snake.some(s => s.x === food.x && s.y === food.y)) placeFood();
  }

  function updateScore() {
    scoreEl.textContent = score;
    if (score > high) {
      high = score;
      localStorage.setItem('snakeHigh', high);
      highEl.textContent = high;
    }
  }

  function step() {
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (head.x < 0 || head.y < 0 || head.x >= cols || head.y >= rows ||
        snake.some(s => s.x === head.x && s.y === head.y)) {
      stop();
      flashCanvas('#ef4444');
      return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score++;
      updateScore();
      placeFood();
      flashCanvas('#22d3ee');
    } else {
      snake.pop();
    }
    render();
  }

  function render() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#0a0f1f';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(food.x*grid, food.y*grid, grid, grid);
    for (let i=0;i<snake.length;i++){
      ctx.fillStyle = i===0 ? '#a78bfa' : '#6ee7b7';
      ctx.fillRect(snake[i].x*grid, snake[i].y*grid, grid, grid);
    }
  }

  function start() { if (!timer) timer = setInterval(step, speed); }
  function stop() { clearInterval(timer); timer = null; }
  function reset() { stop(); init(); start(); }

  function flashCanvas(color) {
    const prev = canvas.style.boxShadow;
    canvas.style.boxShadow = `0 0 0 4px ${color} inset`;
    setTimeout(() => canvas.style.boxShadow = prev, 250);
  }

  function turn(x,y) {
    if (snake.length > 1 && snake[1].x === snake[0].x + x && snake[1].y === snake[0].y + y) return;
    dir = {x,y};
  }

  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k==='arrowup'||k==='w') turn(0,-1);
    if (k==='arrowdown'||k==='s') turn(0,1);
    if (k==='arrowleft'||k==='a') turn(-1,0);
    if (k==='arrowright'||k==='d') turn(1,0);
    if (k===' '||k==='enter') start();
    if (k==='p') stop();
  });

  upBtn.addEventListener('click', () => turn(0,-1));
  downBtn.addEventListener('click', () => turn(0,1));
  leftBtn.addEventListener('click', () => turn(-1,0));
  rightBtn.addEventListener('click', () => turn(1,0));
  startBtn.addEventListener('click', start);
  pauseBtn.addEventListener('click', stop);
  resetBtn.addEventListener('click', reset);
  speedSel.addEventListener('change', () => { speed=parseInt(speedSel.value,10); if(timer){stop();start();} });

  function fitCanvas() {
    const size = Math.min(360, Math.floor(window.innerWidth*0.9));
    const cells = Math.floor(size/grid);
    canvas.width = cells*grid;
    canvas.height = cells*grid;
    cols = Math.floor(canvas.width/grid);
    rows = Math.floor(canvas.height/grid);
    render();
  }
  window.addEventListener('resize', fitCanvas);

  init();
  fitCanvas();
})();

/* Tic Tac Toe */
(() => {
  const boardEl = document.getElementById('board');
  const statusEl = document.getElementById('t3Status');
  const resetBtn = document.getElementById('t3Reset');
  const modeSel = document.getElementById('t3Mode');

  let board, player, gameOver, mode;

  function init() {
    board = Array(9).fill(null);
    player = 'X';
    gameOver = false;
    mode = modeSel.value;
    draw();
    setStatus(`Your turn: <strong>${player}</strong>`, '');
  }

  function draw() {
    boardEl.innerHTML = '';
    board.forEach((val,i) => {
      const d=document.createElement('div');
      d.className='cell';
      d.textContent=val||'';
      d.addEventListener('click',()=>clickCell(i));
      boardEl.appendChild(d);
    });
  }

  function clickCell(i) {
    if(gameOver||board[i]) return;
    board[i]=player;
    const w=getWinner(board);
    if(w||isFull(board)){endGame(w);return;}
    player=player==='X'?'O':'X';
    draw();
    if(mode==='ai'&&player==='O'){setTimeout(aiMove,250);} else {setStatus(`Your turn: <strong>${player}</strong>`,'');}
  }

  function getWinner(b) {
    const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for(const [a,c,d] of lines){if(b[a]&&b[a]===b[c]&&b[a]===b[d]) return b[a];}
    return null;
  }
  function isFull(b){return b.every(v=>v);}
  function endGame(w){gameOver=true; if(w){setStatus(`${w} wins!`,w==='X'?'win':'lose');} else {setStatus('Draw.','');}}
  function aiMove(){
    let move=findBestMove('O')??findBestMove('X')??pick([4])??pick([0,2,6,8])??pick([1,3,5,7]);
    if(move==null)return;
    board[move]='O';
    const w=getWinner(board);
    if(w||isFull(board)){endGame(w);} else {player='X';draw();setStatus(`Your turn: <strong>${player}</strong>`,'');}
  }
  function findBestMove(mark){
    const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for(const [a,b,c] of lines){
      const trio=[board[a],board[b],board[c]];
            const countMark = trio.filter(x => x === mark).length;
      const countEmpty = trio.filter(x => !x).length;
      if (countMark === 2 && countEmpty === 1) {
        if (!board[a]) return a;
        if (!board[b]) return b;
        if (!board[c]) return c;
      }
    }
    return null;
  }

  function pick(indices) {
    const avail = indices.filter(i => !board[i]);
    if (avail.length === 0) return null;
    return avail[Math.floor(Math.random() * avail.length)];
  }

  function setStatus(html, cls) {
    statusEl.innerHTML = html;
    statusEl.classList.remove('win','lose');
    if (cls) statusEl.classList.add(cls);
  }

  resetBtn.addEventListener('click', init);
  modeSel.addEventListener('change', init);

  init();
})();

/* Guess the Number */
(() => {
  const input = document.getElementById('guessInput');
  const btn = document.getElementById('guessBtn');
  const resetBtn = document.getElementById('guessReset');
  const statusEl = document.getElementById('guessStatus');

  let secret, attempts;

  function init() {
    secret = Math.floor(Math.random() * 100) + 1;
    attempts = 0;
    statusEl.textContent = "New game started! Try to guess.";
    input.value = "";
  }

  function checkGuess() {
    const val = parseInt(input.value, 10);
    if (isNaN(val)) {
      statusEl.textContent = "Please enter a valid number.";
      return;
    }
    attempts++;
    if (val === secret) {
      statusEl.textContent = `🎉 Correct! You guessed in ${attempts} tries.`;
    } else if (val < secret) {
      statusEl.textContent = "Too low. Try again.";
    } else {
      statusEl.textContent = "Too high. Try again.";
    }
  }

  btn.addEventListener('click', checkGuess);
  resetBtn.addEventListener('click', init);

  init();
})();
