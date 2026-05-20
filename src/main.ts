import * as THREE from "three";
import "./style.css";

type UpgradeKey = "speed" | "cargo" | "magnet" | "refinery";
type NodeKind = "main" | "energy" | "metal" | "refinery" | "crafting";
type EquipmentSlot = "core" | "pads" | "weapon";
type EnemyRole = "melee" | "ranged" | "logi";

type Profile = {
  credits: number;
  craftParts: number;
  storedEnergy: number;
  storedMetal: number;
  totalRuns: number;
  bestRunCredits: number;
  lifetimeScrap: number;
  lifetimeRefined: number;
  lifetimeKills: number;
  equipment: Record<EquipmentSlot, number>;
  upgrades: Record<UpgradeKey, number>;
};

type Orb = {
  mesh: THREE.Mesh;
  value: number;
  collected: boolean;
  bobOffset: number;
};

type Hazard = {
  mesh: THREE.Mesh;
  column: THREE.Mesh;
  radius: number;
  damagePerSecond: number;
};

type Enemy = {
  mesh: THREE.Group;
  role: EnemyRole;
  label: HTMLDivElement;
  targetRing: THREE.Mesh;
  hp: number;
  maxHp: number;
  speed: number;
  attackCooldown: number;
  specialCooldown: number;
  alive: boolean;
};

type Projectile = {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  life: number;
  damage: number;
  source: "player" | "enemy";
};

type ProducedPart = {
  mesh: THREE.Mesh;
  collected: boolean;
};

type NetworkNode = {
  id: string;
  kind: NodeKind;
  label: string;
  mesh: THREE.Group;
  labelElement: HTMLDivElement;
  radius: number;
  connected: boolean;
};

type Cable = {
  from: NetworkNode;
  to: NetworkNode;
  mesh: THREE.Mesh;
};

const GAME_VERSION = "network-builder-v9-hud-guide";
const RUN_LENGTH_SECONDS = 15 * 60;
const ARENA_HALF_SIZE = 260;
const SAFE_ZONE_RADIUS = 82;
const ORB_COUNT = 150;
const HAZARD_COUNT = 10;
const ENEMY_COUNT = 12;
const PROFILE_KEY = "scrapline-runner-profile-v2";

const upgradeConfig: Record<
  UpgradeKey,
  { label: string; baseCost: number; max: number; effect: string }
> = {
  speed: {
    label: "Pad Overdrive",
    baseCost: 2,
    max: 10,
    effect: "Top speed and acceleration",
  },
  cargo: {
    label: "Containment Bay",
    baseCost: 2,
    max: 10,
    effect: "More green fire energy before refining",
  },
  magnet: {
    label: "Orb Lattice",
    baseCost: 3,
    max: 10,
    effect: "Wider green fire pickup radius",
  },
  refinery: {
    label: "Crafting Reactor",
    baseCost: 3,
    max: 10,
    effect: "Better credit yield and machine output",
  },
};

const defaultProfile = (): Profile => ({
  credits: 0,
  craftParts: 0,
  storedEnergy: 0,
  storedMetal: 0,
  totalRuns: 0,
  bestRunCredits: 0,
  lifetimeScrap: 0,
  lifetimeRefined: 0,
  lifetimeKills: 0,
  equipment: {
    core: 1,
    pads: 1,
    weapon: 1,
  },
  upgrades: {
    speed: 0,
    cargo: 0,
    magnet: 0,
    refinery: 0,
  },
});

const canvas = document.querySelector<HTMLCanvasElement>("#game");
if (!canvas) {
  throw new Error("Missing #game canvas");
}

const hud = {
  time: mustElement("#time"),
  worldLabels: mustElement("#worldLabels"),
  cargo: mustElement("#cargo"),
  health: mustElement("#health"),
  parts: mustElement("#parts"),
  baseEnergy: mustElement("#baseEnergy"),
  baseMetal: mustElement("#baseMetal"),
  runCredits: mustElement("#runCredits"),
  runScrap: mustElement("#runScrap"),
  kills: mustElement("#kills"),
  machineStatus: mustElement("#machineStatus"),
  targetStatus: mustElement("#targetStatus"),
  objectiveText: mustElement("#objectiveText"),
  credits: mustElement("#credits"),
  craftParts: mustElement("#craftParts"),
  buildVersion: mustElement("#buildVersion"),
  message: mustElement("#message"),
  summary: mustElement("#summary"),
  summaryTitle: mustElement("#summaryTitle"),
  summaryText: mustElement("#summaryText"),
  restart: mustElement<HTMLButtonElement>("#restart"),
  connectCable: mustElement<HTMLButtonElement>("#connectCable"),
  craftPart: mustElement<HTMLButtonElement>("#craftPart"),
  openMenu: mustElement<HTMLButtonElement>("#openMenu"),
  minimap: mustElement<HTMLCanvasElement>("#minimap"),
  baseMenu: mustElement("#baseMenu"),
  launchRun: mustElement<HTMLButtonElement>("#launchRun"),
  menuCraft: mustElement<HTMLButtonElement>("#menuCraft"),
  closeMenu: mustElement<HTMLButtonElement>("#closeMenu"),
  menuEnergy: mustElement("#menuEnergy"),
  menuMetal: mustElement("#menuMetal"),
  menuParts: mustElement("#menuParts"),
  menuEquipment: mustElement("#menuEquipment"),
  tutorial: mustElement("#tutorial"),
  tutorialText: mustElement("#tutorialText"),
  nextTutorial: mustElement<HTMLButtonElement>("#nextTutorial"),
  skipTutorial: mustElement<HTMLButtonElement>("#skipTutorial"),
  closeTutorialCard: mustElement<HTMLButtonElement>("#closeTutorialCard"),
  guideArrow: mustElement("#guideArrow"),
  actionBasic: mustElement<HTMLButtonElement>("#actionBasic"),
  actionOne: mustElement<HTMLButtonElement>("#actionOne"),
  actionTwo: mustElement<HTMLButtonElement>("#actionTwo"),
  actionThree: mustElement<HTMLButtonElement>("#actionThree"),
  actionFour: mustElement<HTMLButtonElement>("#actionFour"),
  actionFive: mustElement<HTMLButtonElement>("#actionFive"),
};

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
renderer.shadowMap.enabled = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x03050b);
scene.fog = new THREE.FogExp2(0x050812, 0.012);

const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 420);
const clock = new THREE.Clock();
const keys = new Set<string>();
const profile = loadProfile();

const orbs: Orb[] = [];
const hazards: Hazard[] = [];
const enemies: Enemy[] = [];
const projectiles: Projectile[] = [];
const producedParts: ProducedPart[] = [];
const networkNodes: NetworkNode[] = [];
const cables: Cable[] = [];
const tempVector = new THREE.Vector3();
const tempVector2 = new THREE.Vector3();
const sharedOrbGeometry = new THREE.SphereGeometry(0.52, 10, 8);
const sharedRareOrbGeometry = new THREE.SphereGeometry(0.72, 12, 10);
const sharedOrbMaterial = new THREE.MeshBasicMaterial({ color: 0x39ff9d });
const sharedRareOrbMaterial = new THREE.MeshBasicMaterial({ color: 0xcaff79 });
let hudUpdateCooldown = 0;
let lastUpgradeRenderKey = "";
let minimapUpdateCooldown = 0;
let selectedEnemyIndex = -1;
let menuOpen = true;
let tutorialVisible = true;
let tutorialStep = 0;
let guideMuted = false;
let objectiveText = "Launch from the base menu, then wire the safe center network.";

const cableDrag: {
  from: NetworkNode | null;
  preview: THREE.Mesh | null;
} = {
  from: null,
  preview: null,
};

const player = {
  mesh: createNebuchadnezzarCraft(),
  velocity: new THREE.Vector3(),
  heading: 0,
  cargo: 0,
  runCredits: 0,
  runScrap: 0,
  runParts: 0,
  kills: 0,
  health: 100,
  timeLeft: RUN_LENGTH_SECONDS,
  active: true,
  basicAttackCooldown: 0,
  specialCooldown: 0,
  specialCooldowns: [0, 0, 0, 0, 0],
};

declare global {
  interface Window {
    SCRAPLINE_DEBUG?: () => Record<string, unknown>;
  }
}

const refinery = createMachine("refinery", 0x18ff98);
const fabricator = createMachine("fabricator", 0xa855ff);
const craftingStation = createMachine("crafting", 0x30a6ff);
const extractor = createExtractor();

refinery.position.set(-38, 0.2, -48);
fabricator.position.set(0, 0.2, -62);
craftingStation.position.set(38, 0.2, -48);
extractor.position.set(0, 0.1, 54);

scene.add(player.mesh);
scene.add(refinery);
scene.add(fabricator);
scene.add(craftingStation);
scene.add(extractor);

const automation = {
  connected: false,
  storedEnergy: 0,
  productionProgress: 0,
};

setupLighting();
createArena();
createStarterNetwork();
applyEquipmentAppearance();
spawnOrbs();
spawnHazards();
spawnEnemies();
wireUi();
installDebugHooks();
updateTutorial();
resize();
updateHud();
renderer.setAnimationLoop(tick);

