const sceneContainer = document.getElementById("scene");

if(window.THREE && sceneContainer){

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
60,
window.innerWidth/window.innerHeight,
0.1,
1000
);

camera.position.z = 20;

const renderer = new THREE.WebGLRenderer({alpha:true, antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth,window.innerHeight);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

sceneContainer.appendChild(renderer.domElement);

const pieces = [];
const glowParticles = [];
const grid = 12;
const pieceSize = 1.5;
const spacing = 0.05;

function createGlowParticles(){

const particleCount = 18;
const positions = new Float32Array(particleCount * 3);

for(let i=0;i<particleCount;i++){
const angle = Math.random() * Math.PI * 2;
const radius = 0.35 + Math.random() * 0.55;
positions[i * 3] = Math.cos(angle) * radius;
positions[i * 3 + 1] = Math.sin(angle) * radius;
positions[i * 3 + 2] = (Math.random() - 0.5) * 0.25;
}

const geometry = new THREE.BufferGeometry();
geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const material = new THREE.PointsMaterial({
color: 0x00aaff,
size: 0.22,
transparent: true,
opacity: 0.75,
depthWrite: false,
blending: THREE.AdditiveBlending
});

return new THREE.Points(geometry, material);

}

function createPuzzlePiece(row, col){

const shape = new THREE.Shape();
const w = pieceSize;
const h = pieceSize;
const tabSize = 0.15;

shape.moveTo(0, 0);

shape.lineTo(w, 0);

if(col < grid - 1) {
  if(Math.random() > 0.5) {
    shape.bezierCurveTo(w + tabSize, h*0.4, w + tabSize, h*0.6, w, h);
  } else {
    shape.lineTo(w, h*0.4);
    shape.lineTo(w - tabSize*0.5, h*0.5);
    shape.lineTo(w, h*0.6);
    shape.lineTo(w, h);
  }
} else {
  shape.lineTo(w, h);
}

if(row > 0) {
  if(Math.random() > 0.5) {
    shape.bezierCurveTo(w*0.4, h + tabSize, w*0.6, h + tabSize, 0, h);
  } else {
    shape.lineTo(w*0.4, h);
    shape.lineTo(w*0.5, h - tabSize*0.5);
    shape.lineTo(w*0.6, h);
    shape.lineTo(0, h);
  }
} else {
  shape.lineTo(0, h);
}

if(col > 0) {
  if(Math.random() > 0.5) {
    shape.bezierCurveTo(-tabSize, h*0.6, -tabSize, h*0.4, 0, 0);
  } else {
    shape.lineTo(0, h*0.6);
    shape.lineTo(tabSize*0.5, h*0.5);
    shape.lineTo(0, h*0.4);
    shape.lineTo(0, 0);
  }
} else {
  shape.lineTo(0, 0);
}

return shape;

}

for(let i=0;i<grid;i++){

for(let j=0;j<grid;j++){

const shape = createPuzzlePiece(i, j);

const geometry = new THREE.ExtrudeGeometry(shape,{
depth:0.5,
bevelEnabled:true,
bevelThickness:0.1,
bevelSize:0.05
});

const material = new THREE.MeshStandardMaterial({
color: 0x00FFFF,
emissive: 0x00FFFF,
emissiveIntensity: 0.8,
metalness: 0.8,
roughness: 0.2
});

const piece = new THREE.Mesh(geometry,material);

const glow = createGlowParticles();
glow.position.set(pieceSize/2, pieceSize/2, 0.35);
piece.add(glow);
glowParticles.push({
points: glow,
phase: Math.random() * Math.PI * 2,
speed: 0.02 + Math.random() * 0.03
});

piece.position.x = (Math.random()-0.5)*100;
piece.position.y = (Math.random()-0.5)*100;
piece.position.z = (Math.random()-0.5)*100;

piece.rotation.x = Math.random()*Math.PI;
piece.rotation.y = Math.random()*Math.PI;

const gridX = (j - grid/2 + 0.5) * (pieceSize + spacing);
const gridY = (i - grid/2 + 0.5) * (pieceSize + spacing);

piece.userData.targetX = gridX;
piece.userData.targetY = gridY;
piece.userData.targetZ = 0;

scene.add(piece);
pieces.push(piece);

}
}

const light = new THREE.DirectionalLight(0xffffff,2.5);
light.position.set(10,10,10);
scene.add(light);

const fillLight = new THREE.DirectionalLight(0x2a7fff, 1.8);
fillLight.position.set(-14, 8, 14);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0x00ddff, 3.5, 220);
rimLight.position.set(0, 0, 40);
scene.add(rimLight);

