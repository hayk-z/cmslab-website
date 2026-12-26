import {
  BufferGeometry, Color, CylinderGeometry, DoubleSide, EdgesGeometry, Group,
  InstancedMesh, LineBasicMaterial, LineSegments, Mesh, MeshPhongMaterial,
  Object3D, SphereGeometry, Vector3,
} from 'three';

import { colors, type Mode, type Structure } from './data';

// Display radii in Å for open views only. Space filling uses unscaled ASE vdW radii.
const displayRadii = { Li: 0.41, O: 0.43, P: 0.36, I: 0.83 };

export function createCrystal(data: Structure) {
  const root = new Group();
  const basis = data.cell.vectors.map(v => new Vector3(...v));
  const lattice = (v: number[]) => basis.reduce((r, axis, i) => r.addScaledVector(axis, v[i]), new Vector3());

  // Cut one translated periodic cell through the gaps between PO4 groups.
  // Use one image per site and carry each oxygen with its parent phosphorus.
  const origin = -0.18;
  const images = data.fractional.map(f => f.map(x => -Math.floor(x - origin)));
  for (const { p, oxygen } of data.tetrahedra) {
    for (const { index, shift } of oxygen) {
      images[index] = shift.map((s, i) => s + images[p][i]);
    }
  }
  const center = lattice(Array(3).fill(origin + 0.5));
  const positions = data.cartesian.map((v, i) =>
    new Vector3(...v).add(lattice(images[i])).sub(center));

  const corners = Array.from({ length: 8 }, (_, n) =>
    lattice([1, 2, 4].map(bit => n & bit ? 0.5 : -0.5)));
  const edges: Vector3[] = [];
  corners.forEach((v, i) => {
    for (const bit of [1, 2, 4]) if (!(i & bit)) edges.push(v, corners[i | bit]);
  });
  const outline = new LineSegments(new BufferGeometry().setFromPoints(edges),
    new LineBasicMaterial({ color: 0x567298, transparent: true, opacity: 0.46 }));
  root.add(outline);

  const atoms = new InstancedMesh(new SphereGeometry(1, 40, 28),
    new MeshPhongMaterial({ shininess: 48, specular: 0x484848 }), positions.length);
  data.species.forEach((el, i) => atoms.setColorAt(i, new Color(colors[el])));
  const polyhedra = new Group();
  const bonds = new InstancedMesh(new CylinderGeometry(0.085, 0.085, 1, 16),
    new MeshPhongMaterial({ color: 0x855993 }), data.tetrahedra.length * 4);
  const transform = new Object3D();
  const up = new Vector3(0, 1, 0);
  let bond = 0;
  for (const { p, oxygen } of data.tetrahedra) {
    const vertices = oxygen.map(({ index }) => positions[index]);
    const shape = new BufferGeometry().setFromPoints(vertices);
    shape.setIndex([0, 1, 2, 0, 3, 1, 0, 2, 3, 1, 3, 2]);
    shape.computeVertexNormals();
    polyhedra.add(
      new Mesh(shape, new MeshPhongMaterial({
        color: 0xbb83c6, opacity: 0.42, transparent: true, depthWrite: false,
        side: DoubleSide, flatShading: true, shininess: 8,
      })),
      new LineSegments(new EdgesGeometry(shape),
        new LineBasicMaterial({ color: 0x9957ab, transparent: true, opacity: 0.65 })),
    );
    for (const vertex of vertices) {
      const direction = vertex.clone().sub(positions[p]);
      transform.position.lerpVectors(positions[p], vertex, 0.5);
      transform.scale.set(1, direction.length(), 1);
      transform.quaternion.setFromUnitVectors(up, direction.normalize());
      transform.updateMatrix();
      bonds.setMatrixAt(bond++, transform.matrix);
    }
  }
  root.add(atoms, polyhedra, bonds);

  function setMode(mode: Mode) {
    bonds.visible = mode === 'sticks';
    polyhedra.visible = mode === 'polyhedra';
    const radii = mode === 'space' ? data.vdwRadii : displayRadii;
    positions.forEach((v, i) => {
      transform.position.copy(v);
      transform.scale.setScalar(radii[data.species[i]]);
      transform.updateMatrix();
      atoms.setMatrixAt(i, transform.matrix);
    });
    atoms.instanceMatrix.needsUpdate = true;
    atoms.computeBoundingSphere();
  }

  function dispose() {
    root.removeFromParent();
    root.traverse(obj => {
      if (obj instanceof Mesh || obj instanceof LineSegments) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
      if (obj instanceof InstancedMesh) obj.dispose();
    });
  }

  return { root, outline, setMode, dispose };
}