if (import.meta.hot) {
  import.meta.hot.accept(() => {
    window.location.reload();
  });
  import.meta.hot.dispose(() => {
    renderer.setAnimationLoop(null);
    renderer.dispose();
    window.removeEventListener("resize", resize);
  });
}

window.addEventListener("resize", resize);
window.addEventListener("keydown", (event) => {
  keys.add(event.code);
  if (event.code === "Tab") {
    event.preventDefault();
    cycleTarget(event.shiftKey ? -1 : 1);
  }
  if (event.code === "KeyM") {
    setMenuOpen(!menuOpen);
  }
  if (event.code === "Escape" && tutorialVisible) {
    setTutorialVisible(false);
  }
  if (event.code === "KeyR" && !player.active) {
    startRun();
  }
  if (event.code === "KeyQ" && player.active) {
    fireBasicAttack();
  }
  if (/^Digit[1-5]$/.test(event.code) && player.active) {
    fireSpecialAttack(Number(event.code.replace("Digit", "")) - 1);
  }
  if (event.code === "KeyE" && player.active) {
    interact();
  }
});
window.addEventListener("keyup", (event) => keys.delete(event.code));

function tick() {
  const dt = Math.min(clock.getDelta(), 0.033);

  if (player.active && !menuOpen) {
    updateRun(dt);
  }

  updateCamera(dt);
  animateWorld(dt);
  updateWorldLabels();
  renderer.render(scene, camera);
}

function updateRun(dt: number) {
  player.timeLeft = Math.max(0, player.timeLeft - dt);
  player.basicAttackCooldown = Math.max(0, player.basicAttackCooldown - dt);
  player.specialCooldown = Math.max(0, player.specialCooldown - dt);
  player.specialCooldowns = player.specialCooldowns.map((cooldown) =>
    Math.max(0, cooldown - dt),
  );

  updatePlayer(dt);
  collectNearbyOrbs();
  collectProducedParts();
  depositCargoIfNearRefinery();
  updateAutomation(dt);
  updateHazards(dt);
  updateEnemies(dt);
  updateProjectiles(dt);
  updateCablePreview();
  updateNetworkProduction(dt);
  hudUpdateCooldown -= dt;
  if (hudUpdateCooldown <= 0) {
    hudUpdateCooldown = 0.12;
    updateHud();
  }
  minimapUpdateCooldown -= dt;
  if (minimapUpdateCooldown <= 0) {
    minimapUpdateCooldown = 0.18;
    updateMinimap();
  }

  if (player.health <= 0) {
    endRun("Craft destroyed", 0.55);
  } else if (player.timeLeft <= 0) {
    endRun("Run complete", 1);
  }
}

function updatePlayer(dt: number) {
  const forwardInput =
    getInput("KeyW", "ArrowUp") - getInput("KeyS", "ArrowDown");
  const turnInput =
    getInput("KeyA", "ArrowLeft") - getInput("KeyD", "ArrowRight");
  const boostInput = keys.has("ShiftLeft") || keys.has("ShiftRight");
  const speedLevel = profile.upgrades.speed;
  const maxSpeed = 22 + speedLevel * 1.45 + (boostInput ? 10 : 0);
  const acceleration = 54 + speedLevel * 3.5 + (boostInput ? 18 : 0);
  const turnRate = 4.2 + speedLevel * 0.07;

  player.heading += turnInput * turnRate * dt;

  const forward = getForwardVector(player.heading);

  if (forwardInput !== 0) {
    player.velocity.addScaledVector(forward, forwardInput * acceleration * dt);
  }

  const planarSpeed = Math.hypot(player.velocity.x, player.velocity.z);
  if (planarSpeed > maxSpeed) {
    player.velocity.x = (player.velocity.x / planarSpeed) * maxSpeed;
    player.velocity.z = (player.velocity.z / planarSpeed) * maxSpeed;
  }

  const drag = forwardInput === 0 ? 5.8 : 2.55;
  player.velocity.multiplyScalar(Math.max(0, 1 - drag * dt));
  player.mesh.position.addScaledVector(player.velocity, dt);
  player.mesh.position.x = THREE.MathUtils.clamp(
    player.mesh.position.x,
    -ARENA_HALF_SIZE,
    ARENA_HALF_SIZE,
  );
  player.mesh.position.z = THREE.MathUtils.clamp(
    player.mesh.position.z,
    -ARENA_HALF_SIZE,
    ARENA_HALF_SIZE,
  );
  player.mesh.rotation.y = player.heading;
  player.mesh.position.y = 1.15 + Math.sin(performance.now() * 0.008) * 0.08;
}

function collectNearbyOrbs() {
  const pickupRadius = 2.15 + profile.upgrades.magnet * 0.34;
  const cargoCap = getCargoCap();

  for (const orb of orbs) {
    if (orb.collected || player.cargo >= cargoCap) {
      continue;
    }

    const distance = orb.mesh.position.distanceTo(player.mesh.position);
    if (distance <= pickupRadius) {
      orb.collected = true;
      orb.mesh.visible = false;
      player.cargo += orb.value;
      player.runScrap += orb.value;
      showMessage("Green fire contained", "Refine it or feed the machine network.");
    }
  }
}

function collectProducedParts() {
  for (const part of producedParts) {
    if (part.collected) {
      continue;
    }

    if (part.mesh.position.distanceTo(player.mesh.position) < 2.4) {
      part.collected = true;
      part.mesh.visible = false;
      player.runParts += 1;
      profile.craftParts += 1;
      saveProfile();
      showMessage("Hover part recovered", "Spend crafted parts on permanent hovercraft upgrades.");
    }
  }
}

function depositCargoIfNearRefinery() {
  if (player.cargo <= 0 || refinery.position.distanceTo(player.mesh.position) > 5.4) {
    return;
  }

  const valueMultiplier = 4.5 + profile.upgrades.refinery * 0.85;
  const credits = Math.round(player.cargo * valueMultiplier);
  const energyToMachines = player.cargo;
  player.runCredits += credits;
  automation.storedEnergy += energyToMachines;
  profile.storedEnergy += energyToMachines;
  saveProfile();
  player.cargo = 0;
  pulseMachine(refinery);
  showMessage("Green fire refined", `${credits} credits banked. ${energyToMachines} energy routed to the field network.`);
}

function updateAutomation(dt: number) {
  if (!automation.connected || automation.storedEnergy <= 0) {
    return;
  }

  const rate = 0.85 + profile.upgrades.refinery * 0.12;
  automation.productionProgress += dt * rate;

  if (automation.productionProgress >= 1) {
    automation.productionProgress = 0;
    automation.storedEnergy -= 6;
    if (automation.storedEnergy >= 0) {
      spawnProducedPart();
      pulseMachine(fabricator);
      showMessage("Fabricator output", "A physical hover part rolled out of the cable-linked machine.");
    } else {
      automation.storedEnergy = 0;
    }
  }
}

function updateNetworkProduction(dt: number) {
  const energyNodes = networkNodes.filter((node) => node.kind === "energy" && node.connected).length;
  const metalNodes = networkNodes.filter((node) => node.kind === "metal" && node.connected).length;
  const refineryOnline = networkNodes.some((node) => node.kind === "refinery" && node.connected);
  const craftingOnline = networkNodes.some((node) => node.kind === "crafting" && node.connected);

  if (energyNodes > 0) {
    profile.storedEnergy += energyNodes * dt * 0.85;
  }
  if (metalNodes > 0 && profile.storedEnergy >= dt * 0.35) {
    profile.storedEnergy -= dt * 0.35;
    profile.storedMetal += metalNodes * dt * 0.48;
  }

  if (refineryOnline && craftingOnline && profile.storedEnergy >= 8 && profile.storedMetal >= 5) {
    automation.productionProgress += dt * 0.28;
    if (automation.productionProgress >= 1) {
      automation.productionProgress = 0;
      profile.storedEnergy -= 8;
      profile.storedMetal -= 5;
      spawnProducedPart();
      saveProfile();
      showMessage("Network crafted part", "Energy and metal flowed through the connected base network.");
    }
  }
}

function updateCablePreview() {
  if (!cableDrag.from || !cableDrag.preview) {
    return;
  }

  scene.remove(cableDrag.preview);
  cableDrag.preview.geometry.dispose();
  disposeMaterial(cableDrag.preview.material);
  cableDrag.preview = createCableMesh(cableDrag.from.mesh.position, player.mesh.position, 0x31ffbc, true);
  scene.add(cableDrag.preview);
}

function cancelCableDrag() {
  cableDrag.from = null;
  if (cableDrag.preview) {
    scene.remove(cableDrag.preview);
    cableDrag.preview.geometry.dispose();
    disposeMaterial(cableDrag.preview.material);
    cableDrag.preview = null;
  }
}

function updateHazards(dt: number) {
  for (const hazard of hazards) {
    hazard.mesh.rotation.y += dt * 0.55;
    hazard.mesh.rotation.z -= dt * 0.18;
    hazard.column.rotation.y -= dt * 0.22;
    const distance = hazard.mesh.position.distanceTo(player.mesh.position);
    if (distance < hazard.radius) {
      damagePlayer(hazard.damagePerSecond * dt);
    }
  }
}

