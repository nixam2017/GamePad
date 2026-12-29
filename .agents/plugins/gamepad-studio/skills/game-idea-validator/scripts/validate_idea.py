#!/usr/bin/env python3
"""Deterministic GamePad Idea Validator: scores orthogonality & hard gates."""

from __future__ import annotations

import argparse
import json
import pathlib
import sys
from typing import Any

# Built-in curated fingerprints for existing GamePad titles; unknown titles
# added to data/games.json later are derived automatically from metadata.
KNOWN_FINGERPRINTS: dict[str, dict[str, Any]] = {
    "neon-snake": {
        "primaryVerbs": ["steer", "dodge", "collect"],
        "worldSpace": "discrete-grid",
        "tensionType": "collision-speed",
        "inputStyle": "dpad-steer",
        "audioRole": "optional-juice",
        "palette": "dark-neon",
    },
    "brick-breaker": {
        "primaryVerbs": ["deflect", "bounce", "destroy", "catch"],
        "worldSpace": "arena-bounce",
        "tensionType": "drop-lives",
        "inputStyle": "paddle-track",
        "audioRole": "optional-juice",
        "palette": "dark-neon",
    },
    "astro-2048": {
        "primaryVerbs": ["slide", "merge", "plan"],
        "worldSpace": "turn-grid-4x4",
        "tensionType": "no-moves-left",
        "inputStyle": "swipe-grid",
        "audioRole": "optional-juice",
        "palette": "dark-cosmic",
    },
    "snap-jar": {
        "primaryVerbs": ["drop", "aim", "merge", "unbolt"],
        "worldSpace": "gravity-jar",
        "tensionType": "overflow-rim",
        "inputStyle": "aim-drop",
        "audioRole": "cue-assist",
        "palette": "warm-honey",
    },
    "sprout-lab": {
        "primaryVerbs": ["paint", "mix", "discover", "experiment"],
        "worldSpace": "cellular-tank",
        "tensionType": "none-curiosity",
        "inputStyle": "free-paint",
        "audioRole": "optional-juice",
        "palette": "cedar-slate",
    },
    "oops-express": {
        "primaryVerbs": ["drive", "balance", "hop", "swing"],
        "worldSpace": "side-track",
        "tensionType": "flip-prank",
        "inputStyle": "gas-brake-hop",
        "audioRole": "cue-assist",
        "palette": "sky-cardboard",
    },
}

WEIGHTS = {
    "primaryVerbs": 25.0,
    "worldSpace": 20.0,
    "tensionType": 15.0,
    "inputStyle": 12.0,
    "categoryTags": 10.0,
    "playersAudio": 10.0,
    "palette": 8.0,
}


def norm(s: Any) -> str:
    return str(s or "").strip().lower()


def jaccard(a: list[str], b: list[str]) -> float:
    sa = {norm(x) for x in a if norm(x)}
    sb = {norm(x) for x in b if norm(x)}
    if not sa and not sb:
        return 0.0
    return len(sa & sb) / len(sa | sb)


def palette_family(p: str) -> str:
    p = norm(p)
    if any(k in p for k in ("dark", "neon", "cyber", "cosmic", "night")):
        return "dark"
    if any(k in p for k in ("warm", "honey", "cream", "pastel", "storybook")):
        return "warm"
    if any(k in p for k in ("bright", "sky", "coral", "stage", "teal", "concert")):
        return "bright"
    if any(k in p for k in ("cedar", "slate", "earth", "wood")):
        return "earthy"
    return p


def enrich_entry(raw: dict[str, Any]) -> dict[str, Any]:
    gid = raw.get("id", "")
    base = dict(KNOWN_FINGERPRINTS.get(gid, {}))

    if "primaryVerbs" not in base:
        base["primaryVerbs"] = raw.get("primaryVerbs") or raw.get("tags") or [raw.get("category", "play")]
    if "worldSpace" not in base:
        base["worldSpace"] = raw.get("worldSpace") or norm(raw.get("category", "unknown"))
    if "tensionType" not in base:
        base["tensionType"] = raw.get("tensionType") or "unknown"
    if "inputStyle" not in base:
        base["inputStyle"] = raw.get("inputStyle") or "unknown"
    if "audioRole" not in base:
        base["audioRole"] = raw.get("audioRole") or "optional-juice"
    if "palette" not in base:
        base["palette"] = raw.get("palette") or "unknown"

    return {
        "id": gid,
        "title": raw.get("title", gid),
        "category": raw.get("category", "Other"),
        "tags": raw.get("tags", []),
        "players": raw.get("players", "1 Player"),
        **base,
        "safety": raw.get("safety", {}),
    }


