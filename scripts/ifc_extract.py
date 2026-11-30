#!/usr/bin/env python3
"""
ARL-89 IFC Toolkit — Automated Model Manifest Extraction Engine (Phase C).

Extracts geometric bounding boxes, spatial structure, property sets,
quantities, and element inventories from IFC2X3/IFC4 files into the
standard ARL-89 model manifest JSON schema.

Usage:
    python3 scripts/ifc_extract.py <input.ifc> [output.json]
"""

import sys
import os
import json
import hashlib
from typing import Dict, Any, List, Optional

try:
    import ifcopenshell
    import ifcopenshell.geom
    import ifcopenshell.util.element
except ImportError as err:
    sys.stderr.write(f"Error: Missing IfcOpenShell dependencies: {err}\n")
    sys.exit(1)


def canonical_hash(path: str) -> str:
    """Calculate the canonical SHA-256 hash normalizing line endings."""
    with open(path, "rb") as f:
        content = f.read()
    normalized = content.replace(b"\r\n", b"\n")
    return hashlib.sha256(normalized).hexdigest()


def extract_manifest(ifc_path: str) -> Dict[str, Any]:
    """Parse IFC file and extract comprehensive model manifest."""
    if not os.path.exists(ifc_path):
        raise FileNotFoundError(f"IFC file not found: {ifc_path}")

    file_sha = canonical_hash(ifc_path)
    file_size = os.path.getsize(ifc_path)

    model = ifcopenshell.open(ifc_path)
    schema = model.schema

    # 1. Project Information
    project = model.by_type("IfcProject")
    project_name = project[0].Name if project and project[0].Name else os.path.basename(ifc_path)

    # 2. Geometric settings
    geom_settings = ifcopenshell.geom.settings()
    geom_settings.set(geom_settings.USE_WORLD_COORDS, True)

    products = model.by_type("IfcProduct")
    counts: Dict[str, int] = {}
    objects: List[Dict[str, Any]] = []
    elements_table: List[Dict[str, Any]] = []

    overall_min = [float("inf"), float("inf"), float("inf")]
    overall_max = [float("-inf"), float("-inf"), float("-inf")]

    for prod in products:
        ifc_type = prod.is_a()
        counts[ifc_type] = counts.get(ifc_type, 0) + 1

        # Skip spatial structure roots from individual geometric bounding lists
        if ifc_type in ("IfcProject", "IfcSite", "IfcBuilding", "IfcBuildingStorey"):
            continue

        express_id = int(prod.id())
        global_id = str(prod.GlobalId or "")
        name = str(prod.Name or f"{ifc_type} #{express_id}")
        obj_type = str(getattr(prod, "ObjectType", "") or "")
        tag = str(getattr(prod, "Tag", "") or "")
        predefined_type = str(getattr(prod, "PredefinedType", "") or "")
        description = str(getattr(prod, "Description", "") or "")

        # Property sets
        try:
            psets = ifcopenshell.util.element.get_psets(prod)
        except Exception:
            psets = {}

        # Geometry bounds
        bounds_data = None
        try:
            if prod.Representation:
                shape = ifcopenshell.geom.create_shape(geom_settings, prod)
                verts = shape.geometry.verts
                if verts:
                    xs = verts[0::3]
                    ys = verts[1::3]
                    zs = verts[2::3]
                    b_min = [float(min(xs)), float(min(ys)), float(min(zs))]
                    b_max = [float(max(xs)), float(max(ys)), float(max(zs))]
                    b_size = [
                        round(b_max[0] - b_min[0], 4),
                        round(b_max[1] - b_min[1], 4),
                        round(b_max[2] - b_min[2], 4),
                    ]
                    bounds_data = {
                        "min": [round(v, 4) for v in b_min],
                        "max": [round(v, 4) for v in b_max],
                        "size": b_size,
                    }

                    for i in range(3):
                        if b_min[i] < overall_min[i]:
                            overall_min[i] = b_min[i]
                        if b_max[i] > overall_max[i]:
                            overall_max[i] = b_max[i]
        except Exception:
            bounds_data = None

        item_record = {
            "expressID": express_id,
            "globalId": global_id,
            "name": name,
            "ifcType": ifc_type,
            "objectType": obj_type,
            "tag": tag,
            "predefinedType": predefined_type,
            "description": description,
            "psets": psets,
        }
        if bounds_data:
            item_record["bounds"] = bounds_data

        objects.append(item_record)

    # Calculate overall model bounds
    if overall_min[0] == float("inf"):
        overall_min = [0.0, 0.0, 0.0]
        overall_max = [0.0, 0.0, 0.0]

    model_bounds = {
        "min": [round(v, 4) for v in overall_min],
        "max": [round(v, 4) for v in overall_max],
        "size": [
            round(overall_max[0] - overall_min[0], 4),
            round(overall_max[1] - overall_min[1], 4),
            round(overall_max[2] - overall_min[2], 4),
        ],
    }

    # Consolidated elements schedule
    class_groups: Dict[str, Dict[str, Any]] = {}
    for obj in objects:
        key = f"{obj['ifcType']}:{obj['name']}"
        if key not in class_groups:
            class_groups[key] = {
                "type": obj["ifcType"],
                "name": obj["name"],
                "count": 0,
                "specification": obj.get("objectType") or obj.get("description") or obj["ifcType"],
            }
        class_groups[key]["count"] += 1
    elements_table = sorted(list(class_groups.values()), key=lambda x: (x["type"], x["name"]))

    manifest: Dict[str, Any] = {
        "schemaVersion": 3,
        "source": f"IfcOpenShell {ifcopenshell.__version__} procedural extraction",
        "ifcSchema": schema,
        "ifcSha256": file_sha,
        "fileSize": file_size,
        "project": {
            "name": project_name,
            "totalProducts": len(products),
            "inventoriedElements": len(objects),
        },
        "dimensions": {
            "footprint": [model_bounds["size"][0], model_bounds["size"][1]],
            "height": model_bounds["size"][2],
            "modelBounds": model_bounds,
        },
        "counts": counts,
        "elements": elements_table,
        "geometry": {
            "modelObjects": objects,
        },
    }

    return manifest


def main():
    if len(sys.argv) < 2:
        sys.stderr.write("Usage: python3 scripts/ifc_extract.py <input.ifc> [output.json]\n")
        sys.exit(1)

    input_path = sys.argv[1]
    output_path = sys.argv[2] if len(sys.argv) > 2 else None

    try:
        manifest = extract_manifest(input_path)
        output_json = json.dumps(manifest, indent=2, ensure_ascii=False)

        if output_path:
            with open(output_path, "w", encoding="utf-8") as out_file:
                out_file.write(output_json)
            print(f"Extraction successful: written to {output_path} ({len(manifest['geometry']['modelObjects'])} objects)")
        else:
            print(output_json)

    except Exception as e:
        sys.stderr.write(f"Extraction failed: {e}\n")
        import traceback
        traceback.print_exc(file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