function updateEnemies(dt: number) {
  for (const enemy of enemies) {
    if (!enemy.alive) {
      continue;
    }

    enemy.attackCooldown = Math.max(0, enemy.attackCooldown - dt);
    enemy.specialCooldown = Math.max(0, enemy.specialCooldown - dt);
    const toPlayer = tempVector.copy(player.mesh.position).sub(enemy.mesh.position);
    const distance = toPlayer.length();
    const selected = getSelectedEnemy() === enemy;
    enemy.targetRing.visible = selected;

    if (enemy.role === "logi") {
      updateLogiEnemy(enemy, dt);
      continue;
    }

    const engageRange = enemy.role === "ranged" ? 64 : 46;
    const desiredRange = enemy.role === "ranged" ? 28 : 2.8;

    if (distance < engageRange && distance > desiredRange) {
      toPlayer.normalize();
      enemy.mesh.position.addScaledVector(toPlayer, enemy.speed * dt);
      enemy.mesh.lookAt(player.mesh.position.x, enemy.mesh.position.y, player.mesh.position.z);
    } else {
      enemy.mesh.rotation.y += dt * 0.55;
    }

    if (enemy.role === "melee" && distance < 3.5) {
      damagePlayer(18 * dt);
    }

    if (enemy.role === "ranged" && distance < 58 && enemy.attackCooldown <= 0) {
      fireEnemyProjectile(enemy, 0xff2d6f, 18, 10);
      enemy.attackCooldown = 1.35 + Math.random() * 0.55;
    }
  }
}

function updateLogiEnemy(enemy: Enemy, dt: number) {
  const wounded = enemies.find(
    (candidate) =>
      candidate.alive &&
      candidate !== enemy &&
      candidate.hp < candidate.maxHp &&
      candidate.mesh.position.distanceTo(enemy.mesh.position) < 38,
  );

  if (wounded) {
    const toWounded = tempVector.copy(wounded.mesh.position).sub(enemy.mesh.position);
    const distance = toWounded.length();
    if (distance > 10) {
      enemy.mesh.position.addScaledVector(toWounded.normalize(), enemy.speed * dt);
    } else if (enemy.specialCooldown <= 0) {
      wounded.hp = Math.min(wounded.maxHp, wounded.hp + 18);
      enemy.specialCooldown = 3.8;
      pulseMachine(enemy.mesh);
    }
    enemy.mesh.lookAt(wounded.mesh.position.x, enemy.mesh.position.y, wounded.mesh.position.z);
    return;
  }

  const away = tempVector.copy(enemy.mesh.position).sub(player.mesh.position);
  const distance = away.length();
  if (distance < 34) {
    enemy.mesh.position.addScaledVector(away.normalize(), enemy.speed * dt);
  } else {
    enemy.mesh.rotation.y += dt * 0.35;
  }
}

function updateProjectiles(dt: number) {
  for (let index = projectiles.length - 1; index >= 0; index -= 1) {
    const projectile = projectiles[index];
    let removed = false;
    projectile.life -= dt;
    projectile.mesh.position.addScaledVector(projectile.velocity, dt);
    projectile.mesh.rotation.y += dt * 8;

    if (projectile.source === "player") {
      for (const enemy of enemies) {
        if (!enemy.alive) {
          continue;
        }
        if (enemy.mesh.position.distanceTo(projectile.mesh.position) < 1.8) {
          damageEnemy(enemy, projectile.damage);
          removeProjectile(index);
          removed = true;
          break;
        }
      }
    } else if (projectile.mesh.position.distanceTo(player.mesh.position) < 1.8) {
      damagePlayer(projectile.damage);
      removeProjectile(index);
      removed = true;
    }

    if (
      !removed &&
      (projectile.life <= 0 ||
        Math.abs(projectile.mesh.position.x) > ARENA_HALF_SIZE + 12 ||
        Math.abs(projectile.mesh.position.z) > ARENA_HALF_SIZE + 12)
    ) {
      removeProjectile(index);
    }
  }
}

function fireBasicAttack() {
  if (player.basicAttackCooldown > 0) {
    return;
  }

  const target = getSelectedEnemy() ?? findNearestEnemy(42);
  const direction = target
    ? tempVector.copy(target.mesh.position).sub(player.mesh.position).setY(0).normalize()
    : getForwardVector(player.heading);
  firePlayerProjectile(direction, 28, 16 + profile.equipment.weapon * 3, 0x31ffbc);
  player.basicAttackCooldown = Math.max(0.18, 0.58 - profile.equipment.weapon * 0.04);
}

function fireSpecialAttack(slot: number) {
  if (player.specialCooldowns[slot] > 0) {
    return;
  }

  const target = getSelectedEnemy();
  const direction = target
    ? tempVector.copy(target.mesh.position).sub(player.mesh.position).setY(0).normalize()
    : getForwardVector(player.heading);
  const colors = [0xffffff, 0xff2d6f, 0xa855ff, 0x39ff9d, 0xf6d05f];
  const damages = [42, 30, 24, 18, 60];
  const speeds = [40, 30, 24, 34, 22];
  firePlayerProjectile(direction, speeds[slot], damages[slot], colors[slot], slot === 4 ? 1.2 : 0.82);
  player.specialCooldowns[slot] = 5.5 + slot * 1.2;
  showMessage(`Special ${slot + 1}`, "Ability fired. Use Tab to choose targets.");
}

function firePlayerProjectile(
  direction: THREE.Vector3,
  speed: number,
  damage: number,
  color: number,
  scale = 0.62,
) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(scale, 16, 16),
    new THREE.MeshBasicMaterial({ color }),
  );
  mesh.position.copy(player.mesh.position).addScaledVector(direction, 2.6);
  mesh.position.y = 1.4;
  scene.add(mesh);
  projectiles.push({
    mesh,
    velocity: direction.clone().multiplyScalar(speed),
    life: 1.8,
    damage,
    source: "player",
  });
}

function fireEnemyProjectile(
  enemy: Enemy,
  color: number,
  speed: number,
  damage: number,
) {
  const direction = tempVector
    .copy(player.mesh.position)
    .sub(enemy.mesh.position)
    .setY(0)
    .normalize();
  const mesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.56, 0),
    new THREE.MeshBasicMaterial({ color }),
  );
  mesh.position.copy(enemy.mesh.position).addScaledVector(direction, 1.8);
  mesh.position.y = 1.4;
  scene.add(mesh);
  projectiles.push({
    mesh,
    velocity: direction.clone().multiplyScalar(speed),
    life: 3.2,
    damage,
    source: "enemy",
  });
}

function damageEnemy(enemy: Enemy, damage: number) {
  enemy.hp -= damage;
  enemy.mesh.scale.setScalar(1.08);
  window.setTimeout(() => enemy.mesh.scale.setScalar(1), 90);

  if (enemy.hp <= 0) {
    enemy.alive = false;
    enemy.mesh.visible = false;
    player.kills += 1;
    player.runCredits += 35;
    showMessage("Demonic unit shattered", "Auto-attacks will retarget the next threat.");
  }
}

function damagePlayer(amount: number) {
  player.health = Math.max(0, player.health - amount);
}

function removeProjectile(index: number) {
  const [projectile] = projectiles.splice(index, 1);
  scene.remove(projectile.mesh);
  projectile.mesh.geometry.dispose();
  disposeMaterial(projectile.mesh.material);
}

function findNearestEnemy(range: number) {
  let nearest: Enemy | undefined;
  let nearestDistance = range;

  for (const enemy of enemies) {
    if (!enemy.alive) {
      continue;
    }
    const distance = enemy.mesh.position.distanceTo(player.mesh.position);
    if (distance < nearestDistance) {
      nearest = enemy;
      nearestDistance = distance;
    }
  }

  return nearest;
}

function getTargetCandidates() {
  const forward = getForwardVector(player.heading);
  const coneCos = Math.cos(THREE.MathUtils.degToRad(70));
  const inCone = enemies
    .filter((enemy) => enemy.alive)
    .map((enemy) => {
      const offset = tempVector.copy(enemy.mesh.position).sub(player.mesh.position).setY(0);
      const distance = offset.length();
      const dot = distance > 0 ? offset.normalize().dot(forward) : 1;
      return { enemy, distance, dot };
    })
    .filter((entry) => entry.distance < 110 && entry.dot >= coneCos)
    .sort((a, b) => a.distance - b.distance)
    .map((entry) => entry.enemy);

  if (inCone.length > 0) {
    return inCone;
  }

  return enemies
    .filter((enemy) => enemy.alive)
    .map((enemy) => ({
      enemy,
      distance: enemy.mesh.position.distanceTo(player.mesh.position),
    }))
    .filter((entry) => entry.distance < 130)
    .sort((a, b) => a.distance - b.distance)
    .map((entry) => entry.enemy);
}

function getSelectedEnemy() {
  const alive = getTargetCandidates();
  if (alive.length === 0) {
    selectedEnemyIndex = -1;
    return undefined;
  }

  if (selectedEnemyIndex < 0 || selectedEnemyIndex >= alive.length) {
    selectedEnemyIndex = 0;
  }
  return alive[selectedEnemyIndex];
}

