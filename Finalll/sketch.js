let pur;
let bgm;        
let pipe;      

let body = [];      
let tail = [];       
let faceNormal = []; 
let faceMad = [];    
let faceHappi = [];  
let arm = [];        
let stopFace;        
let paw;       
let flower;        
let particles = []; 

let ready = false;      
let started = false;    
let state = "normal";   
let showO_O = false;    
let stopReason = "";    
let tailSide = 0;       
let handLevel = 0;      
let happiStage = 0;     

let isPetting = false;
let lastPetTime = 0;    

let petTime = 0;        
let happiPet = 0;       
let happiIdle = 0;      
let madTimer = 0;       
let stopTimer = 0;      
let attackAlpha = 0;    

let redClicks = 0;      
let lastRedClick = 0;
let tailClicks = 0;     
let lastTailClick = 0;
let madClicks = 0;      
let madTarget = 1;      


let redClicksToMad = 5;        
let tailClicksToStop = 5;
let madTime = 10;               
let toHappiTime = 20;           
let happiNeed = [15, 10, 10];   
let happiTimeout = [10, 5, 5];  
let stopShowTime = 3;           
let bgmVolume = 0.3;           

let gx, gy, gw, gh;

let redArea = [
  [0.10, 0.20, 0.88, 0.74]
];
let tailArea = [
  //tail_down
  [[0.04, 0.62, 0.13, 0.91], [0.10, 0.76, 0.67, 0.91]],
  //tail_up
  [[0.01, 0.05, 0.10, 0.60], [0.10, 0.04, 0.48, 0.19]]
];

async function setup() {
  createCanvas(windowWidth, windowHeight);
  noCursor();
  updateLayout();

  body[0] = await loadImage("body_normal.PNG");
  body[1] = await loadImage("body_happi.PNG");

  tail[0] = await loadImage("tail_down.PNG");
  tail[1] = await loadImage("tail_up.PNG");

  faceNormal[0] = await loadImage("look.PNG");
  faceNormal[1] = await loadImage("eye_close.PNG");

  faceMad[0] = await loadImage("look_mad.PNG");
  faceMad[1] = await loadImage("eye_close_mad.PNG");

  faceHappi[0] = await loadImage("happi_1.PNG");
  faceHappi[1] = await loadImage("happi_super.PNG");
  faceHappi[2] = await loadImage("happy_annoyed.PNG");

  stopFace = await loadImage("O.O.PNG");

  arm[0] = await loadImage("arm_1.PNG");
  arm[1] = await loadImage("arm_2.PNG");
  arm[2] = await loadImage("arm_3.PNG");
  arm[3] = await loadImage("arm_4.PNG");
  arm[4] = await loadImage("arm_5.PNG");
  arm[5] = await loadImage("arm_6.PNG");
  arm[6] = await loadImage("arm_7.PNG");
  arm[7] = await loadImage("arm_8.PNG");
  arm[8] = await loadImage("arm_9.PNG");

  paw = await loadImage("flower.PNG");
  flower = await loadImage("paw.PNG");

  pur = await loadSound("purrr.mp3");
  pipe = await loadSound("metal_pipe.mp3");

  
  bgm = new Audio("bgm.mp3");
  bgm.loop = true;
  bgm.volume = bgmVolume;

  ready = true;
}

function draw() {
  // loading not done yet
  if (ready == false) {
    background(255);
    return;
  }

  let sec = min(deltaTime / 1000, 0.1);

  
  if (showO_O) {
    background(0);
  } else {
    background(255);
  }

  checkPetting();
  updateGame(sec);

  drawCat();
  drawParticles();
  updatePurr();
  updateBgm();
  drawAttack(sec);
  drawHand();
}

function checkPetting() {
  
  let mouseSpeed = dist(mouseX, mouseY, pmouseX, pmouseY);
  if (mouseSpeed > 5 && inArea(redArea, mouseX, mouseY)) {
    lastPetTime = millis();
  }
  
  isPetting = millis() - lastPetTime < 300;

  
  if (millis() - lastTailClick > 3000) {
    tailClicks = 0;
  }
  if (millis() - lastRedClick > 3000) {
    redClicks = 0;
  }
}

function updateGame(sec) {
  
  if (showO_O) {
    stopTimer -= sec;
    if (stopTimer <= 0) {
      showO_O = false;
      if (stopReason == "tab") {
        
      } else {
        becomeMad(); 
      }
    }
    return;
  }

  if (state == "normal") {
    if (isPetting) {
      petTime += sec;
    }
    if (petTime >= toHappiTime) {
      enterHappi();
    }
  }

  else if (state == "mad") {
    madTimer -= sec;
    if (madTimer <= 0) {
      goNormal();
    }
  }

  else if (state == "happi") {
    if (isPetting) {
      happiPet += sec;
      happiIdle = 0; 
      if (happiPet >= happiNeed[happiStage]) {
        if (happiStage < 2) {
          happiStage++;
          happiPet = 0;
        } else {
          attack();
        }
      }
    } else {
      happiIdle += sec;
      if (happiIdle >= happiTimeout[happiStage]) {
        goNormal();
      }
    }
  }
}

function enterHappi() {
  state = "happi";
  happiStage = 0;
  happiPet = 0;
  happiIdle = 0;
  tailClicks = 0;
  petTime = 0;
}

function becomeMad() {
  state = "mad";
  madTimer = madTime;
  madClicks = 0;
  madTarget = floor(random(1, 4)); // 1, 2 or 3
  tailSide = 0;
  tailClicks = 0;
  redClicks = 0;
  petTime = 0;
  happiPet = 0;
  happiIdle = 0;
  happiStage = 0;
}

