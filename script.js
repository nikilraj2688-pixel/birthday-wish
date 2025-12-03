/* ---------------------------
   Shared behavior for all pages
---------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  // detect page by body class
  const body = document.body;

  if (body.classList.contains("countdown-page")) {
    initCountdownPage();
  }
  if (body.classList.contains("password-page")) {
    initPasswordPage();
  }
  if (body.classList.contains("mailbox-page")) {
    initMailboxPage();
  }
});

/* =========================
   1) COUNTDOWN PAGE LOGIC
   ========================= */
function initCountdownPage() {
  const countdownEl = document.getElementById("countdown");
  const proceedBtn = document.getElementById("proceedBtn");

  // Set countdown target (local time) - change if you want a different date/time
  // Format: YYYY-MM-DDTHH:MM:SS  (24h)
  const target = new Date("2025-12-15T00:00:00");

  function update() {
    const now = new Date();
    const diff = Math.max(0, target - now);
    const days = Math.floor(diff / (1000*60*60*24));
    const hours = Math.floor((diff / (1000*60*60)) % 24);
    const mins = Math.floor((diff / (1000*60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);
    countdownEl.textContent = `${days}d ${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;

    if (diff <= 0) {
      countdownEl.textContent = `It's time! 💙`;
      proceedBtn.disabled = false;
      proceedBtn.classList.add("ready");
      clearInterval(timerId);
    }
  }
  const timerId = setInterval(update, 1000);
  update();

  proceedBtn.addEventListener("click", () => {
    if (!proceedBtn.disabled) {
      // go to password page
      window.location.href = "password.html";
    }
  });
}

function pad(n) { return n.toString().padStart(2, "0"); }

/* =========================
   2) PASSWORD PAGE LOGIC
   ========================= */
function initPasswordPage() {
  const unlockBtn = document.getElementById("unlockBtn");
  const passInput = document.getElementById("passInput");
  const errMsg = document.getElementById("errMsg");

  // default password chosen for this project:
  const SECRET = "1512";

  function tryUnlock() {
    const val = (passInput.value || "").trim();
    if (val === SECRET) {
      // success -> mailbox page
      errMsg.textContent = "";
      // small success animation then redirect
      unlockBtn.textContent = "Unlocked! Opening...";
      setTimeout(() => { window.location.href = "mailbox.html"; }, 800);
    } else {
      errMsg.textContent = "Incorrect key. Try again.";
      passInput.classList.add("shake");
      setTimeout(() => passInput.classList.remove("shake"), 500);
    }
  }

  unlockBtn.addEventListener("click", tryUnlock);
  passInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") tryUnlock();
  });
}

/* =========================
   3) MAILBOX PAGE LOGIC
   ========================= */
function initMailboxPage() {
  // small helpers & nodes
  const envelope = document.getElementById("envelope");
  const confCanvas = document.getElementById("confettiCanvas");
  const sparkles = document.getElementById("sparkles");
  const heartsContainer = document.getElementById("heartsContainer");
  const flowersContainer = document.getElementById("flowers");
  let confettiActive = false;

  // create sparkles
  for (let i=0;i<30;i++){
    const s = document.createElement("span");
    s.style.left = (Math.random()*100)+"%";
    s.style.top = (Math.random()*100)+"%";
    s.style.animationDuration = (3 + Math.random()*3) + "s";
    s.style.opacity = 0.9;
    sparkles.appendChild(s);
  }

  // floating hearts
  for (let i=0;i<18;i++){
    const h = document.createElement("div");
    h.className = "floating-heart";
    h.innerHTML = "💖";
    h.style.position = "absolute";
    h.style.left = (Math.random()*100) + "vw";
    h.style.bottom = (-20 - Math.random()*30) + "px";
    h.style.fontSize = (16 + Math.random()*28) + "px";
    h.style.opacity = 0.85;
    h.style.animation = `floatUp ${6 + Math.random()*6}s linear ${Math.random()*2}s infinite`;
    heartsContainer.appendChild(h);
  }

  // falling flowers loop
  setInterval(() => {
    spawnFlower();
  }, 900);

  function spawnFlower(){
    const f = document.createElement("div");
    f.className = "flower";
    f.innerHTML = "🌸";
    f.style.left = (Math.random()*100) + "vw";
    const dur = 4 + Math.random()*4;
    f.style.animationDuration = dur + "s";
    flowersContainer.appendChild(f);
    // cleanup
    setTimeout(()=> {
      f.remove();
    }, (dur*1000)+600);
  }

  // envelope open logic
  envelope.addEventListener("click", toggleEnvelope);
  envelope.addEventListener("keydown", (e)=> {
    if (e.key === "Enter" || e.key === " ") toggleEnvelope();
  });

  function toggleEnvelope(){
    envelope.classList.toggle("open");
    if (envelope.classList.contains("open")) {
      // confetti burst (only once per open)
      if (!confettiActive) {
        confettiActive = true;
        runConfettiOnce();
      }
    }
  }

  /* =========================
     Confetti: lightweight custom burst
     ========================= */
  function runConfettiOnce(){
    const ctx = confCanvas.getContext ? confCanvas.getContext("2d") : null;
    if (!ctx) return;
    // fit canvas
    confCanvas.width = window.innerWidth;
    confCanvas.height = window.innerHeight;
    const particles = [];
    const colors = ["#FF6B6B","#FFD166","#60A5FA","#A78BFA","#F472B6"];

    for (let i=0;i<60;i++){
      particles.push({
        x: window.innerWidth/2 + (Math.random()*60-30),
        y: window.innerHeight/2 + (Math.random()*30-20),
        vx: (Math.random()*10-5),
        vy: (Math.random()*-12 - 2),
        r: 6 + Math.random()*6,
        color: colors[Math.floor(Math.random()*colors.length)],
        rot: Math.random()*360,
        vr: (Math.random()*10-5)
      });
    }

    let t0 = performance.now();
    function draw(now){
      const dt = now - t0;
      t0 = now;
      // fade the canvas slowly
      ctx.fillStyle = "rgba(0,0,0,0.06)";
      ctx.fillRect(0,0,confCanvas.width,confCanvas.height);

      particles.forEach((p) => {
        p.vy += 0.4; // gravity
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * Math.PI/180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.r/2, -p.r/2, p.r, p.r*0.7);
        ctx.restore();
      });

      // remove particles after leaving screen
      const alive = particles.filter(p => p.y < window.innerHeight + 50);
      if (alive.length) {
        requestAnimationFrame(draw);
      } else {
        // clear canvas
        ctx.clearRect(0,0,confCanvas.width,confCanvas.height);
      }
    }

    // kick off
    requestAnimationFrame(draw);
  }

  // resize confetti canvas on window resize
  window.addEventListener("resize", ()=> {
    confCanvas.width = window.innerWidth;
    confCanvas.height = window.innerHeight;
  });
}