function cycleTarget(direction: 1 | -1) {
  const alive = getTargetCandidates();
  if (alive.length === 0) {
    selectedEnemyIndex = -1;
    showMessage("No hostile target", "Explore outward to find enemies.");
    updateHud();
    return;
  }

  selectedEnemyIndex =
    selectedEnemyIndex < 0
      ? 0
      : (selectedEnemyIndex + direction + alive.length) % alive.length;
  const target = alive[selectedEnemyIndex];
  const distance = Math.round(target.mesh.position.distanceTo(player.mesh.position));
  showMessage("Target locked", `Hostile ${selectedEnemyIndex + 1} at ${distance}m.`);
  updateHud();
}

function interact() {
  if (menuOpen) {
    setMenuOpen(false);
    return;
  }

  if (extractor.position.distanceTo(player.mesh.position) < 6) {
    setMenuOpen(true);
    return;
  }

  const nearbyNode = findNearbyNode(7.5);
  if (nearbyNode) {
    handleCableInteraction(nearbyNode);
    return;
  }

  showMessage("No socket in range", "Hover close to a node socket and press E to start or finish a cable.");
}

function connectCable() {
  const nearbyNode = findNearbyNode(8.5);
  if (!nearbyNode) {
    showMessage("No socket in range", "Move next to a node and press E or use this button to start a cable drag.");
    return;
  }
  handleCableInteraction(nearbyNode);
}

function handleCableInteraction(node: NetworkNode) {
  if (!cableDrag.from) {
    cableDrag.from = node;
    cableDrag.preview = createCableMesh(node.mesh.position, player.mesh.position, 0x31ffbc, true);
    scene.add(cableDrag.preview);
    objectiveText = `Dragging from ${node.label}. Fly to another socket and press E to connect.`;
    showMessage("Cable dragging", objectiveText);
    updateHud();
    return;
  }

  if (cableDrag.from.id === node.id) {
    cancelCableDrag();
    showMessage("Cable cancelled", "Started and ended on the same socket.");
    updateHud();
    return;
  }

  if (hasCable(cableDrag.from, node)) {
    cancelCableDrag();
    showMessage("Cable already exists", `${cableDrag.from.label} is already linked to ${node.label}.`);
    updateHud();
    return;
  }

  const mesh = createCableMesh(cableDrag.from.mesh.position, node.mesh.position, 0x31ffbc);
  scene.add(mesh);
  const newCable = { from: cableDrag.from, to: node, mesh };
  cables.push(newCable);
  pulseMachine(cableDrag.from.mesh);
  pulseMachine(node.mesh);
  cancelCableDrag();
  recomputeNetwork();
  refreshGuidedTutorial();
  objectiveText = getNextObjective();
  showMessage("Cable connected", `${newCable.from.label} linked into ${node.label}.`);
  updateHud();
}

function craftUpgradePart() {
  if (craftingStation.position.distanceTo(player.mesh.position) > 5.2) {
    showMessage("Crafting station out of range", "Park at the cyan crafting station to build upgrades.");
    return;
  }

  if (profile.craftParts <= 0) {
    showMessage("No hover parts available", "Connect machines and collect produced parts first.");
    return;
  }

  const firstAvailable = (Object.keys(upgradeConfig) as UpgradeKey[]).find(
    (key) => profile.upgrades[key] < upgradeConfig[key].max,
  );
  if (!firstAvailable) {
    showMessage("All systems maxed", "The prototype upgrade tree is complete.");
    return;
  }

  profile.craftParts -= 1;
  profile.upgrades[firstAvailable] += 1;
  saveProfile();
  pulseMachine(craftingStation);
  showMessage("Upgrade crafted", `${upgradeConfig[firstAvailable].label} upgraded with a physical hover part.`);
  updateHud();
}

function buyUpgrade(key: UpgradeKey) {
  const config = upgradeConfig[key];
  const level = profile.upgrades[key];
  const cost = getUpgradeCost(key);

  if (level >= config.max || profile.craftParts < cost) {
    return;
  }

  profile.craftParts -= cost;
  profile.upgrades[key] += 1;
  saveProfile();
  showMessage("Upgrade installed", `${config.label} is now level ${profile.upgrades[key]}.`);
  updateHud();
}

function endRun(title: string, rewardMultiplier: number) {
  if (!player.active) {
    return;
  }

  player.active = false;
  player.cargo = 0;
  const bankedCredits = Math.round(player.runCredits * rewardMultiplier);
  profile.credits += bankedCredits;
  profile.totalRuns += 1;
  profile.bestRunCredits = Math.max(profile.bestRunCredits, bankedCredits);
  profile.lifetimeScrap += player.runScrap;
  profile.lifetimeRefined += bankedCredits;
  profile.lifetimeKills += player.kills;
  saveProfile();

  hud.summary.classList.remove("hidden");
  hud.summaryTitle.textContent = `${formatNumber(bankedCredits)} Credits`;
  hud.summaryText.textContent = `${title}. Harvested ${formatNumber(
    player.runScrap,
  )} green fire, destroyed ${formatNumber(player.kills)} enemies, recovered ${formatNumber(
    player.runParts,
  )} hover parts.`;
  showMessage(title, "Craft upgrades, then launch another field run.");
  updateHud();
}

function startRun() {
  clearRunEntities();
  player.mesh.position.set(0, 1.15, 42);
  player.velocity.set(0, 0, 0);
  player.heading = Math.PI;
  player.cargo = 0;
  player.runCredits = 0;
  player.runScrap = 0;
  player.runParts = 0;
  player.kills = 0;
  player.health = 100;
  player.timeLeft = RUN_LENGTH_SECONDS;
  player.active = true;
  player.basicAttackCooldown = 0;
  player.specialCooldown = 0;
  player.specialCooldowns = [0, 0, 0, 0, 0];
  automation.connected = false;
  automation.storedEnergy = 0;
  automation.productionProgress = 0;
  selectedEnemyIndex = -1;
  cancelCableDrag();
  hud.summary.classList.add("hidden");
  setMenuOpen(false);
  spawnOrbs();
  spawnHazards();
  spawnEnemies();
  showMessage("Field run started", "Harvest orbs, connect machines, fight only when you must, and extract when ready.");
  updateHud();
}

function updateHud() {
  hud.time.textContent = formatTime(player.timeLeft);
  hud.cargo.textContent = `${formatNumber(player.cargo)} / ${formatNumber(getCargoCap())}`;
  hud.health.textContent = `${Math.ceil(player.health)}%`;
  hud.parts.textContent = formatNumber(player.runParts);
  hud.baseEnergy.textContent = formatNumber(profile.storedEnergy);
  hud.baseMetal.textContent = formatNumber(profile.storedMetal);
  hud.runCredits.textContent = formatNumber(player.runCredits);
  hud.runScrap.textContent = formatNumber(player.runScrap);
  hud.kills.textContent = formatNumber(player.kills);
  const connectedNodes = networkNodes.filter((node) => node.connected).length;
  hud.machineStatus.textContent = cableDrag.from
    ? `Dragging ${cableDrag.from.label}`
    : `${connectedNodes}/${networkNodes.length} nodes`;
  const target = getSelectedEnemy();
  hud.targetStatus.textContent = target
    ? `${target.role} ${Math.ceil(target.hp)}/${Math.ceil(target.maxHp)}`
    : "None";
  hud.actionBasic.disabled = player.basicAttackCooldown > 0;
  [hud.actionOne, hud.actionTwo, hud.actionThree, hud.actionFour, hud.actionFive].forEach(
    (button, index) => {
      button.disabled = player.specialCooldowns[index] > 0;
      const label = button.querySelector("span");
      if (label) {
        const cooldown = player.specialCooldowns[index];
        label.textContent = cooldown > 0 ? `${cooldown.toFixed(0)}s` : ["Lance", "Burst", "Snare", "Surge", "Nova"][index];
      }
    },
  );
  hud.objectiveText.textContent = cableDrag.from
    ? `Cable in hand: ${cableDrag.from.label}. Press E near another socket.`
    : getContextObjective();
  hud.credits.textContent = formatNumber(profile.credits);
  hud.craftParts.textContent = formatNumber(profile.craftParts);
  hud.connectCable.disabled = false;
  hud.craftPart.disabled = profile.craftParts <= 0;
  hud.menuEnergy.textContent = formatNumber(profile.storedEnergy);
  hud.menuMetal.textContent = formatNumber(profile.storedMetal);
  hud.menuParts.textContent = formatNumber(profile.craftParts);
  hud.menuEquipment.textContent = `Core ${profile.equipment.core} / Pads ${profile.equipment.pads} / Arc ${profile.equipment.weapon}`;

  lastUpgradeRenderKey = `${profile.craftParts}:${profile.upgrades.speed}:${profile.upgrades.cargo}:${profile.upgrades.magnet}:${profile.upgrades.refinery}`;
}