def pairwise_similarity(cand: dict[str, Any], other: dict[str, Any]) -> tuple[float, dict[str, float]]:
    dims: dict[str, float] = {}

    dims["primaryVerbs"] = WEIGHTS["primaryVerbs"] * jaccard(cand["primaryVerbs"], other["primaryVerbs"])

    c_ws, o_ws = norm(cand["worldSpace"]), norm(other["worldSpace"])
    if c_ws == o_ws:
        dims["worldSpace"] = WEIGHTS["worldSpace"]
    elif c_ws.split("-")[-1] == o_ws.split("-")[-1] and "grid" in c_ws:
        dims["worldSpace"] = WEIGHTS["worldSpace"] * 0.55
    else:
        dims["worldSpace"] = 0.0

    dims["tensionType"] = WEIGHTS["tensionType"] if norm(cand["tensionType"]) == norm(other["tensionType"]) else 0.0
    dims["inputStyle"] = WEIGHTS["inputStyle"] if norm(cand["inputStyle"]) == norm(other["inputStyle"]) else 0.0

    cat_match = 1.0 if norm(cand["category"]) == norm(other["category"]) else 0.0
    tag_sim = jaccard(cand["tags"], other["tags"])
    dims["categoryTags"] = WEIGHTS["categoryTags"] * (0.65 * cat_match + 0.35 * tag_sim)

    p_match = 1.0 if norm(cand["players"]) == norm(other["players"]) else 0.0
    a_match = 1.0 if norm(cand["audioRole"]) == norm(other["audioRole"]) else 0.0
    dims["playersAudio"] = WEIGHTS["playersAudio"] * (0.5 * p_match + 0.5 * a_match)

    c_pal, o_pal = norm(cand["palette"]), norm(other["palette"])
    if c_pal == o_pal:
        dims["palette"] = WEIGHTS["palette"]
    elif palette_family(c_pal) == palette_family(o_pal):
        dims["palette"] = WEIGHTS["palette"] * 0.45
    else:
        dims["palette"] = 0.0

    total = round(sum(dims.values()), 2)
    return total, {k: round(v, 2) for k, v in dims.items()}


def check_hard_gates(cand: dict[str, Any], existing: list[dict[str, Any]]) -> list[str]:
    failures: list[str] = []
    cid = norm(cand["id"])
    ctitle = norm(cand["title"])

    for ex in existing:
        if cid and norm(ex["id"]) == cid:
            failures.append(f"Duplicate id '{cand['id']}'")
        if ctitle and norm(ex["title"]) == ctitle:
            failures.append(f"Duplicate title '{cand['title']}'")

    safety = cand.get("safety") or {}
    for flag in ("offlineStatic", "noChat", "noAds", "noGore"):
        if safety.get(flag) is not True:
            failures.append(f"Safety/static gate '{flag}' must be true")

    if norm(cand.get("audioRole")) == "core-gameplay" and safety.get("mutedPlayable") is not True:
        failures.append("Core-audio game must declare safety.mutedPlayable=true (visual cues for muted play)")

    return failures


