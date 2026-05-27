# SVGPathProfile

**A system for separating SVG path geometry from reusable stroke-width behavior.**

Create, save, share, and reapply variable-width profiles to SVG paths using a portable JSON format.

---

## Overview

SVGPathProfile is an experimental vector graphics system that treats stroke appearance as reusable data.

Instead of embedding width information into a final rendered shape, SVGPathProfile stores stroke-width behavior as an independent JSON profile that can be exported, shared, imported, modified, and reapplied to existing artwork.

The result is a non-destructive workflow where path geometry and stroke appearance remain separate assets.

This project explores a simple idea:

> A stroke should not just be a shape.
>
> A stroke should be a path plus a reusable profile describing how width changes along that path.

The concept is inspired by variable-width profiles found in professional illustration software, but implemented in a format that is portable, editable, and suitable for web-based SVG workflows.

---

## Why This Exists

Modern vector tools often allow artists to create strokes that vary in width along their length.

However, once exported or converted, the original stroke logic is frequently lost.

Typical approaches fall into two categories:

### Canvas-Based Rendering

- Produces raster output
- Width behavior becomes baked into pixels
- Difficult to reuse stroke definitions
- Not ideal for vector workflows

### Expanded SVG Shapes

- Fully vector
- Preserves final appearance
- Loses editable width behavior
- Cannot easily transfer stroke logic to other paths

SVGPathProfile explores a third approach:

- Preserve vector geometry
- Preserve stroke behavior
- Keep both separate
- Allow width profiles to become reusable assets

---

## Core Concept

A width profile is stored independently from the SVG path as portable JSON.

Example:

```json
{
  "multiplier": 71,
  "profile": [
    { "x": 0.0, "y": 0.1 },
    { "x": 0.2, "y": 0.8 },
    { "x": 0.325, "y": 1.063 },
    { "x": 0.429, "y": 0.273 },
    { "x": 0.587, "y": 0.618 },
    { "x": 0.8, "y": 0.330 },
    { "x": 1.0, "y": 0.1 }
  ],
  "isProfileCurved": true
}
```

### Structure

| Property | Description |
|-----------|-------------|
| multiplier | Global width scaling factor |
| profile | Collection of width control points |
| x | Relative position along path (0 → 1) |
| y | Width value at that position |
| isProfileCurved | Enables smooth interpolation between points |

The same profile can be:

- Saved
- Shared
- Imported
- Modified
- Reapplied

without changing the underlying SVG path.

This creates a clean separation between:

### Geometry

```text
SVG Path
```

and

### Appearance

```text
Width Profile JSON
```

allowing artwork to be restyled without redrawing.

---

## Current Features

### Interactive Width Profile Editor

Create and modify width profiles visually.

Features include:

- Add profile points
- Remove profile points
- Drag width handles
- Live visual updates
- Width multiplier adjustment

---

### Linear Profile Interpolation

Create profiles with sharp and precise width transitions.

Useful for:

- Technical illustration
- Mechanical drawing
- Stylized graphics

---

### Curved Profile Interpolation

Generate smoother transitions between profile points.

Useful for:

- Brush effects
- Organic shapes
- Calligraphic strokes
- Natural-looking width variation

---

### JSON Export

Export profile definitions into portable JSON files.

Benefits:

- Easy sharing
- Version-control friendly
- Reusable assets
- Human-readable format

---

### JSON Import

Load previously saved profile definitions.

Imported profiles become immediately editable and reusable.

---

### Reapply Profiles to Existing Artwork

One of the central concepts of the project.

Users can:

1. Draw artwork
2. Create or import a profile
3. Apply that profile to existing strokes

The underlying geometry remains unchanged while the stroke appearance updates.

This demonstrates the separation of:

- Shape
- Style

---

### Multi-Stroke Workflow

Profiles can be applied across multiple strokes simultaneously.

This allows rapid experimentation with style changes throughout an illustration.