function installDebugHooks() {
  hud.buildVersion.textContent = GAME_VERSION;
  window.SCRAPLINE_DEBUG = () => {
    const debugState = {
      version: GAME_VERSION,
      runLengthSeconds: RUN_LENGTH_SECONDS,
      arenaHalfSize: ARENA_HALF_SIZE,
      orbCount: orbs.length,
      visibleOrbs: orbs.filter((orb) => !orb.collected).length,
      hazardCount: hazards.length,
      enemyCount: enemies.length,
      aliveEnemies: enemies.filter((enemy) => enemy.alive).length,
      producedParts: producedParts.length,
      projectiles: projectiles.length,
      networkNodes: networkNodes.map((node) => ({
        id: node.id,
        kind: node.kind,
        connected: node.connected,
        x: Math.round(node.mesh.position.x),
        z: Math.round(node.mesh.position.z),
      })),
      cables: cables.length,
      automation: { ...automation },
      player: {
        position: {
          x: Math.round(player.mesh.position.x),
          y: Math.round(player.mesh.position.y),
          z: Math.round(player.mesh.position.z),
        },
        health: Math.round(player.health),
        cargo: player.cargo,
        runCredits: player.runCredits,
        runScrap: player.runScrap,
        runParts: player.runParts,
        kills: player.kills,
        active: player.active,
      },
      profile,
    };
    console.table(debugState.player);
    console.log("[Scrapline debug]", debugState);
    return debugState;
  };

  console.info(`[Scrapline] loaded ${GAME_VERSION}`);
    console.info("[Scrapline] Expected features: safe central tutorial zone, node wiring objectives, minimap safe radius, enemies outside center, Q basic attack, 1-5 specials.");
  console.info("[Scrapline] Run window.SCRAPLINE_DEBUG() and paste the output if the scene looks stale.");
}

function updateMinimap() {
  const context = hud.minimap.getContext("2d");
  if (!context) {
    return;
  }

  const size = hud.minimap.width;
  const half = size / 2;
  const scale = half / ARENA_HALF_SIZE;
  context.clearRect(0, 0, size, size);
  context.fillStyle = "rgba(1, 4, 10, 0.92)";
  context.fillRect(0, 0, size, size);

  context.strokeStyle = "rgba(49, 255, 188, 0.18)";
  context.lineWidth = 1;
  for (let ring = 40; ring <= ARENA_HALF_SIZE; ring += 40) {
    context.beginPath();
    context.arc(half, half, ring * scale, 0, Math.PI * 2);
    context.stroke();
  }

  context.fillStyle = "rgba(49, 255, 188, 0.08)";
  context.beginPath();
  context.arc(half, half, SAFE_ZONE_RADIUS * scale, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(49, 255, 188, 0.42)";
  context.stroke();

  for (const cable of cables) {
    context.strokeStyle = "rgba(49, 255, 188, 0.76)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(half + cable.from.mesh.position.x * scale, half + cable.from.mesh.position.z * scale);
    context.lineTo(half + cable.to.mesh.position.x * scale, half + cable.to.mesh.position.z * scale);
    context.stroke();
  }

  for (const node of networkNodes) {
    context.fillStyle = node.connected
      ? node.kind === "metal"
        ? "#b8c7d9"
        : "#39ff9d"
      : "rgba(255,255,255,0.35)";
    context.beginPath();
    context.arc(
      half + node.mesh.position.x * scale,
      half + node.mesh.position.z * scale,
      node.kind === "main" ? 5 : 3,
      0,
      Math.PI * 2,
    );
    context.fill();
  }

  context.fillStyle = "#ff2d6f";
  for (const enemy of enemies) {
    if (!enemy.alive) {
      continue;
    }
    context.fillRect(
      half + enemy.mesh.position.x * scale - 2,
      half + enemy.mesh.position.z * scale - 2,
      4,
      4,
    );
  }

  context.fillStyle = "#ffffff";
  context.beginPath();
  context.arc(
    half + player.mesh.position.x * scale,
    half + player.mesh.position.z * scale,
    4,
    0,
    Math.PI * 2,
  );
  context.fill();
}

function setMenuOpen(open: boolean) {
  menuOpen = open;
  hud.baseMenu.classList.toggle("hidden", !open);
  if (open) {
    player.velocity.set(0, 0, 0);
  }
  objectiveText = open
    ? "Use the base menu to launch, craft, or review stored resources."
    : getNextObjective();
  if (!open) {
    refreshGuidedTutorial();
  }
  updateHud();
}

function advanceTutorial() {
  setTutorialVisible(false);
}

function muteGuide() {
  guideMuted = true;
  setTutorialVisible(false);
  hud.guideArrow.classList.add("hidden");
  objectiveText = "Guide muted. Use E near sockets to drag cables, M for menu, Tab/Q/1-5 for combat.";
  updateHud();
}

function refreshGuidedTutorial() {
  const step = getGuidedStep();
  tutorialStep = step.index;
  if (!guideMuted && !menuOpen && !tutorialVisible && !step.done) {
    setTutorialVisible(true);
  }
  updateTutorial();
}

function setTutorialVisible(visible: boolean) {
  tutorialVisible = visible && !guideMuted;
  hud.tutorial.classList.toggle("hidden", !visible);
}

function updateTutorial() {
  const step = getGuidedStep();
  hud.tutorialText.textContent = step.text;
  hud.nextTutorial.textContent = "Got it";
  setTutorialVisible(tutorialVisible);
}

function getContextObjective() {
  if (!guideMuted) {
    const guided = getGuidedStep();
    if (!guided.done) {
      return guided.text;
    }
  }

  const nearbyNode = findNearbyNode(8.5);
  if (nearbyNode) {
    return `Near ${nearbyNode.label}. Press E to start or finish a cable.`;
  }
  return getNextObjective();
}

function getGuidedStep() {
  const steps = [
    {
      index: 0,
      nodeId: "starter-energy",
      done: isNodeConnected("starter-energy"),
      text: "Tutorial: connect Main Node to Energy Node. Press E at Main Node, fly to Energy Node, press E again.",
    },
    {
      index: 1,
      nodeId: "starter-metal",
      done: isNodeConnected("starter-metal"),
      text: "Now connect Main Node to Metal Extractor. Metal production needs energy from your network.",
    },
    {
      index: 2,
      nodeId: "refinery",
      done: isNodeConnected("refinery"),
      text: "Connect the Refinery so carried green fire can become stored base energy.",
    },
    {
      index: 3,
      nodeId: "crafting",
      done: isNodeConnected("crafting"),
      text: "Connect Crafting Station. Energy plus metal can now become parts and gear.",
    },
    {
      index: 4,
      nodeId: undefined,
      done: profile.storedEnergy >= 18 && profile.storedMetal >= 12,
      text: "Let connected nodes generate resources. When you have 18 energy and 12 metal, open the menu and craft gear.",
    },
  ];
  return steps.find((step) => !step.done) ?? {
    index: 5,
    nodeId: undefined,
    done: true,
    text: "Tutorial complete. Explore outward for richer nodes and enemies.",
  };
}

function getGuidedNode() {
  const step = getGuidedStep();
  if (cableDrag.from) {
    return step.nodeId
      ? networkNodes.find((node) => node.id === step.nodeId)
      : undefined;
  }
  return networkNodes.find((node) => node.id === "main-core");
}

function isNodeConnected(id: string) {
  return networkNodes.find((node) => node.id === id)?.connected ?? false;
}

function getNextObjective() {
  const required: Array<[string, string]> = [
    ["starter-energy", "Connect Main Node to Energy Node."],
    ["starter-metal", "Connect Main Node to Metal Extractor."],
    ["refinery", "Connect Main Node to Refinery."],
    ["crafting", "Connect Main Node to Crafting Station."],
  ];

  for (const [nodeId, text] of required) {
    const node = networkNodes.find((entry) => entry.id === nodeId);
    if (node && !node.connected) {
      return text;
    }
  }

  if (profile.storedEnergy < 18 || profile.storedMetal < 12) {
    return "Network online. Let energy and metal build up, then craft in the base menu.";
  }

  return "Craft equipment in the base menu, then explore outward for richer nodes and enemies.";
}

function updateCamera(dt: number) {
  const behind = new THREE.Vector3(
    -Math.sin(player.heading) * 17,
    10.5,
    -Math.cos(player.heading) * 17,
  );
  const desiredPosition = tempVector.copy(player.mesh.position).add(behind);
  camera.position.lerp(desiredPosition, 1 - Math.pow(0.001, dt));

  const lookTarget = tempVector2.copy(player.mesh.position);
  lookTarget.y += 1.5;
  camera.lookAt(lookTarget);
}

function updateWorldLabels() {
  for (const node of networkNodes) {
    updateLabelPosition(node.labelElement, node.mesh.position, 7.5, true);
  }

  for (const enemy of enemies) {
    enemy.targetRing.position.x = enemy.mesh.position.x;
    enemy.targetRing.position.z = enemy.mesh.position.z;
    const selected = getSelectedEnemy() === enemy;
    enemy.label.classList.toggle("targeted", selected);
    enemy.label.style.display = enemy.alive && selected ? "block" : "none";
    if (enemy.alive && selected) {
      updateLabelPosition(enemy.label, enemy.mesh.position, 4.2, true);
    }
  }

  updateGuideArrow();
}

function updateLabelPosition(
  element: HTMLElement,
  worldPosition: THREE.Vector3,
  yOffset: number,
  visible: boolean,
) {
  if (!visible) {
    element.style.display = "none";
    return;
  }

  const projected = tempVector2
    .copy(worldPosition)
    .add(new THREE.Vector3(0, yOffset, 0))
    .project(camera);
  const onScreen =
    projected.z < 1 &&
    projected.x > -1.2 &&
    projected.x < 1.2 &&
    projected.y > -1.2 &&
    projected.y < 1.2;

  element.style.display = onScreen ? "block" : "none";
  if (!onScreen) {
    return;
  }

  element.style.left = `${((projected.x + 1) / 2) * window.innerWidth}px`;
  element.style.top = `${((-projected.y + 1) / 2) * window.innerHeight}px`;
}

function updateGuideArrow() {
  if (guideMuted || menuOpen) {
    hud.guideArrow.classList.add("hidden");
    return;
  }

  const node = getGuidedNode();
  if (!node) {
    hud.guideArrow.classList.add("hidden");
    return;
  }

  const projected = tempVector2
    .copy(node.mesh.position)
    .add(new THREE.Vector3(0, 10, 0))
    .project(camera);
  const onScreen = projected.z < 1 && projected.x > -1 && projected.x < 1 && projected.y > -1 && projected.y < 1;

  hud.guideArrow.classList.toggle("hidden", !onScreen);
  if (!onScreen) {
    return;
  }

  hud.guideArrow.style.left = `${((projected.x + 1) / 2) * window.innerWidth}px`;
  hud.guideArrow.style.top = `${((-projected.y + 1) / 2) * window.innerHeight - 52}px`;
}

function createWorldLabel(title: string, subtitle: string) {
  const label = document.createElement("div");
  label.className = "world-label";
  label.innerHTML = `${title}<span>${subtitle}</span>`;
  return label;
}

function animateWorld(dt: number) {
  const time = performance.now() * 0.001;
  player.mesh.traverse((child) => {
    if (child.name === "engine-glow") {
      child.scale.setScalar(1 + Math.sin(time * 8) * 0.08);
    }
  });

  for (const orb of orbs) {
    if (!orb.collected) {
      orb.mesh.rotation.y += dt * 2.2;
      orb.mesh.position.y = 1.1 + Math.sin(time * 3.1 + orb.bobOffset) * 0.16;
    }
  }

  for (const part of producedParts) {
    if (!part.collected) {
      part.mesh.rotation.y += dt * 2.5;
      part.mesh.position.y = 0.75 + Math.sin(time * 2.4 + part.mesh.id) * 0.08;
    }
  }
}

function spawnOrbs() {
  for (const orb of orbs) {
    scene.remove(orb.mesh);
  }
  orbs.length = 0;

  for (let index = 0; index < ORB_COUNT; index += 1) {
    const value = index % 11 === 0 ? 5 : index % 4 === 0 ? 3 : 1;
    const mesh = new THREE.Mesh(
      value === 5 ? sharedRareOrbGeometry : sharedOrbGeometry,
      value === 5 ? sharedRareOrbMaterial : sharedOrbMaterial,
    );
    const position =
      index < 26
        ? randomClusterPosition(new THREE.Vector3(0, 0, 34), 18, 42)
        : randomFieldPosition(SAFE_ZONE_RADIUS + 8, ARENA_HALF_SIZE - 10);
    mesh.position.set(position.x, 1.1, position.z);
    mesh.castShadow = false;
    scene.add(mesh);
    orbs.push({ mesh, value, collected: false, bobOffset: Math.random() * 100 });
  }
}

function spawnHazards() {
  for (const hazard of hazards) {
    scene.remove(hazard.mesh);
    scene.remove(hazard.column);
    hazard.mesh.geometry.dispose();
    hazard.column.geometry.dispose();
    disposeMaterial(hazard.mesh.material);
    disposeMaterial(hazard.column.material);
  }
  hazards.length = 0;

  for (let index = 0; index < HAZARD_COUNT; index += 1) {
    const radius = 5 + Math.random() * 3.4;
    const mesh = new THREE.Mesh(
      new THREE.TorusKnotGeometry(radius * 0.48, 0.28, 40, 6),
      new THREE.MeshBasicMaterial({
        color: 0x7a1cff,
      }),
    );
    const position = randomFieldPosition(SAFE_ZONE_RADIUS + 12, ARENA_HALF_SIZE - 12);
    mesh.position.set(position.x, 1.2, position.z);
    scene.add(mesh);

    const column = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.32, radius * 0.18, 7.5, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x7a1cff,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    );
    column.position.set(position.x, 3.6, position.z);
    scene.add(column);
    hazards.push({ mesh, column, radius, damagePerSecond: 13 });
  }
}

