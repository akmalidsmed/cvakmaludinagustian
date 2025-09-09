(function(){
  const canvas = document.getElementById('pongCanvas');
  const startBtn = document.getElementById('startGameBtn');
  if(!canvas || !startBtn){ return; }
  const ctx = canvas.getContext('2d');

  const W = canvas.width, H = canvas.height;
  const PADDLE_W = 14, PADDLE_H = 90;
  const BALL_R = 8;

  let player = { x: 24, y: H/2 - PADDLE_H/2, vy: 0, score: 0 };
  let ai     = { x: W - 24 - PADDLE_W, y: H/2 - PADDLE_H/2, vy: 0, score: 0 };
  let ball   = { x: W/2, y: H/2, vx: 0, vy: 0 };
  let running = false;
  let keys = { up:false, down:false };

  function resetBall(dir=1){
    ball.x = W/2; ball.y = H/2;
    const speed = 5;
    const angle = (Math.random() * .6 - .3); // small random angle
    ball.vx = dir * speed * Math.cos(angle);
    ball.vy = speed * Math.sin(angle);
  }

  function drawRect(x,y,w,h){
    ctx.fillRect(x,y,w,h);
  }
  function drawCircle(x,y,r){
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  }
  function drawCenterLine(){
    ctx.setLineDash([8,12]);
    ctx.beginPath();
    ctx.moveTo(W/2,0);
    ctx.lineTo(W/2,H);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function drawText(txt,x,y,size=24){
    ctx.font = `bold ${size}px Poppins, sans-serif`;
    ctx.textAlign='center'; ctx.fillText(txt,x,y);
  }

  function clamp(val,min,max){ return Math.max(min, Math.min(max,val)); }

  function update(){
    // player control
    player.vy = (keys.up?-7:0) + (keys.down?7:0);
    player.y = clamp(player.y + player.vy, 0, H - PADDLE_H);

    // simple AI: follow ball with slight easing + reaction delay
    const target = ball.y - PADDLE_H/2 + (Math.sin(Date.now()/250)*10);
    ai.y += (target - ai.y) * 0.08;
    ai.y = clamp(ai.y, 0, H - PADDLE_H);

    // move ball
    ball.x += ball.vx; ball.y += ball.vy;

    // wall bounce
    if(ball.y < BALL_R || ball.y > H - BALL_R){
      ball.vy *= -1; ball.y = clamp(ball.y, BALL_R, H - BALL_R);
    }

    // paddle collisions
    // player
    if(ball.x - BALL_R < player.x + PADDLE_W && ball.y > player.y && ball.y < player.y + PADDLE_H){
      ball.x = player.x + PADDLE_W + BALL_R;
      ball.vx *= -1.05;
      // add spin based on where it hits
      const hitPos = (ball.y - (player.y + PADDLE_H/2)) / (PADDLE_H/2);
      ball.vy += hitPos * 3;
    }
    // ai
    if(ball.x + BALL_R > ai.x && ball.y > ai.y && ball.y < ai.y + PADDLE_H){
      ball.x = ai.x - BALL_R;
      ball.vx *= -1.05;
      const hitPos = (ball.y - (ai.y + PADDLE_H/2)) / (PADDLE_H/2);
      ball.vy += hitPos * 3;
    }

    // scoring
    if(ball.x < -20){ ai.score++; resetBall(1); }
    if(ball.x > W+20){ player.score++; resetBall(-1); }
  }

  function render(){
    // bg gradient
    const g = ctx.createLinearGradient(0,0,W,H);
    g.addColorStop(0,'#0b0b12');
    g.addColorStop(1,'#161628');
    ctx.fillStyle = g; ctx.fillRect(0,0,W,H);

    // center line
    ctx.strokeStyle = 'rgba(255,255,255,.15)';
    drawCenterLine();

    // paddles + ball
    ctx.fillStyle = '#a78bfa'; // primary-300
    drawRect(player.x, player.y, PADDLE_W, PADDLE_H);
    ctx.fillStyle = '#10b981'; // accent-2
    drawRect(ai.x, ai.y, PADDLE_W, PADDLE_H);

    ctx.fillStyle = '#f59e0b'; // accent-3
    drawCircle(ball.x, ball.y, BALL_R);

    // scores
    ctx.fillStyle = '#e7e7ff';
    drawText(player.score, W*0.25, 40, 26);
    drawText(ai.score, W*0.75, 40, 26);
  }

  function loop(){
    if(running){
      update();
      render();
      requestAnimationFrame(loop);
    }
  }

  // input
  window.addEventListener('keydown',(e)=>{
    if(e.key === 'ArrowUp') keys.up = true;
    if(e.key === 'ArrowDown') keys.down = true;
  });
  window.addEventListener('keyup',(e)=>{
    if(e.key === 'ArrowUp') keys.up = false;
    if(e.key === 'ArrowDown') keys.down = false;
  });

  startBtn.addEventListener('click', ()=>{
    if(!running){
      running = true; player.score = ai.score = 0;
      resetBall(Math.random() > .5 ? 1 : -1);
      loop();
      startBtn.textContent = 'Main Lagi';
    } else {
      // restart
      player.score = ai.score = 0;
      resetBall(Math.random() > .5 ? 1 : -1);
    }
  });
})();