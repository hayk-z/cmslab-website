"""Export fully occupied, explicit-site P1 oxide argyrodite CIFs to public JSON.

Run python scripts/prepare_structures.py from an environment with ase==3.27.0
and numpy==2.4.1. Pass --check to verify existing exports without writing.
Add new validated configurations to SOURCES. Lengths are Å, angles degrees.
"""
import argparse
import json
from collections import Counter
from itertools import combinations
from pathlib import Path

import numpy as np
from ase.data import atomic_numbers, vdw_radii
from ase.io import read
from ase.neighborlist import neighbor_list

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {"3a/1c": "CONTCAR_3a_1c.cif", "4a/0c": "CONTCAR_4a_0c.cif"}
FORMULA = {"Li": 6, "P": 1, "O": 5, "I": 1}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def prepare(config, source):
    atoms = read(source, format="cif", store_tags=True)
    tags = atoms.info
    species = atoms.get_chemical_symbols()
    counts = Counter(species)
    require(counts["P"] and counts == {s: n * counts["P"] for s, n in FORMULA.items()},
            f"Expected Li6PO5I, found {counts}")
    require(tags["_space_group_it_number"] == 1 and tags["_atom_site_type_symbol"] == species,
            "Expected explicit P1 sites in source order")
    require(all(v == 1 for v in tags["_atom_site_occupancy"]), "Partial occupancy")
    # Keep the exact source fractions, including sites very close to the boundary.
    fractional = np.array([tags["_atom_site_fract_" + axis] for axis in "xyz"]).T
    lattice = atoms.cell.array
    cartesian = fractional @ lattice
    np.testing.assert_allclose(cartesian, atoms.positions, rtol=0, atol=1e-10)
    parameters = [tags["_cell_length_" + axis] for axis in "abc"] + [
        tags["_cell_angle_" + angle] for angle in ("alpha", "beta", "gamma")]
    np.testing.assert_allclose(atoms.cell.cellpar(), parameters, rtol=0, atol=1e-10)
    volume = atoms.get_volume()
    require(abs(volume - tags["_cell_volume"]) < 0.001, "Inconsistent cell volume")

    # ASE's integer shift S gives the actual neighbour at r_O + S @ lattice.
    # Inspect all contacts within 2 Å, rather than forcing four nearest sites.
    i, j, shifts = neighbor_list("ijS", atoms, {("P", "O"): 2.0})
    groups, used, distances, angles = [], set(), [], []
    for p, element in enumerate(species):
        if element != "P":
            continue
        rows = sorted(zip(j[i == p].tolist(), shifts[i == p].tolist()))
        ids = [o for o, _ in rows]
        require(len(rows) == len(set(ids)) == 4, f"P site {p}: expected 4 distinct O")
        require(used.isdisjoint(ids), f"P site {p}: shared oxygen in isolated PO4")
        used.update(ids)
        vectors = cartesian[ids] + np.array([s for _, s in rows]) @ lattice - cartesian[p]
        lengths = np.linalg.norm(vectors, axis=1)
        require(np.all((1.35 < lengths) & (lengths < 1.85)), f"P site {p}: P-O lengths {lengths}")
        directions = vectors / lengths[:, None]
        local = [np.degrees(np.arccos(np.clip(a @ b, -1, 1)))
                 for a, b in combinations(directions, 2)]
        require(min(local) > 90 and max(local) < 130, f"P site {p}: O-P-O angles {local}")
        # Positive barycentric weights put the P strictly inside the four O vertices.
        weights = np.linalg.solve(np.vstack([vectors.T, np.ones(4)]), [0, 0, 0, 1])
        require(np.all(weights > 0), f"P site {p}: invalid tetrahedron")
        groups.append({"p": p, "oxygen": [{"index": o, "shift": s} for o, s in rows]})
        distances.extend(lengths)
        angles.extend(local)

    free = [n for n, el in enumerate(species) if el == "O" and n not in used]
    require(len(free) == counts["P"], "Unexpected free oxygen count")
    print(f"{config}: {dict(counts)}, V={volume:.9f} Å³, {len(groups)} PO4, "
          f"free O: {[tags['_atom_site_label'][n] for n in free]}, "
          f"P-O {min(distances):.6f}–{max(distances):.6f} Å, "
          f"O-P-O {min(angles):.4f}–{max(angles):.4f}°")
    return {
        "configuration": config, "formula": "Li6PO5I",
        "cell": {"vectors": lattice.tolist(), "lengths": parameters[:3],
                 "angles": parameters[3:], "volume": volume, "cifVolume": tags["_cell_volume"]},
        "species": species, "fractional": fractional.tolist(), "cartesian": cartesian.tolist(),
        "tetrahedra": groups, "freeOxygen": free,
        # ASE data.vdw (Bondi, J. Phys. Chem. 68, 441, 1964), neutral atoms, Å.
        "vdwRadii": {el: float(vdw_radii[atomic_numbers[el]]) for el in FORMULA},
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    options = parser.parse_args()
    exports = [prepare(key, ROOT / "structures" / name) for key, name in SOURCES.items()]
    for data in exports:
        path = ROOT / "public" / "structures" / (data["configuration"].replace("/", "-") + ".json")
        text = json.dumps(data, separators=(",", ":"), allow_nan=False) + "\n"
        if options.check:
            require(path.read_text() == text, f"Outdated export: {path}")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text)