function spawnEnemies() {
  for (const enemy of enemies) {
    scene.remove(enemy.mesh);
    scene.remove(enemy.targetRing);
    enemy.label.remove();
  }
  enemies.length = 0;

  for (let index = 0; index < ENEMY_COUNT; index += 1) {
    const role: EnemyRole = index % 5 === 0 ? "logi" : index % 3 === 0 ? "ranged" : "melee";
    const enemy = createDemonUnit(role);
    const position = randomFieldPosition(SAFE_ZONE_RADIUS + 18, ARENA_HALF_SIZE - 14);
    enemy.mesh.position.set(position.x, 0.8, position.z);
    enemy.targetRing.position.set(position.x, 0.08, position.z);
    scene.add(enemy.mesh);
    scene.add(enemy.targetRing);
    hud.worldLabels.append(enemy.label);
    enemies.push(enemy);
  }
}

function spawnProducedPart() {
  const mesh = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.72, 0),
    new THREE.MeshStandardMaterial({
      color: 0xb4ecff,
      emissive: 0x2bbcff,
      emissiveIntensity: 1.4,
      roughness: 0.28,
      metalness: 0.42,
    }),
  );
  mesh.position.copy(fabricator.position);
  mesh.position.x += (Math.random() - 0.5) * 3;
  mesh.position.z += 4 + Math.random() * 2;
  mesh.position.y = 0.75;
  mesh.castShadow = true;
  scene.add(mesh);
  producedParts.push({ mesh, collected: false });
}

function createStarterNetwork() {
  const main = createNetworkNode("main-core", "main", "Main Node", 0x31ffbc, new THREE.Vector3(0, 0.2, 0));
  const energy = createNetworkNode("starter-energy", "energy", "Energy Node", 0x39ff9d, new THREE.Vector3(-54, 0.2, 18));
  const metal = createNetworkNode("starter-metal", "metal", "Metal Extractor", 0xb8c7d9, new THREE.Vector3(54, 0.2, 18));

  networkNodes.push(
    main,
    energy,
    metal,
    {
      id: "refinery",
      kind: "refinery",
      label: "Refinery",
      mesh: refinery,
      labelElement: createWorldLabel("Refinery", "convert energy"),
      radius: 7,
      connected: false,
    },
    {
      id: "crafting",
      kind: "crafting",
      label: "Crafting Station",
      mesh: craftingStation,
      labelElement: createWorldLabel("Crafting", "build gear"),
      radius: 7,
      connected: false,
    },
  );

  networkNodes.forEach((node) => {
    scene.add(node.mesh);
    hud.worldLabels.append(node.labelElement);
  });

  for (let index = 0; index < 10; index += 1) {
    const distance = 105 + index * 24;
    const angle = index * 1.73;
    const kind: NodeKind = index % 2 === 0 ? "energy" : "metal";
    const node = createNetworkNode(
      `outer-${index}`,
      kind,
      `${kind === "energy" ? "Energy" : "Metal"} Node T${Math.floor(index / 3) + 2}`,
      kind === "energy" ? 0x39ff9d : 0xb8c7d9,
      new THREE.Vector3(Math.cos(angle) * distance, 0.2, Math.sin(angle) * distance),
    );
    networkNodes.push(node);
    scene.add(node.mesh);
    hud.worldLabels.append(node.labelElement);
  }
}

function createNetworkNode(
  id: string,
  kind: NodeKind,
  label: string,
  color: number,
  position: THREE.Vector3,
): NetworkNode {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(kind === "main" ? 5.4 : 3.2, kind === "main" ? 5.4 : 3.2, 0.38, 24),
    new THREE.MeshBasicMaterial({ color: 0x071018 }),
  );
  group.add(base);

  const core = new THREE.Mesh(
    kind === "metal"
      ? new THREE.BoxGeometry(2.4, 3.8, 2.4)
      : new THREE.CylinderGeometry(1.3, kind === "main" ? 2.4 : 1.3, kind === "main" ? 6 : 4, 10),
    new THREE.MeshBasicMaterial({ color }),
  );
  core.position.y = kind === "main" ? 3 : 2;
  group.add(core);

  const socket = new THREE.Mesh(
    new THREE.TorusGeometry(kind === "main" ? 5.8 : 3.6, 0.09, 8, 48),
    new THREE.MeshBasicMaterial({ color }),
  );
  socket.rotation.x = Math.PI / 2;
  socket.position.y = 0.34;
  group.add(socket);

  group.position.copy(position);
  return {
    id,
    kind,
    label,
    mesh: group,
    labelElement: createWorldLabel(label, kind === "main" ? "power core" : kind),
    radius: kind === "main" ? 9 : 7,
    connected: kind === "main",
  };
}

