// Rocket Wheels: real 2D physics (planck.js, a port of Box2D).
// The game draws in "world units" with y pointing DOWN (about 50 units = 1 metre).
// Planck works in metres with y pointing UP. These helpers convert between them.
import * as pl from 'planck';

export const S = 50;                       // world units per metre
export const toP = (x, y) => pl.Vec2(x / S, -y / S);
export const fromP = (v) => ({ x: v.x * S, y: -v.y * S });
const GRAVITY = 22;                         // m/s² (about 2× Earth: big floaty toy jumps)
const CAR_GROUP = -1;                       // car parts never collide with each other

// Box in local world units (y down) -> planck polygon
const box = (x0, x1, y0, y1) =>
  pl.Box((x1 - x0) / 2 / S, (y1 - y0) / 2 / S, pl.Vec2((x0 + x1) / 2 / S, -(y0 + y1) / 2 / S), 0);

/** Build the physics world for a track: solid ground that follows the drawn terrain, plus crates. */
export function createWorld(track, h) {
  const world = new pl.World({ gravity: pl.Vec2(0, -GRAVITY) });
  const ground = world.createBody();
  // Sample the terrain finely, and always include the exact key points so cliffs and ramp lips stay sharp.
  const end = track.fin + 2300, xs = new Set();
  for (let x = -200; x <= end; x += 16) xs.add(Math.round(x * 10) / 10);
  for (const [x] of track.kp) if (x <= end) { xs.add(x); xs.add(x + 0.5); }
  const pts = [...xs].sort((a, b) => a - b).map(x => toP(x, h(x)));
  for (let i = 0; i < pts.length - 1; i += 250) {
    ground.createFixture(pl.Chain(pts.slice(i, i + 251), false), { friction: 0.9, userData: 'ground' });
  }
  // invisible wall behind the start
  ground.createFixture(pl.Edge(toP(-150, h(0) + 200), toP(-150, h(0) - 2000)), { userData: 'ground' });
  // crates: real boxes that get knocked flying
  for (const c of track.crates) {
    c.bodies = [];
    for (let j = 0; j < c.n; j++) {
      const b = world.createBody({ type: 'dynamic', position: toP(c.x, h(c.x) - 28 - 56 * j) });
      b.createFixture(box(-27, 27, -27, 27), { density: 0.35, friction: 0.6, restitution: 0.1, userData: 'crate' });
      b.setUserData({ crate: c, home: b.getPosition().clone() });
      c.bodies.push(b);
    }
  }
  // loop-the-loops: a ring the car only touches while it is going round (see game.js pre-solve)
  for (const L of track.loops || []) {
    const pts = [];
    for (let i = 0; i < 72; i++) { const a = i / 72 * 2 * Math.PI; pts.push(toP(L.x + Math.sin(a) * L.r, L.y - L.r + Math.cos(a) * L.r)); }
    L.fix = ground.createFixture(pl.Chain(pts, true), { friction: 0.9, userData: 'loop' });
  }
  return world;
}

/** A smashed crate stays solid for a moment (so it gets knocked about), then breaks apart and is gone. */
export function updateCrates(track, dt) {
  for (const c of track.crates) {
    if (!c.hit || c.breakT < 0) continue;
    if ((c.breakT += dt) > 0.4) { c.breakT = -1; for (const b of c.bodies) b.setActive(false); }
  }
}

/** Put a track's crates back where they started (used on respawn). */
export function resetCrates(track, fromX) {
  for (const c of track.crates) {
    if (c.x < fromX || !c.bodies) continue;
    c.hit = false; c.breakT = 0;
    for (const b of c.bodies) {
      b.setActive(true);
      b.setTransform(b.getUserData().home, 0);
      b.setLinearVelocity(pl.Vec2(0, 0)); b.setAngularVelocity(0); b.setAwake(true);
    }
  }
}

