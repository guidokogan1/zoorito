// Applied after the ordinary procedural pose in both the zoo and the laboratory.
export function habitatGesture(rig, species, time) {
  const sway = Math.sin(time * 2.8);
  if (species === 'jirafa') {
    rig.nb.rotation.z += .16 + .04 * Math.sin(time * 2);
    rig.flex?.(rig.nb.rotation.z);
  }
  if (species === 'cerdo') rig.hg.rotation.y += .32 * sway;
  if (species === 'rinoceronte') rig.hg.rotation.z += .12 * sway;
  if (species === 'elefante') rig.trunk.forEach((joint,i) => {
    joint.rotation.z += .09 * Math.sin(time * 2 - i * .4);
  });
  if (species === 'leon') rig.hg.rotation.y += .35 * Math.sin(time * .9);
}