function createCableMesh(
  start: THREE.Vector3,
  end: THREE.Vector3,
  color: number,
  preview = false,
) {
  const points = [
    new THREE.Vector3(start.x, 0.65, start.z),
    new THREE.Vector3((start.x + end.x) / 2, preview ? 1.8 : 0.85, (start.z + end.z) / 2),
    new THREE.Vector3(end.x, 0.65, end.z),
  ];
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.Mesh(
    new THREE.TubeGeometry(curve, 18, preview ? 0.08 : 0.14, 6),
    new THREE.MeshBasicMaterial({
      color,
      transparent: preview,
      opacity: preview ? 0.55 : 1,
    }),
  );
}

function findNearbyNode(range: number) {
  let nearest: NetworkNode | undefined;
  let nearestDistance = range;
  for (const node of networkNodes) {
    const distance = node.mesh.position.distanceTo(player.mesh.position);
    if (distance < nearestDistance) {
      nearest = node;
      nearestDistance = distance;
    }
  }
  return nearest;
}

function hasCable(a: NetworkNode, b: NetworkNode) {
  return cables.some(
    (cable) =>
      (cable.from.id === a.id && cable.to.id === b.id) ||
      (cable.from.id === b.id && cable.to.id === a.id),
  );
}

function recomputeNetwork() {
  const connectedIds = new Set<string>(["main-core"]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const cable of cables) {
      if (connectedIds.has(cable.from.id) && !connectedIds.has(cable.to.id)) {
        connectedIds.add(cable.to.id);
        changed = true;
      }
      if (connectedIds.has(cable.to.id) && !connectedIds.has(cable.from.id)) {
        connectedIds.add(cable.from.id);
        changed = true;
      }
    }
  }

  networkNodes.forEach((node) => {
    node.connected = connectedIds.has(node.id);
  });
  automation.connected = networkNodes.some((node) => node.kind === "refinery" && node.connected);
}

function createNebuchadnezzarCraft() {
  const group = new THREE.Group();

  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.64, 4.2),
    new THREE.MeshStandardMaterial({
      color: 0x111923,
      roughness: 0.34,
      metalness: 0.66,
    }),
  );
  hull.name = "craft-hull";
  hull.position.y = 0.35;
  hull.castShadow = true;
  hull.receiveShadow = true;
  group.add(hull);

  const spine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.54, 4.8, 12),
    new THREE.MeshStandardMaterial({
      color: 0x27384b,
      roughness: 0.28,
      metalness: 0.72,
    }),
  );
  spine.rotation.x = Math.PI / 2;
  spine.position.y = 0.72;
  spine.castShadow = true;
  group.add(spine);

  const cabin = new THREE.Mesh(
    new THREE.SphereGeometry(0.82, 18, 12),
    new THREE.MeshStandardMaterial({
      color: 0x071117,
      emissive: 0x0a544a,
      emissiveIntensity: 0.5,
      roughness: 0.18,
      metalness: 0.2,
    }),
  );
  cabin.scale.set(1, 0.55, 1.25);
  cabin.position.set(0, 0.95, -0.38);
  cabin.castShadow = true;
  group.add(cabin);

  const wingMaterial = new THREE.MeshStandardMaterial({
    color: 0x162638,
    emissive: 0x031b18,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.74,
  });

  for (const x of [-1.75, 1.75]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 3.8), wingMaterial);
    wing.position.set(x, 0.38, -0.15);
    wing.rotation.z = x > 0 ? -0.16 : 0.16;
    group.add(wing);

    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.12, 4.7),
      new THREE.MeshBasicMaterial({ color: 0x31ffbc }),
    );
    rail.position.set(x * 1.05, 0.66, -0.2);
    rail.name = "engine-glow";
    group.add(rail);
  }

  for (const x of [-1.75, 1.75]) {
    for (const z of [-1.55, 1.55]) {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.72, 0.22, 28),
        new THREE.MeshBasicMaterial({ color: 0x1fffb3 }),
      );
      pad.name = "hover-pad";
      pad.position.set(x, -0.05, z);
      group.add(pad);

      const disc = new THREE.Mesh(
        new THREE.TorusGeometry(0.82, 0.045, 6, 32),
        new THREE.MeshBasicMaterial({ color: 0x9dfff0 }),
      );
      disc.name = "engine-glow";
      disc.position.set(x, -0.07, z);
      disc.rotation.x = Math.PI / 2;
      group.add(disc);
    }
  }

  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(0.7, 2.4, 4),
    new THREE.MeshStandardMaterial({
      color: 0x0c131d,
      emissive: 0x31ffbc,
      emissiveIntensity: 0.35,
      roughness: 0.24,
      metalness: 0.7,
    }),
  );
  tail.position.set(0, 0.48, -2.85);
  tail.rotation.x = -Math.PI / 2;
  tail.rotation.y = Math.PI / 4;
  group.add(tail);

  group.position.set(0, 1.15, 28);
  group.rotation.y = Math.PI;
  return group;
}

function createDemonUnit(role: EnemyRole): Enemy {
  const group = new THREE.Group();
  const roleColor = role === "melee" ? 0xff2d6f : role === "ranged" ? 0x9d34ff : 0x39ff9d;
  const label = createWorldLabel(role.toUpperCase(), role === "logi" ? "healer" : role === "ranged" ? "caster" : "charger");
  const targetRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.9, 0.06, 6, 40),
    new THREE.MeshBasicMaterial({ color: 0xff2d6f }),
  );
  targetRing.rotation.x = Math.PI / 2;
  targetRing.visible = false;

  const body = new THREE.Mesh(
    role === "ranged"
      ? new THREE.OctahedronGeometry(1.25, 0)
      : role === "logi"
        ? new THREE.CylinderGeometry(0.72, 1.05, 2.35, 6)
        : new THREE.ConeGeometry(1.05, 2.6, 5),
    new THREE.MeshStandardMaterial({
      color: 0x16071e,
      emissive: roleColor,
      emissiveIntensity: 0.95,
      roughness: 0.48,
      metalness: 0.18,
    }),
  );
  body.position.y = 1.1;
  body.castShadow = true;
  group.add(body);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 16, 16),
    new THREE.MeshBasicMaterial({ color: roleColor }),
  );
  core.position.y = role === "ranged" ? 1.1 : 1.42;
  group.add(core);

  for (const x of [-0.85, 0.85]) {
    const horn = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.78, 8),
      new THREE.MeshBasicMaterial({ color: roleColor }),
    );
    horn.position.set(x, 2.35, -0.12);
    horn.rotation.z = x > 0 ? -0.45 : 0.45;
    group.add(horn);
  }

  if (role === "ranged") {
    const staff = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 2.6, 0.16),
      new THREE.MeshBasicMaterial({ color: 0xd9c7ff }),
    );
    staff.position.set(1.15, 1.35, 0);
    staff.rotation.z = -0.2;
    group.add(staff);
  }

  if (role === "logi") {
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.98, 0.055, 6, 36),
      new THREE.MeshBasicMaterial({ color: 0x39ff9d }),
    );
    halo.position.y = 2.55;
    halo.rotation.x = Math.PI / 2;
    group.add(halo);
  }

  const maxHp =
    role === "melee" ? 72 + Math.random() * 24 : role === "ranged" ? 48 + Math.random() * 18 : 60;
  return {
    mesh: group,
    role,
    label,
    targetRing,
    hp: maxHp,
    maxHp,
    speed: role === "melee" ? 6.2 : role === "ranged" ? 4.2 : 3.8,
    attackCooldown: Math.random() * 2,
    specialCooldown: 4 + Math.random() * 4,
    alive: true,
  };
}

function createMachine(kind: "refinery" | "fabricator" | "crafting", color: number) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(3.25, 3.25, 0.42, 32),
    new THREE.MeshStandardMaterial({
      color: 0x071018,
      roughness: 0.5,
      metalness: 0.45,
    }),
  );
  base.receiveShadow = true;
  group.add(base);

  const tower = new THREE.Mesh(
    kind === "fabricator"
      ? new THREE.BoxGeometry(2.8, 4.1, 2.8)
      : new THREE.CylinderGeometry(1.35, 1.75, 4.1, 8),
    new THREE.MeshStandardMaterial({
      color: 0x101925,
      emissive: color,
      emissiveIntensity: 0.55,
      roughness: 0.36,
      metalness: 0.58,
    }),
  );
  tower.position.y = 2.25;
  tower.castShadow = true;
  tower.receiveShadow = true;
  group.add(tower);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.25, 0.08, 8, 54),
    new THREE.MeshBasicMaterial({ color }),
  );
  ring.position.y = 0.34;
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 18, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    }),
  );
  beacon.position.y = 9;
  group.add(beacon);
  return group;
}

function createExtractor() {
  const group = new THREE.Group();
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(5.4, 5.4, 0.28, 38),
    new THREE.MeshStandardMaterial({
      color: 0x101722,
      emissive: 0x123c49,
      emissiveIntensity: 0.5,
      roughness: 0.48,
      metalness: 0.34,
    }),
  );
  pad.receiveShadow = true;
  group.add(pad);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(4.25, 0.08, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0x31ffbc }),
  );
  ring.position.y = 0.22;
  ring.rotation.x = Math.PI / 2;
  group.add(ring);
  return group;
}

