const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const TILE = 20;
const SPEED = 2;

let gameOver = false;
let gameWin = false;

const map = [
"1111111111111111111111111111",
"1000000000000110000000000001",
"1011110111110110111110111101",
"1000000000000000000000000001",
"1011110110111111110110111101",
"1000000110000110000110000001",
"1111110111110110111110111111",
"1000000000000000000000000001",
"1011110111110110111110111101",
"1000000000000110000000000001",
"1111110110111111110110111111",
"1000000110000000000110000001",
"1011110111110110111110111101",
"1000000000000110000000000001",
"1011111111110110111111111101",
"1000000000000000000000000001",
"1011110110111111110110111101",
"1000000110000110000110000001",
"1011111111111111111111111101",
"1000000000000000000000000001",
"1111111111111111111111111111"
].map(r => r.split("").map(Number));

const ROWS = map.length;
const COLS = map[0].length;

function isWalkable(px, py){
  const tx = Math.floor(px / TILE);
  const ty = Math.floor(py / TILE);
  return map[ty] && map[ty][tx] !== 1;
}

const pacman = {
  x: TILE + TILE/2,
  y: TILE + TILE/2,
  dx: 0,
  dy: 0,
  nextDx: 0,
  nextDy: 0
};

const ghosts = [
  {x: 26*TILE+TILE/2, y: 1*TILE+TILE/2, dx:-1, dy:0, color:"red", mode:"chase"},
  {x: 26*TILE+TILE/2, y:19*TILE+TILE/2, dx:-1, dy:0, color:"pink", mode:"chase"},
  {x: 1*TILE+TILE/2, y:19*TILE+TILE/2, dx:1, dy:0, color:"cyan", mode:"random"},
  {x:14*TILE+TILE/2, y:11*TILE+TILE/2, dx:0, dy:-1, color:"orange", mode:"random"}
];

let score = 0;

document.addEventListener("keydown", e=>{
  if(e.key==="ArrowUp")    [pacman.nextDx,pacman.nextDy]=[0,-1];
  if(e.key==="ArrowDown")  [pacman.nextDx,pacman.nextDy]=[0,1];
  if(e.key==="ArrowLeft")  [pacman.nextDx,pacman.nextDy]=[-1,0];
  if(e.key==="ArrowRight") [pacman.nextDx,pacman.nextDy]=[1,0];
});

function willCollide(px, py, dx, dy){
  const nextX = px + dx * SPEED;
  const nextY = py + dy * SPEED;

  const corners = [
    [nextX - TILE/2 + 1, nextY - TILE/2 + 1],
    [nextX + TILE/2 - 1, nextY - TILE/2 + 1],
    [nextX - TILE/2 + 1, nextY + TILE/2 - 1],
    [nextX + TILE/2 - 1, nextY + TILE/2 - 1]
  ];

  for(const [cx, cy] of corners){
    if(!isWalkable(cx, cy)) return true;
  }
  return false;
}

function updatePacman(){
  if(gameOver || gameWin) return;

  if(!willCollide(pacman.x, pacman.y, pacman.nextDx, pacman.nextDy)){
    pacman.dx = pacman.nextDx;
    pacman.dy = pacman.nextDy;
  }

  if(!willCollide(pacman.x, pacman.y, pacman.dx, pacman.dy)){
    pacman.x += pacman.dx * SPEED*1.25;
    pacman.y += pacman.dy * SPEED*1.25;
  }

  const tileX = Math.floor(pacman.x / TILE);
  const tileY = Math.floor(pacman.y / TILE);
  if(map[tileY][tileX] === 0){
    map[tileY][tileX] = 2;
    score += 10;
    scoreEl.textContent = "Score: " + score;
  }

  const remaining = map.flat().filter(cell => cell===0).length;
  if(remaining === 0){
    gameWin = true;
    document.getElementById("message").textContent = "YOU WIN!";
  }
}

function updateGhost(g){
  if(gameOver || gameWin) return;

  // Choose direction only when aligned to tile
  if(g.x % TILE === TILE/2 && g.y % TILE === TILE/2){
    const tx = Math.floor(g.x/TILE);
    const ty = Math.floor(g.y/TILE);

    let options = [[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>{
      const nx = tx + dx;
      const ny = ty + dy;
      return map[ny][nx] !== 1 && !(dx === -g.dx && dy === -g.dy);
    });

    if(options.length){
      if(g.mode === "random"){
        [g.dx, g.dy] = options[Math.floor(Math.random()*options.length)];
      } else {
        let min = Infinity;
        for(const [dx,dy] of options){
          const d = Math.abs(tx+dx - Math.floor(pacman.x/TILE)) + Math.abs(ty+dy - Math.floor(pacman.y/TILE));
          if(d < min){ min = d; [g.dx, g.dy] = [dx, dy]; }
        }
      }
    }
  }

  if(!willCollide(g.x, g.y, g.dx, g.dy)){
    g.x += g.dx * SPEED;
    g.y += g.dy * SPEED;
  }
}

function checkCollision(){
  if(gameOver || gameWin) return;

  for(const g of ghosts){
    const dist = Math.hypot(pacman.x - g.x, pacman.y - g.y);
    if(dist < TILE/2){
      gameOver = true;
      document.getElementById("message").textContent = "YOU LOSE!";
    }
  }
}

function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);

  for(let y=0;y<ROWS;y++){
    for(let x=0;x<COLS;x++){
      if(map[y][x]===1){
        ctx.fillStyle="blue";
        ctx.fillRect(x*TILE, y*TILE, TILE, TILE);
      } else if(map[y][x]===0){
        ctx.fillStyle="white";
        ctx.beginPath();
        ctx.arc(x*TILE+TILE/2, y*TILE+TILE/2, 3, 0, Math.PI*2);
        ctx.fill();
      }
    }
  }

  ctx.fillStyle="yellow";
  ctx.beginPath();
  ctx.arc(pacman.x, pacman.y, TILE/2-1, 0.25*Math.PI, 1.75*Math.PI);
  ctx.fill();

  ghosts.forEach(g=>{
    ctx.fillStyle=g.color;
    ctx.fillRect(g.x-TILE/2+2, g.y-TILE/2+2, TILE-4, TILE-4);
  });
}

const scoreEl = document.getElementById("score");
function loop(){
  updatePacman();
  ghosts.forEach(updateGhost);
  checkCollision();
  draw();
  requestAnimationFrame(loop);
}
loop();