const ambient = new THREE.AmbientLight(0xffffff,1.0);
scene.add(ambient);

let glowTime = 0;
let cameraTime = 0;
let joinProgress = 0;

function animate(){

requestAnimationFrame(animate);
glowTime += 0.05;
cameraTime += 0.014;
joinProgress = Math.min(joinProgress + 0.0015, 1);

const orbitRadius = 28 + Math.sin(cameraTime * 1.3) * 3;
const targetX = Math.cos(cameraTime) * orbitRadius;
const targetY = 8 + Math.sin(cameraTime * 1.7) * 3;
const targetZ = 18 + Math.sin(cameraTime * 0.75) * 7;

camera.position.x += (targetX - camera.position.x) * 0.06;
camera.position.y += (targetY - camera.position.y) * 0.06;
camera.position.z += (targetZ - camera.position.z) * 0.06;
camera.lookAt(0, 0, 0);

rimLight.position.x = Math.cos(cameraTime * 1.2) * 20;
rimLight.position.y = 10 + Math.sin(cameraTime * 2.2) * 4;
rimLight.position.z = 28 + Math.cos(cameraTime * 1.1) * 8;

pieces.forEach(p=>{

const joinSpeed = 0.008 + (0.03 * joinProgress);

p.position.x += (p.userData.targetX - p.position.x) * joinSpeed;
p.position.y += (p.userData.targetY - p.position.y) * joinSpeed;
p.position.z += (p.userData.targetZ - p.position.z) * joinSpeed;

p.rotation.x *= 0.88;
p.rotation.y *= 0.88;

const hover = Math.sin(glowTime * 0.6 + p.userData.targetX * 0.3 + p.userData.targetY * 0.3) * 0.06;
p.position.z += hover;

});

glowParticles.forEach(g=>{

const pulse = 0.6 + Math.sin(glowTime * g.speed * 10 + g.phase) * 0.4;
g.points.material.opacity = 0.35 + pulse * 0.45;
g.points.material.size = 0.14 + pulse * 0.12;
g.points.rotation.z += 0.01;

});

renderer.render(scene,camera);

}

window.addEventListener("resize", ()=>{
camera.aspect = window.innerWidth/window.innerHeight;
camera.updateProjectionMatrix();
renderer.setSize(window.innerWidth,window.innerHeight);
});

animate();

} else if(sceneContainer){
sceneContainer.style.display = "none";
}

const signupForm = document.getElementById("signup-form");
const messageBox = document.getElementById("form-message");
const signInButton = document.getElementById("sign-in-btn");

if(signInButton){
signInButton.addEventListener("click", ()=>{
  window.location.href = "sign-in.html";
});
}

function showFormMessage(text, type){
if(!messageBox){
  return;
}

messageBox.textContent = text;
messageBox.classList.remove("error", "success");

if(type){
  messageBox.classList.add(type);
}
}

document.querySelectorAll(".toggle-password").forEach((button)=>{
button.addEventListener("click", ()=>{
  const targetId = button.getAttribute("data-target");
  const input = document.getElementById(targetId);

  if(!input){
    return;
  }

  const isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";
  button.textContent = isHidden ? "Hide" : "Show";
});
});

if(signupForm){
signupForm.addEventListener("submit", (event)=>{
  event.preventDefault();

  const formData = new FormData(signupForm);
  const hasFullName = Boolean(signupForm.querySelector('[name="fullName"]'));
  const hasPhoneNumber = Boolean(signupForm.querySelector('[name="phoneNumber"]'));
  const hasConfirmPassword = Boolean(signupForm.querySelector('[name="confirmPassword"]'));
  const termsField = signupForm.querySelector('[name="terms"]');

  const fullName = String(formData.get("fullName") || "").trim();
  const phoneNumber = String(formData.get("phoneNumber") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");

  if(hasFullName && fullName.length < 2){
    showFormMessage("Please enter your full name.", "error");
    return;
  }

  if(hasPhoneNumber && phoneNumber.replace(/\D/g, "").length < 10){
    showFormMessage("Please enter a valid phone number.", "error");
    return;
  }

  if(!email.includes("@") || !email.includes(".")){
    showFormMessage("Please enter a valid email address.", "error");
    return;
  }

  if(password.length < 8){
    showFormMessage("Password must be at least 8 characters.", "error");
    return;
  }

  if(hasConfirmPassword && password !== confirmPassword){
    showFormMessage("Passwords do not match.", "error");
    return;
  }

  if(termsField && !termsField.checked){
    showFormMessage("You need to accept the terms to continue.", "error");
    return;
  }

  showFormMessage("Account created successfully. You can now sign in.", "success");
  signupForm.reset();
});
}