function createCableLine() {
  const points = [
    new THREE.Vector3(-10, 0.28, -18),
    new THREE.Vector3(-3, 0.45, -21),
    new THREE.Vector3(4, 0.45, -21),
    new THREE.Vector3(12, 0.28, -18),
  ];
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.Mesh(
    new THREE.TubeGeometry(curve, 32, 0.12, 8),
    new THREE.MeshBasicMaterial({ color: 0x31ffbc }),
  );
}

function createArena() {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(ARENA_HALF_SIZE * 2.35, ARENA_HALF_SIZE * 2.35),
    new THREE.MeshStandardMaterial({
      color: 0x080d15,
      roughness: 0.9,
      metalness: 0.08,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(ARENA_HALF_SIZE * 2, 32, 0x1dffc2, 0x182a36);
  grid.position.y = 0.025;
  scene.add(grid);

  for (let ringIndex = 0; ringIndex < 6; ringIndex += 1) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(18 + ringIndex * 13, 0.07, 8, 128),
      new THREE.MeshBasicMaterial({
        color: ringIndex % 2 === 0 ? 0x1dffc2 : 0xff2d6f,
        transparent: true,
        opacity: 0.34,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.08 + ringIndex * 0.01;
    scene.add(ring);
  }

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0x10192a,
    emissive: 0x050a18,
    roughness: 0.62,
    metalness: 0.34,
  });
  const wallGeometry = new THREE.BoxGeometry(ARENA_HALF_SIZE * 2 + 2, 3.2, 1);
  const sideWallGeometry = new THREE.BoxGeometry(1, 3.2, ARENA_HALF_SIZE * 2 + 2);

  [
    [0, 1.6, -ARENA_HALF_SIZE - 0.5, wallGeometry],
    [0, 1.6, ARENA_HALF_SIZE + 0.5, wallGeometry],
    [-ARENA_HALF_SIZE - 0.5, 1.6, 0, sideWallGeometry],
    [ARENA_HALF_SIZE + 0.5, 1.6, 0, sideWallGeometry],
  ].forEach(([x, y, z, geometry]) => {
    const wall = new THREE.Mesh(geometry as THREE.BufferGeometry, wallMaterial);
    wall.position.set(x as number, y as number, z as number);
    wall.castShadow = true;
    wall.receiveShadow = true;
    scene.add(wall);
  });

  const towerMaterial = new THREE.MeshStandardMaterial({
    color: 0x111826,
    emissive: 0x091b22,
    emissiveIntensity: 0.5,
    roughness: 0.5,
    metalness: 0.45,
  });

  for (let index = 0; index < 24; index += 1) {
    const height = 3 + Math.random() * 10;
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(2 + Math.random() * 3.5, height, 2 + Math.random() * 3.5),
      towerMaterial,
    );
    const position = randomFieldPosition(SAFE_ZONE_RADIUS + 12, ARENA_HALF_SIZE - 8);
    tower.position.set(position.x, height / 2, position.z);
    tower.rotation.y = Math.random() * Math.PI;
    scene.add(tower);
  }

  const rainMaterial = new THREE.MeshBasicMaterial({
    color: 0x1dffc2,
    transparent: true,
    opacity: 0.42,
  });
  for (let index = 0; index < 45; index += 1) {
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 3 + Math.random() * 10, 0.08),
      rainMaterial,
    );
    const position = randomFieldPosition(SAFE_ZONE_RADIUS + 16, ARENA_HALF_SIZE - 4);
    strip.position.set(position.x, 8 + Math.random() * 18, position.z);
    scene.add(strip);
  }
}

function setupLighting() {
  const ambient = new THREE.HemisphereLight(0x273b5c, 0x030509, 0.75);
  scene.add(ambient);

  const moon = new THREE.DirectionalLight(0x9fb8ff, 1.7);
  moon.position.set(28, 48, 20);
  scene.add(moon);
}

function clearRunEntities() {
  for (let index = projectiles.length - 1; index >= 0; index -= 1) {
    removeProjectile(index);
  }

  for (const part of producedParts) {
    scene.remove(part.mesh);
    part.mesh.geometry.dispose();
    disposeMaterial(part.mesh.material);
  }
  producedParts.length = 0;
}

function pulseMachine(machine: THREE.Group) {
  machine.scale.setScalar(1.08);
  window.setTimeout(() => machine.scale.setScalar(1), 120);
}

function showMessage(title: string, body: string) {
  hud.message.innerHTML = `<strong>${title}</strong><span>${body}</span>`;
}

function wireUi() {
  hud.restart.addEventListener("click", startRun);
  hud.connectCable.addEventListener("click", connectCable);
  hud.craftPart.addEventListener("click", craftUpgradePart);
  hud.openMenu.addEventListener("click", () => setMenuOpen(true));
  hud.launchRun.addEventListener("click", startRun);
  hud.closeMenu.addEventListener("click", () => setMenuOpen(false));
  hud.menuCraft.addEventListener("click", craftEquipmentFromMenu);
  hud.nextTutorial.addEventListener("click", advanceTutorial);
  hud.skipTutorial.addEventListener("click", muteGuide);
  hud.closeTutorialCard.addEventListener("click", () => setTutorialVisible(false));
  hud.actionBasic.addEventListener("click", fireBasicAttack);
  [hud.actionOne, hud.actionTwo, hud.actionThree, hud.actionFour, hud.actionFive].forEach(
    (button, index) => button.addEventListener("click", () => fireSpecialAttack(index)),
  );
}

function craftEquipmentFromMenu() {
  if (profile.storedEnergy < 18 || profile.storedMetal < 12) {
    showMessage("Insufficient resources", "Connect energy and metal nodes to feed the crafting station.");
    return;
  }

  profile.storedEnergy -= 18;
  profile.storedMetal -= 12;
  profile.craftParts += 1;
  const lowestSlot = (Object.keys(profile.equipment) as EquipmentSlot[]).sort(
    (a, b) => profile.equipment[a] - profile.equipment[b],
  )[0];
  profile.equipment[lowestSlot] += 1;
  saveProfile();
  applyEquipmentAppearance();
  showMessage("Equipment forged", `${lowestSlot} upgraded and one craft part stored.`);
  updateHud();
}

function applyEquipmentAppearance() {
  const padScale = 1 + profile.equipment.pads * 0.055;
  player.mesh.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) {
      return;
    }

    if (child.name === "hover-pad") {
      child.scale.set(padScale, 1, padScale);
      if (child.material instanceof THREE.MeshBasicMaterial) {
        child.material.color.set(profile.equipment.pads >= 4 ? 0xf6d05f : 0x1fffb3);
      }
    }

    if (child.name === "craft-hull" && child.material instanceof THREE.MeshStandardMaterial) {
      child.material.emissive.set(profile.equipment.core >= 4 ? 0x193cff : 0x071117);
      child.material.emissiveIntensity = profile.equipment.core >= 4 ? 0.35 : 0.08;
    }
  });
}

function isNearMachineNetwork() {
  const midpoint = tempVector.set(1, 0.2, -18);
  return player.mesh.position.distanceTo(midpoint) < 12;
}

function getInput(positive: string, fallback: string) {
  return Number(keys.has(positive) || keys.has(fallback));
}

function getForwardVector(heading: number) {
  return new THREE.Vector3(Math.sin(heading), 0, Math.cos(heading));
}

function getCargoCap() {
  return 18 + profile.upgrades.cargo * 7;
}

function getUpgradeCost(key: UpgradeKey) {
  const config = upgradeConfig[key];
  const level = profile.upgrades[key];
  return Math.round(config.baseCost * Math.pow(1.55, level));
}

function randomFieldPosition(minRadius: number, maxRadius: number) {
  const angle = Math.random() * Math.PI * 2;
  const radius = minRadius + Math.random() * (maxRadius - minRadius);
  return {
    x: Math.cos(angle) * radius,
    z: Math.sin(angle) * radius,
  };
}

function randomClusterPosition(center: THREE.Vector3, minRadius: number, maxRadius: number) {
  const angle = Math.random() * Math.PI * 2;
  const radius = minRadius + Math.random() * (maxRadius - minRadius);
  return {
    x: center.x + Math.cos(angle) * radius,
    z: center.z + Math.sin(angle) * radius,
  };
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.ceil(seconds % 60);
  return `${minutes}:${remainder.toString().padStart(2, "0")}`;
}

function formatNumber(value: number) {
  return Math.floor(value).toLocaleString("en-US");
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function loadProfile(): Profile {
  const raw = window.localStorage.getItem(PROFILE_KEY);
  if (!raw) {
    return defaultProfile();
  }

  try {
    const parsed = JSON.parse(raw) as Partial<Profile>;
    return {
      ...defaultProfile(),
      ...parsed,
      equipment: {
        ...defaultProfile().equipment,
        ...parsed.equipment,
      },
      upgrades: {
        ...defaultProfile().upgrades,
        ...parsed.upgrades,
      },
    };
  } catch {
    return defaultProfile();
  }
}

function saveProfile() {
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

function mustElement<T extends HTMLElement = HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Missing element ${selector}`);
  }
  return element;
}

function disposeMaterial(material: THREE.Material | THREE.Material[]) {
  if (Array.isArray(material)) {
    material.forEach((entry) => entry.dispose());
  } else {
    material.dispose();
  }
}