// Collision shapes per vehicle, in local world units (y down) relative to the
// "by" line (bottom of the body). head = driver's helmet: if it touches the ground, it's a crash.
const SHAPES = {
  car:    { parts: [[-104, 107, -34, 0, 1], [-60, 30, -62, -34, .4]], head: [-6, -52, 14] },
  buggy:  { parts: [[-94, 98, -28, 4, 1], [-60, 50, -76, -28, .15]], head: [-4, -62, 16] },
  truck:  { parts: [[-114, 114, -40, 0, 1], [8, 70, -78, -40, .4]], head: [36, -66, 14] },
  rocket: { parts: [[-112, 122, -30, 0, 1], [-55, 20, -54, -30, .4]], head: [-10, -46, 12] }
};

/**
 * Build a car: a body (chassis) and two wheels on springy wheel joints.
 * spec: { type, r (wheel radius), wb (half wheelbase), lift, hz (spring), damp, grip, bounce, acc, max }
 * x,y = the ground point under the middle of the car, in world units.
 */
export function createCar(world, spec, x, y, angle = 0) {
  const by = -spec.r - 6 - spec.lift, shp = SHAPES[spec.type];
  const chassis = world.createBody({ type: 'dynamic', position: toP(x, y - 4), angle: -angle, angularDamping: 0.05 });
  for (const [x0, x1, y0, y1, d] of shp.parts)
    chassis.createFixture(box(x0, x1, by + y0, by + y1), { density: d, friction: 0.5, filterGroupIndex: CAR_GROUP, userData: 'body' });
  // heavy low ballast keeps the car from flipping over too easily on the ground
  chassis.createFixture(box(-60, 60, by - 10, by), { density: 6, friction: 0.3, filterGroupIndex: CAR_GROUP, userData: 'body' });
  const [hx, hy, hr] = shp.head;
  chassis.createFixture(pl.Circle(toP(hx, by + hy), hr / S), { isSensor: true, filterGroupIndex: CAR_GROUP, userData: 'head' });

  const wheels = [], joints = [];
  for (const sx of [-spec.wb, spec.wb]) {
    const c = chassis.getWorldPoint(toP(sx, -spec.r));
    const w = world.createBody({ type: 'dynamic', position: c, angularDamping: 0.2 });
    w.createFixture(pl.Circle(spec.r / S), { density: 1.2, friction: spec.grip, restitution: spec.bounce, filterGroupIndex: CAR_GROUP, userData: 'wheel' });
    const j = world.createJoint(pl.WheelJoint({ enableMotor: true, maxMotorTorque: 0, motorSpeed: 0, frequencyHz: spec.hz, dampingRatio: spec.damp },
      chassis, w, c, chassis.getWorldVector(pl.Vec2(0, 1))));
    wheels.push(w); joints.push(j);
  }
  let mass = chassis.getMass(); wheels.forEach(w => mass += w.getMass());
  const rm = spec.r / S;
  return {
    chassis, wheels, joints, mass,
    wheelMax: spec.max / S / rm,                     // motor speed (rad/s) that gives top speed
    torque: mass * (spec.acc / S) * rm * 0.75,       // per-wheel torque that gives the target acceleration
    bodies: () => [chassis, ...wheels]
  };
}

export function destroyCar(world, car) {
  if (!car) return;
  for (const j of car.joints) if (j) world.destroyJoint(j);
  for (const b of car.bodies()) world.destroyBody(b);
}

/** Detach the wheels (crash!) so they bounce away on their own. */
export function breakCar(world, car) {
  car.joints.forEach((j, i) => { if (j) world.destroyJoint(j); car.joints[i] = null; });
  car.wheels.forEach((w, i) => w.applyLinearImpulse(pl.Vec2((i ? 1 : -1) * 0.6 * w.getMass() * 4, w.getMass() * 6), w.getWorldCenter(), true));
}

export const wheelTouching = (w) => {
  for (let ce = w.getContactList(); ce; ce = ce.next) {
    const c = ce.contact;
    if (c.isTouching() && c.isEnabled() && !c.getFixtureA().isSensor() && !c.getFixtureB().isSensor()) return true;
  }
  return false;
};

export { pl };