function startStop(reason) {
  showO_O = true;
  stopReason = reason;
  stopTimer = stopShowTime;
  tailClicks = 0;

  // metal pipe sound
  if (started) {
    pipe.play();
  }
}

function attack() {
  attackAlpha = 255;
  if (handLevel < 8) {
    handLevel++;
  }
  showO_O = false;
  goNormal();
}

function goNormal() {
  state = "normal";
  tailSide = 0; 
  tailClicks = 0;
  redClicks = 0;
  petTime = 0;
  happiPet = 0;
  happiIdle = 0;
  happiStage = 0;
}

function mousePressed() {
  if (ready == false) {
    return;
  }
  
  if (started == false) {
    started = true;
    userStartAudio();
  }
  
  spawnParticles();

  if (showO_O) {
    return;
  }
  
  if (inArea(tailArea[tailSide], mouseX, mouseY)) {
    tailSide = 1 - tailSide; // 0 <-> 1
    tailClicks++;
    lastTailClick = millis();
    petTime = 0; 

    if (state == "mad") {
      countMadClick();
    }
    else if (state == "happi") {
      if (happiStage < 2) {
        
        if (tailClicks >= 2) {
          happiStage = 2;
          happiPet = 0;
          happiIdle = 0;
          tailClicks = 0;
        }
      } else {
        
        if (tailClicks >= 3) {
          attack();
        }
      }
    }
    else {
      // normal
      if (tailClicks >= tailClicksToStop) {
        startStop("tail");
      }
    }
    return;
  }

 
  if (inArea(redArea, mouseX, mouseY)) {
    if (state == "normal") {
      redClicks++;
      lastRedClick = millis();
      if (redClicks > redClicksToMad) {
        becomeMad();
      }
    }
    else if (state == "mad") {
      countMadClick();
    }
  }
}

function countMadClick() {
  madClicks++;
  if (madClicks >= madTarget) {
    attack();
  }
}

window.addEventListener("visibilitychange", (event) => {
  if (ready) {
    if (showO_O && stopReason != "tab") {
      return;
    }
    startStop("tab");
  }
});

function drawCat() {
  if (showO_O) {
    image(stopFace, gx, gy, gw, gh);
    return;
  }

  image(tail[tailSide], gx, gy, gw, gh);

  if (state == "happi") {
    image(body[1], gx, gy, gw, gh);
  } else {
    image(body[0], gx, gy, gw, gh);
  }

  image(Face(), gx, gy, gw, gh);
}

function Face() {
  if (state == "happi") {
    return faceHappi[happiStage];
  }

  let faceSet = faceNormal;
  if (state == "mad") {
    faceSet = faceMad;
  }
  if (isPetting) {
    return faceSet[1];
  }
  return faceSet[0];
}

function drawAttack(sec) {
  if (attackAlpha > 0) {
    noStroke();
    fill(255, 0, 0, attackAlpha);
    rect(0, 0, width, height);
    attackAlpha -= 255 * sec; 
  }
}

function drawHand() {
  let h = arm[handLevel];
  let hw = gw * 0.2;             
  let hh = hw * h.height / h.width;
  image(h, mouseX - hw / 2, mouseY - hh / 2, hw, hh); 
}

function updatePurr() {
  
  let wantPurr = started && isPetting && state != "mad" && showO_O == false;

  if (wantPurr && pur.isPlaying() == false) {
    pur.play();
  }
  if (wantPurr == false && pur.isPlaying() == true) {
    pur.pause();
  }
}

function updateBgm() {
  
  let pBgm = started && state != "mad" && showO_O == false;

  if (pBgm && bgm.paused) {
    bgm.play().catch((err) => {
      console.log("bgm could not play: " + err);
    });
  }
  if (pBgm == false && bgm.paused == false) {
    bgm.pause();
  }
}

function spawnParticles() {
  let amount = int(random(3, 10));
  for (let i = 0; i < amount; i++) {
    particles.push(new Particle(mouseX, mouseY));
  }
}

function drawParticles() {
  for (let i = 0; i < particles.length; i++) {
    particles[i].update();
    particles[i].show();

    if (particles[i].gone == true) {
      particles.splice(i, 1);
      i--;
    }
  }
}

class Particle {
  constructor(xpos, ypos) {
    this.x = xpos;
    this.y = ypos;
    this.velX = random(-2, 2);
    this.velY = random(-2, 2);
    this.size = random(20, 50);
    this.age = random(100, 300);
    this.gone = false;

    if (state == "happi") {
      this.img = flower;
    } else {
      this.img = paw;
    }
  }

  update() {
    this.x += this.velX;
    this.y += this.velY;

    if (this.age > 0) {
      this.age -= 1;
    } else {
      this.gone = true;
    }
  }

  show() {
    let fade = map(this.age, 0, 60, 0, 255, true);
    tint(255, fade);
    image(this.img, this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
    noTint();
  }
}

function updateLayout() {
  gh = height;
  gw = gh / 3 * 4;
  if (gw > width) {
    gw = width;
    gh = gw / 4 * 3;
  }
  gx = (width - gw) / 2;
  gy = (height - gh) / 2;
}

function inArea(areas, px, py) {
  let nx = (px - gx) / gw;
  let ny = (py - gy) / gh;
  for (let a of areas) {
    if (nx > a[0] && nx < a[2] && ny > a[1] && ny < a[3]) {
      return true;
    }
  }
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateLayout();
}