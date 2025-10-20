import * as THREE from "https://esm.sh/three@0.174.0";
import { OrbitControls } from "https://esm.sh/three@0.174.0/addons/controls/OrbitControls.js";
import { GLTFLoader } from "https://esm.sh/three@0.174.0/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "https://esm.sh/three@0.174.0/examples/jsm/loaders/DRACOLoader";
import { RGBELoader } from "https://esm.sh/three@0.174.0/examples/jsm/loaders/RGBELoader";
import Lottie from "https://esm.sh/lottie-web";

window.start3 = false; 
let cameraSetup = {
  cameraIsSettled: false,
  cameraTgt: {
    x: 0.11611507465368477,
    y: 3.5939784540499456e-16,
    z: 5.8682635668005005
  },
  totalIterations: 900,
  iteration: 0,
  leverTgt: 1
};
let init = () => {
  window.addEventListener("touchstart", isDown);
  window.addEventListener("mousedown", isDown);
  window.addEventListener("mouseup", isUp);
  window.addEventListener("touchend", isUp);
  window.addEventListener("mousemove", isMove);
  window.addEventListener("touchmove", isMove);
  initLottie();
};

let anim = null;
let initLottie = () => {
  anim = Lottie.loadAnimation({
    container: document.getElementById("lottie"),
    renderer: "svg",
    loop: true,
    autoplay: true,
    path: "https://assets.codepen.io/262181/crnvlintro.json"
  });
  let loop = () => {
    anim.goToAndPlay(120, true);
  };
  anim.addEventListener("loopComplete", loop);
};
let wheel;
let lever = null;
let hitArea = null;
let pullSign = null;
let ready = false;
let speed = 0;
let inc = 0.02;
let mouse = {
  direction: null,
  pressing: false,
  curY: null,
  isClicking: false,
  dragStarted: false,
  dragDistance: 0,
  isSpinning: false
};
let revealAnim = {
  isAnimating: false,
  isShowing: false
};
let signSpinSpeed = 1;
let incSpeed = 12;
let resultSign = null;
let resultAnim = null;
let animAction = null;
let animMixer = null;
let numArr = [];
let deviceType = null;
const canvas = document.querySelector("canvas.webgl");
const scene = new THREE.Scene();
const textureLoader = new THREE.TextureLoader();
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath("draco/");
const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
if (isMobile) {
  deviceType = "mobile";
} else {
  deviceType = "desktop";
}
const isDown = (e) => {
  mouse.pressing = true;
  let tgt = "";
  if (deviceType == "mobile") {
    tgt = e.targetTouches[0];
  } else {
    tgt = e;
  }
  mouse.x = tgt.clientX;
  mouse.y = tgt.clientY;
  pointer.x = (tgt.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(tgt.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const intersects = raycaster.intersectObject(hitArea);
  if (intersects.length > 0) {
    e.preventDefault();
    controls.enableRotate = false;
    mouse.isClicking = true;
  }
};
const isUp = (e) => {
  mouse.pressing = false;
  mouse.isClicking = false;
  mouse.direction = null;
  controls.enableRotate = true;
  if (mouse.dragStarted) {
    mouse.dragStarted = false;
    lever.rotation.x = 1;
  }
};
//
const isMove = (e) => {
  let tgt = "";
  if (deviceType == "mobile") {
    tgt = e.targetTouches[0];
  } else {
    tgt = e;
  }
  mouse.x = tgt.clientX;
  mouse.y = tgt.clientY;
  if (mouse.pressing && mouse.isClicking) {
    e.preventDefault();
    controls.enableRotate = false;

    if (mouse.curY == null) {
    } else if (mouse.curY > tgt.clientY) {
      mouse.direction = "up";
    } else if (mouse.curY < tgt.clientY) {
      if (mouse.direction != "down") {
        mouse.direction = "down";
        mouse.dragDistance = 0;
      } else {
        let dist = tgt.clientY - mouse.curY;
        mouse.dragStarted = true;
        mouse.dragDistance += dist;
        let r = Math.min(2, mouse.dragDistance / 100 + 1);
        lever.rotation.x = r;
        if (inc < 0.4) {
          inc += r / 100;
        }
      }
    }
    mouse.curY = tgt.clientY;
  } else {
    mouse.mouseDirection = null;
    mouse.curY = null;
    return;
  }
};
//
const sizes = { width: window.innerWidth, height: window.innerHeight };

window.addEventListener("resize", () => {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;

  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();

  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

const camera = new THREE.PerspectiveCamera(
  35,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(10, -2.3, -15.4);
scene.add(camera);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.minDistance = 4;
controls.maxDistance = 7;
controls.maxPolarAngle = Math.PI / 2;
controls.maxAzimuthAngle = 0.785;
controls.minAzimuthAngle = -1.5;
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  antialias: true
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const bakedTexture = textureLoader.load(
  "https://assets.codepen.io/262181/baked.jpg"
);
bakedTexture.flipY = false;
bakedTexture.colorSpace = THREE.SRGBColorSpace;

const wheelTexture = textureLoader.load(
  "https://assets.codepen.io/262181/wheel.jpg"
);
wheelTexture.flipY = false;
wheelTexture.colorSpace = THREE.SRGBColorSpace;
const shadowTexture = textureLoader.load(
  "https://assets.codepen.io/262181/shadow.png"
);
shadowTexture.flipY = false;
shadowTexture.colorSpace = THREE.SRGBColorSpace;
const bakedMaterial = new THREE.MeshBasicMaterial({ map: bakedTexture });
const wheelMaterial = new THREE.MeshBasicMaterial({ map: wheelTexture });
const shadowMaterial = new THREE.MeshBasicMaterial({
  map: shadowTexture,
  transparent: true,
  opacity: 0.5
});
const transpMaterial = new THREE.MeshBasicMaterial({
  color: new THREE.Color(0x000000),
  transparent: true,
  opacity: 0
});
//
gltfLoader.load("https://assets.codepen.io/262181/carnival.glb", (gltf) => {
  gltf.scene.traverse((child) => {
    if (child.name == "lever") {
      lever = child;
      lever.rotation.x = 2;
      child.material = bakedMaterial;
    } else if (child.name == "hitarea") {
      hitArea = child;
      child.material = transpMaterial;
    } else if (child.name == "wheel") {
      child.material = wheelMaterial;
      wheel = child;
      // Set initial rotation to avoid triggering result
      wheel.rotation.z = 0;
      ready = true;
    } else if (child.name == "shadow") {
      child.material = shadowMaterial;
    } else if (child.name == "sign_swing") {
      child.material = bakedMaterial;
      pullSign = child;
    } else if (child.name == "result_panel") {
      child.material = bakedMaterial;
      initResultAnimation(child, gltf);
      // Ẩn panel kết quả 3D ban đầu — chỉ hiện khi quay xong
      child.visible = false;
    } else if (child.name.includes("num")) {
      numArr.push(child);
      child.material = bakedMaterial;
      child.visible = false;
    } else {
      child.material = bakedMaterial;
    }
  });
  scene.add(gltf.scene);
});
let initResultAnimation = (child, gltf) => {
  resultSign = child;
  resultAnim = THREE.AnimationClip.findByName(
    gltf.animations,
    "result_panelAction"
  );
  animMixer = new THREE.AnimationMixer(resultSign);

  animMixer.addEventListener("finished", (e) => {
    manageRevealAnim(e);
  });
  animAction = animMixer.clipAction(resultAnim);
  animAction.reset();
  animAction.clampWhenFinished = true;
  animAction.timeScale = 1;
  animAction.setLoop(THREE.LoopOnce, 1);
};
let manageRevealAnim = (e) => {
  if (revealAnim.isShowing == true) {
    if (!mouse.isSpinning) {
      revealAnim.isShowing = false;
    }
  } else {
    if (!mouse.isSpinning) {
      revealAnim.isShowing = true;
    }
  }
  revealAnim.isAnimating = false;
  animAction.paused = true;
};

const clock = new THREE.Clock();
let showNumber = (answer) => {
  let itm = numArr[answer - 1];
  numArr.forEach((n) => {
    n.visible = false;
  });
  itm.visible = true;
  // show modal with result
  // showResultModal(answer);
  // NOTE: không gọi showResultModal ở đây để tránh hiển thị modal trước khi quay thực sự kết thúc.
};

// Prize list (số 1..10) — sửa theo nội dung quà của bạn
const PRIZES = [
  "Hoa hồng sáp thơm 🌹",
  "Quay lại đê , lỗi đó 😅",
  "Gấu bông mini dễ thương 🧸",
  "Son môi mini 💄",
  "Gương nhỏ bỏ túi 💕",
  "Kẹp tóc xinh xắn 🎀",
  "Bình nước cute 🧃",
  "Sổ tay dễ thương 📔",
  "Khung ảnh mini ✨",
  "Phần quà bí ẩn 💌"
];

let showResultModal = (answer) => {
  const modal = document.getElementById("result-modal");
  const numEl = document.getElementById("result-number");
  const listEl = document.getElementById("prize-list");
  if (!modal || !numEl || !listEl) return;

  // cập nhật số
  numEl.textContent = answer;

  // build danh sách, đánh dấu phần phù hợp
  listEl.innerHTML = "";
  PRIZES.forEach((p, idx) => {
    const li = document.createElement("li");
    li.className = idx + 1 === answer ? "active" : "";
    li.innerHTML = `<span class="prize-name">${p}</span><span class="prize-number">${idx + 1}</span>`;
    listEl.appendChild(li);
  });

  // show modal
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");

  // close handler
  const closeBtn = modal.querySelector(".result-close");
  const closeModal = () => {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
  };
  closeBtn?.addEventListener("click", closeModal, { once: true });
  // also close on overlay click
  modal.querySelector(".result-overlay")?.addEventListener("click", closeModal, { once: true });
};

let easeOutCubic = (t, b, c, d) => {
  t /= d;
  t--;
  return c * (t * t * t + 1) + b;
};
let easeInOutCubic = (t, b, c, d) => {
  t /= d / 2;
  if (t < 1) return (c / 2) * t * t * t + b;
  t -= 2;
  return (c / 2) * (t * t * t + 2) + b;
};

const tick = () => {
  controls.update();
  if (ready) {
    if (window.start3) {
      speed += inc;
      if (inc > 0) {
        if (!mouse.isSpinning) {
          inc += 0.1;
        }
        wheel.rotation.z = speed;
        inc -= 0.001;
        mouse.isSpinning = true;
        if (revealAnim.isShowing) {
          animAction.paused = false;
          revealAnim.isAnimating = true;
          animAction.setLoop(THREE.LoopOnce);
          animAction.timeScale = -1;
          animAction.time = 0.5;
          animAction.play();
          revealAnim.isShowing = false;
        } else {
          //
        }
      } else {
        // Chuẩn hoá góc sang [0,360)
        const deg = ((wheel.rotation.z * (180 / Math.PI)) % 360 + 360) % 360;
        // số phần bằng số phần tử trong numArr
        const segments = numArr.length || 10;
        const segSize = 360 / segments;

        // Nếu mapping đảo hướng, đổi thành true. Nếu cần dịch tâm phân đoạn (deg), chỉnh offsetDeg (độ).
        const invertMapping = false;
        const offsetDeg = 0; // thử 0..segSize để hiệu chỉnh nếu lệch nửa ô

        // Tìm phân đoạn có tâm gần góc hiện tại nhất
        let bestIdx = 0;
        let bestDiff = 1e9;
        for (let i = 0; i < segments; i++) {
          const center = (i * segSize + segSize / 2 + offsetDeg) % 360;
          let diff = Math.abs(deg - center);
          if (diff > 180) diff = 360 - diff; // lấy khoảng cách góc nhỏ nhất
          if (diff < bestDiff) {
            bestDiff = diff;
            bestIdx = i;
          }
        }
        // Chuyển thành số (1..segments)
        let answer = invertMapping ? segments - bestIdx : bestIdx + 1;
        // bảo đảm trong khoảng hợp lệ
        if (answer < 1) answer = 1;
        if (answer > segments) answer = segments;

        if (mouse.isSpinning == true) {
          hasSpun = true; // Set the flag when spin completes
          showNumber(answer);
          // Only show modal if the wheel has actually been spun
          if (hasSpun) {
            showResultModal(answer);
          }
          mouse.isSpinning = false;
          animAction.paused = false;
          revealAnim.isAnimating = true;
          animAction.setLoop(THREE.LoopOnce);
          animAction.timeScale = 1;
          animAction.play();
        }
      }
      if (incSpeed > 0) {
        if (pullSign != null) {
          pullSign.rotation.z = Math.sin(signSpinSpeed) / 3;
          signSpinSpeed += incSpeed / 100;
          incSpeed -= 0.068;
        }
      }
      if (!cameraSetup.cameraIsSettled) {
        cameraSetup.iteration++;

        if (cameraSetup.iteration < 100) {
          let xx = easeOutCubic(
            cameraSetup.iteration,
            camera.position.x,
            cameraSetup.cameraTgt.x - camera.position.x,
            cameraSetup.totalIterations
          );
          let yy = easeOutCubic(
            cameraSetup.iteration,
            camera.position.y,
            cameraSetup.cameraTgt.y - camera.position.y,
            cameraSetup.totalIterations
          );
          let zz = easeOutCubic(
            cameraSetup.iteration,
            camera.position.z,
            cameraSetup.cameraTgt.z - camera.position.z,
            cameraSetup.totalIterations
          );
          camera.position.set(xx, yy, zz);
          let leverR = easeInOutCubic(
            cameraSetup.iteration,
            lever.rotation.x,
            cameraSetup.leverTgt - lever.rotation.x,
            80
          );
          lever.rotation.x = leverR;
        } else {
          cameraSetup.cameraIsSettled = true;
        }
      }
    }
  }
  const delta = clock.getDelta();
  if (animMixer) animMixer.update(delta);
  renderer.render(scene, camera);
  window.requestAnimationFrame(tick);
};
//
// đảm bảo modal DOM ẩn lúc bắt đầu
const _initialModal = document.getElementById("result-modal");
if (_initialModal) {
  _initialModal.classList.remove("show");
  _initialModal.setAttribute("aria-hidden", "true");
}

init();
tick();
window.camera = camera;
window.controls = controls;
window.anim = anim;

// Add this near the top with other variables
let hasSpun = false;