def evaluate_candidate(cand_raw: dict[str, Any], existing: list[dict[str, Any]]) -> dict[str, Any]:
    cand = enrich_entry(cand_raw)
    comparisons = []
    for ex in existing:
        sim, dims = pairwise_similarity(cand, ex)
        comparisons.append({
            "againstId": ex["id"],
            "againstTitle": ex["title"],
            "similarity": sim,
            "dimensions": dims,
        })

    comparisons.sort(key=lambda c: c["similarity"], reverse=True)
    max_sim = comparisons[0]["similarity"] if comparisons else 0.0
    avg_sim = sum(c["similarity"] for c in comparisons) / len(comparisons) if comparisons else 0.0
    effective_overlap = 0.65 * max_sim + 0.35 * avg_sim
    orthogonality = max(0, min(100, round(100 - effective_overlap)))

    gate_failures = check_hard_gates(cand, existing)
    if gate_failures:
        verdict = "REJECT (HARD GATE)"
    elif orthogonality >= 80:
        verdict = "STRONG ADDITION"
    elif orthogonality >= 60:
        verdict = "ACCEPTABLE VARIANT"
    else:
        verdict = "HIGH OVERLAP"

    return {
        "id": cand["id"],
        "title": cand["title"],
        "category": cand["category"],
        "players": cand["players"],
        "audioRole": cand["audioRole"],
        "orthogonalityScore": orthogonality,
        "maxSimilarity": round(max_sim, 2),
        "avgSimilarity": round(avg_sim, 2),
        "closestGame": comparisons[0]["againstTitle"] if comparisons else "None",
        "closestBreakdown": comparisons[0]["dimensions"] if comparisons else {},
        "allComparisons": comparisons,
        "gateFailures": gate_failures,
        "verdict": verdict,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate GamePad game ideas for orthogonality & safety.")
    parser.add_argument("--catalog", required=True, help="Path to data/games.json")
    parser.add_argument("--candidates", required=True, help="Path to JSON file containing candidate object or array")
    parser.add_argument("--backlog", help="Optional JSON array of unbuilt backlog pitches to also avoid overlapping")
    parser.add_argument("--json", action="store_true", help="Output JSON instead of Markdown")
    args = parser.parse_args()

    catalog_data = json.loads(pathlib.Path(args.catalog).read_text(encoding="utf-8"))
    existing = [enrich_entry(g) for g in catalog_data.get("games", [])]

    if args.backlog:
        backlog_raw = json.loads(pathlib.Path(args.backlog).read_text(encoding="utf-8"))
        if isinstance(backlog_raw, list):
            existing.extend(enrich_entry(b) for b in backlog_raw)

    cand_raw = json.loads(pathlib.Path(args.candidates).read_text(encoding="utf-8"))
    cand_list = cand_raw if isinstance(cand_raw, list) else [cand_raw]

    results = [evaluate_candidate(c, existing) for c in cand_list]
    results.sort(key=lambda r: (len(r["gateFailures"]) > 0, -r["orthogonalityScore"]))

    if args.json:
        print(json.dumps(results, indent=2))
        return 0

    print(f"# GamePad Idea Validation Report ({len(existing)} existing/backlog titles checked)\n")
    print("| Rank | Idea | Category | Players | Orthogonality | Max Overlap | Closest Title | Avg Overlap | Verdict |")
    print("| :---: | :--- | :--- | :--- | :---: | :---: | :--- | :---: | :--- |")
    for idx, r in enumerate(results, start=1):
        print(
            f"| {idx} | **{r['title']}** | `{r['category']}` | {r['players']} | "
            f"**{r['orthogonalityScore']}/100** | {r['maxSimilarity']} | {r['closestGame']} | "
            f"{r['avgSimilarity']} | **{r['verdict']}** |"
        )

    print("\n## Closest-Neighbor Breakdown\n")
    for r in results:
        print(f"### {r['title']} (`{r['id']}`) — {r['orthogonalityScore']}/100 ({r['verdict']})")
        if r["gateFailures"]:
            print("- **Gate Failures:** " + "; ".join(r["gateFailures"]))
        else:
            print("- **Hard Gates:** PASS (offline static, safe for ages 8–10, unique ID/title)")
        nz = {k: v for k, v in r["closestBreakdown"].items() if v > 0}
        if nz:
            parts = ", ".join(f"`{k}`: {v}" for k, v in nz.items())
            print(f"- **Overlap vs `{r['closestGame']}`:** {parts}")
        else:
            print(f"- **Overlap vs `{r['closestGame']}`:** Zero shared dimensions!")
        print()
    return 0


if __name__ == "__main__":
    sys.exit(main())