---

### Fully Vector-Based Rendering

SVGPathProfile maintains vector geometry throughout the workflow.

No rasterization is required.

---

## Example Workflow

### Step 1

Create a width profile.

### Step 2

Export the profile as JSON.

### Step 3

Draw one or more paths.

### Step 4

Import a saved profile.

### Step 5

Apply the profile.

### Result

Existing artwork instantly adopts the new width behavior while preserving the original path geometry.

---

## Technical Approach

Each stroke consists of two independent components.

### Path Geometry

```text
[(x1,y1), (x2,y2), (x3,y3), ...]
```

and

### Width Profile

```text
Position → Width Mapping
```

During rendering:

1. Path length is calculated
2. Relative position is determined
3. Width profile is sampled
4. Offset geometry is generated
5. Final vector outline is rendered

The width profile remains reusable throughout the process.

---

## What Makes This Different?

Most SVG workflows focus on storing final appearance.

SVGPathProfile focuses on storing reusable behavior.

Instead of:

```text
Path → Final Shape
```

the workflow becomes:

```text
Path
+
Reusable Width Profile
=
Rendered Stroke
```

This allows profiles to become portable design assets that can be transferred across artwork and applications.

---

# Future Direction

The current repository serves as a proof of concept and experimentation platform.

Several future directions are being explored.

---

## Standalone JavaScript Library

Highest-priority future milestone.

Example usage:

```javascript
const profile = await loadProfile("profile.json");

applyProfile(svgPath, profile);
```

Potential applications:

- SVG editors
- Diagramming tools
- Scientific visualization
- CAD interfaces
- Creative coding
- Generative art systems
- Browser-based illustration tools

---

## Profile Libraries

Reusable collections of stroke profiles.

Examples:

- Technical
- Marker
- Brush
- Calligraphy
- Organic
- Scientific annotation
- Drafting styles

---

## SVG Metadata Integration

Exploration of storing profile references directly inside SVG files.

Potential benefits:

- Self-contained documents
- Easier sharing
- Better interoperability
- Portable styling workflows

---

## Programmatic APIs

Future APIs may allow profile generation through code.

Examples:

```javascript
generateProfile({
    type: "taper",
    strength: 0.8
});
```

or

```javascript
generateProfile({
    type: "noise",
    frequency: 4
});
```

---

## Procedural Profile Generation

Automatic profile creation using:

- Mathematical functions
- Noise generators
- Parametric systems
- Rule-based algorithms

---

## Profile Repositories

Community-driven collections of reusable profile definitions.

Possible capabilities:

- Upload profiles
- Share profiles
- Download profiles
- Rate profiles
- Build custom libraries

---

## Generative Art Applications

Profiles can become an artistic parameter in algorithmic artwork.

Potential applications:

- Plotter art
- SVG generators
- Procedural illustration
- Computational design
- Creative coding systems

---

## Research Exploration

A longer-term research direction involves recovering editable stroke behavior from existing artwork.

Rather than storing only final shapes, future systems could attempt to reconstruct:

- Original paths
- Width profiles
- Stroke logic

from completed vector graphics.

This remains experimental and is not part of the current implementation roadmap.

---

## Contributing

Feedback, ideas, issues, and pull requests are welcome.

Areas of interest include:

- SVG rendering
- Computational geometry
- Vector graphics
- Browser graphics
- Creative coding
- CAD systems
- Scientific visualization
- Generative art

---

## Status

### Active Proof of Concept

Current release includes:

- Interactive width profile editor
- Linear profile interpolation
- Curved profile interpolation
- JSON profile export
- JSON profile import
- Profile reapplication to existing strokes
- Multi-stroke workflow
- Fully vector-based rendering

Planned:

- Standalone JavaScript library
- SVG metadata integration
- Profile preset collections
- Programmatic profile APIs
- Advanced SVG interoperability

---

## License

MIT License
