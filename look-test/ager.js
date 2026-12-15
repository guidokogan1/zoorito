import * as THREE from "three";

const shortLegs = new URLSearchParams(location.search).get("patas") === "cortas";
const FAMILY = {
  caballo: "equid",
  burro: "equid",
  cebra: "equid",
  alpaca: "equid",
  ciervo: "equid",
  real: "equid",
  zorro: "canid",
  lobo: "canid",
};
const BABY = {
  equid: { height: 0.62, body: 0.74, legs: shortLegs ? 0.66 : 0.92, neck: 0.78, head: 1.34, tail: 0.5 },
  canid: { height: 0.5, body: 0.82, legs: 0.74, neck: 0.85, head: 1.38, tail: 0.6 },
};
export const STAGES = {
  joven: { body: 0.92, legs: 0.96, neck: 0.94, head: 1.13, tail: 0.85 },
  adulto: { body: 1, legs: 1, neck: 1, head: 1, tail: 1 },
  viejo: { body: 1, legs: 1, neck: 1, head: 1, tail: 0.92, droop: 0.16 },
};
export const babyStage = (species) => BABY[FAMILY[species] || "equid"];

const LEGS = [
  ["FrontUpperLeg", "FrontLowerLeg", "IKFrontLeg", "FF"],
  ["BackLeg", "BackLowerLeg", "IKBackLeg", "FFB"],
].flatMap(([root, lower, ik, foot]) =>
  ["L", "R"].map((side) => ({ root: `${root}.${side}`, lower: `${lower}.${side}`, ik: `${ik}.${side}`, foot: `${foot}.${side}` })),
);
const scratch = new THREE.Vector3();

function inModel(model, object, target = new THREE.Vector3()) {
  return model.worldToLocal(object.getWorldPosition(target));
}

function moveInModel(model, bone, delta) {
  const goal = model.localToWorld(inModel(model, bone).add(delta));
  bone.position.copy(bone.parent.worldToLocal(goal));
}

export function ager(model, stage) {
  const bone = (name) => model.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name));
  const body = bone("Body"),
    neck = bone("Neck1"),
    head = bone("Head"),
    tail = bone("Tail1");
  const legs = LEGS.map((leg) => ({
    root: bone(leg.root),
    lower: bone(leg.lower),
    ik: bone(leg.ik),
    foot: bone(leg.foot),
  })).filter((leg) => leg.root && leg.lower && leg.ik && leg.foot);
  const rigged = body && legs.length === 4;
  const lift = new THREE.Vector3();

  model.updateMatrixWorld(true);
  const restHeight = new THREE.Box3().setFromObject(model, true).getSize(new THREE.Vector3()).y;
  for (const leg of legs) {
    leg.rest = leg.lower.worldToLocal(leg.foot.getWorldPosition(new THREE.Vector3()));
    leg.ground = inModel(model, leg.foot).y;
  }

  const scaleBones = () => {
    neck?.scale.setScalar(stage.neck);
    head?.scale.setScalar(stage.head / stage.neck);
    tail?.scale.setScalar(stage.tail);
    if (stage.droop) neck?.rotateX(stage.droop);
    if (!rigged) return;
    body.scale.setScalar(stage.body);
    for (const leg of legs) {
      leg.root.scale.setScalar(stage.legs / stage.body);
      leg.ik.scale.setScalar(stage.legs);
    }
  };
  const legTip = (leg) => model.worldToLocal(leg.lower.localToWorld(scratch.copy(leg.rest)));

  if (rigged) {
    scaleBones();
    model.updateMatrixWorld(true);
    lift.y = legs.reduce((sum, leg) => sum + leg.ground - legTip(leg).y, 0) / legs.length;
  }

  const pose = () => {
    scaleBones();
    if (!rigged) return;
    moveInModel(model, body, lift);
    model.updateMatrixWorld(true);
    for (const leg of legs) {
      const tip = legTip(leg).clone();
      moveInModel(model, leg.ik, tip.sub(inModel(model, leg.foot)));
    }
    model.updateMatrixWorld(true);
  };
  pose();
  pose.height = new THREE.Box3().setFromObject(model, true).getSize(new THREE.Vector3()).y / restHeight;
  return pose;
}
