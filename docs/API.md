# VarBrushEngine API Reference

## Table of Contents

1. [Constructor](#constructor)
2. [Methods](#methods)
3. [Properties](#properties)
4. [Return Values](#return-values)

---

## Constructor

### `new VarBrushEngine()`

Creates a new instance of VarBrushEngine.

**Returns**: VarBrushEngine instance

**Example**:
```javascript
const engine = new VarBrushEngine();
```

---

## Methods

### `getWidthAt(percent, profileData, isCurved)`

Calculates the width factor at a specific position along a path by interpolating the profile.

**Parameters**:
- `percent` (number): Relative position along the path, from 0 (start) to 1 (end)
  - Range: 0 to 1
  - 0 = beginning of path
  - 0.5 = middle of path
  - 1 = end of path
- `profileData` (Array): Array of profile points with structure `{ x: number, y: number }`
  - x: relative position (0-1)
  - y: width factor at that position
  - Example: `[{ x: 0, y: 0.1 }, { x: 1, y: 0.1 }]`
- `isCurved` (boolean): Interpolation method
  - `false` = linear interpolation (sharp transitions)
  - `true` = Catmull-Rom spline interpolation (smooth curves)

**Returns**: (number) Width factor at the given position

**Example**:
```javascript
const profile = [
    { x: 0, y: 0.2 },
    { x: 0.5, y: 1.0 },
    { x: 1, y: 0.2 }
];

const width = engine.getWidthAt(0.25, profile, false);
// Linear interpolation: ~0.6
```

**Notes**:
- Width factor is typically between 0 and 1.5
- Value of 1.0 means normal width
- Value of 0.5 means half width
- Value of 1.5 means 1.5x width

---

### `calculateOutline(points, profile, multiplier, isCurved)`

Calculates the left and right edges of a stroke by applying a profile to a path.

This is the core method that generates the geometric outline of a variable-width stroke.

**Parameters**:
- `points` (Array): Array of path points with structure `{ x: number, y: number }`
  - Minimum 2 points required
  - Example: `[{ x: 10, y: 20 }, { x: 30, y: 40 }]`
- `profile` (Array): Array of profile points with structure `{ x: number, y: number }`
  - x: relative position along path (0-1)
  - y: width factor
  - Example: `[{ x: 0, y: 0.1 }, { x: 0.5, y: 1.0 }, { x: 1, y: 0.1 }]`
- `multiplier` (number): Global width scaling factor
  - Range: any positive number
  - 10 = thin strokes
  - 20 = medium strokes (default)
  - 50+ = thick strokes
- `isCurved` (boolean): Interpolation method
  - `false` = linear interpolation
  - `true` = smooth Catmull-Rom interpolation

**Returns**: (Object|null)
- Success: `{ leftSide: Array, rightSide: Array }`
  - `leftSide`: Array of points forming the left edge
  - `rightSide`: Array of points forming the right edge
  - Each point has structure `{ x: number, y: number }`
- Failure: `null` (if points.length < 2)

**Example**:
```javascript
const path = [
    { x: 100, y: 100 },
    { x: 200, y: 150 },
    { x: 300, y: 100 }
];

const profile = [
    { x: 0, y: 0.5 },
    { x: 1, y: 0.5 }
];

const outline = engine.calculateOutline(path, profile, 20, false);

if (outline) {
    console.log('Left edge points:', outline.leftSide);
    console.log('Right edge points:', outline.rightSide);
}
```

---

### `getPathData(points, profile, multiplier, isCurved)`

Generates SVG path data from a path and profile.

This is a convenience method that combines `calculateOutline` with SVG path formatting.

**Parameters**:
- `points` (Array): Array of path points
- `profile` (Array): Array of profile points
- `multiplier` (number): Global width scaling factor
- `isCurved` (boolean): Interpolation method

**Returns**: (string|null)
- Success: SVG path data string (e.g., "M 100 100 L 102 101 L ... Z")
- Failure: `null` (if outline calculation fails)

**Example**:
```javascript
const path = [{ x: 10, y: 10 }, { x: 100, y: 50 }];
const profile = [{ x: 0, y: 0.3 }, { x: 1, y: 0.3 }];

const svgPath = engine.getPathData(path, profile, 15, false);

// Use in SVG:
// <path d="M 10 10 L 102 50 L 98 50 L 8 10 Z" fill="blue"/>
```

---

### `drawToCanvas(context, points, profile, multiplier, color, isCurved)`

Renders a variable-width stroke directly to a 2D canvas context.

This is a convenience method for quick canvas rendering.

**Parameters**:
- `context` (CanvasRenderingContext2D): 2D canvas rendering context
  - Obtained from `canvas.getContext('2d')`
- `points` (Array): Array of path points
- `profile` (Array): Array of profile points
- `multiplier` (number): Global width scaling factor
- `color` (string): Fill color (any CSS color value)
  - Named colors: 'red', 'blue', '#3b82f6'
  - RGB: 'rgb(255, 0, 0)'
  - RGBA: 'rgba(0, 0, 255, 0.5)'
- `isCurved` (boolean): Interpolation method

**Returns**: (undefined) Draws directly to canvas

**Example**:
```javascript
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const path = [
    { x: 50, y: 50 },
    { x: 150, y: 100 },
    { x: 200, y: 50 }
];

const profile = [
    { x: 0, y: 0.2 },
    { x: 0.5, y: 1.0 },
    { x: 1, y: 0.2 }
];

engine.drawToCanvas(ctx, path, profile, 25, '#3b82f6', true);
```

---

## Properties

### `defaultProfile`

The default width profile used for new instances.

**Type**: Array

**Value**:
```javascript
[
    { x: 0, y: 0.1 },
    { x: 0.2, y: 0.8 },
    { x: 0.8, y: 0.8 },
    { x: 1, y: 0.1 }
]
```

**Example**:
```javascript
const engine = new VarBrushEngine();
console.log(engine.defaultProfile);
// Creates a profile that's thin at ends, thick in middle

const newStroke = {
    path: myPath,
    profile: engine.defaultProfile,
    multiplier: 20
};
```

---

## Return Values

### Outline Object

Returned by `calculateOutline`:

```javascript
{
    leftSide: [
        { x: number, y: number },
        { x: number, y: number },
        // ... more points
    ],
    rightSide: [
        { x: number, y: number },
        { x: number, y: number },
        // ... more points
    ]
}
```

The outline object contains the two sides of the stroke:
- **leftSide**: Points forming the left edge (first point connects to outline start)
- **rightSide**: Points forming the right edge (processed in reverse for correct polygon order)

The `leftSide` and `rightSide` together form a closed polygon when combined properly.

---

## Usage Patterns

### Pattern 1: Simple Canvas Drawing

```javascript
const engine = new VarBrushEngine();

// Draw directly to canvas
engine.drawToCanvas(
    ctx,
    [{ x: 0, y: 0 }, { x: 100, y: 50 }],
    [{ x: 0, y: 0.5 }, { x: 1, y: 0.5 }],
    20,
    '#000000',
    false
);
```

### Pattern 2: Generate SVG

```javascript
const engine = new VarBrushEngine();

// Get SVG path data
const d = engine.getPathData(
    points,
    profile,
    20,
    false
);

// Create SVG element
const svg = `<svg><path d="${d}" fill="blue"/></svg>`;
```

### Pattern 3: Custom Rendering

```javascript
const engine = new VarBrushEngine();

// Get outline for custom processing
const outline = engine.calculateOutline(points, profile, 20, false);

if (outline) {
    // Custom processing
    outline.leftSide.forEach((point, i) => {
        // Process each point
    });
}
```

### Pattern 4: Batch Processing

```javascript
const engine = new VarBrushEngine(); // Create once

const paths = [/* array of paths */];
const profile = [/* profile */];

// Apply same profile to multiple paths
paths.forEach(path => {
    const outline = engine.calculateOutline(path, profile, 20, false);
    // Process outline
});
```

---

## Error Handling

Most methods return `null` on error (specifically when path has < 2 points):

```javascript
const outline = engine.calculateOutline([], profile, 20, false);
if (!outline) {
    console.error('Path must have at least 2 points');
}
```

For robustness, always check for null:

```javascript
const outline = engine.calculateOutline(points, profile, 20, false);
if (outline) {
    // Use outline
} else {
    console.error('Failed to calculate outline');
}
```

---

## Performance Notes

- **Method**: `getWidthAt` - Very fast, suitable for real-time use
- **Method**: `calculateOutline` - Fast for typical paths (10-500 points)
- **Method**: `drawToCanvas` - Fast, directly outputs to canvas
- **Method**: `getPathData` - Fast, generates string output

For best performance:
1. Create engine instance once, reuse it
2. Cache profiles you use frequently
3. Simplify paths with 1000+ points if possible

---

## Browser Support

All methods work in modern browsers supporting:
- ES6 Classes
- Canvas 2D Context API
- Template literals

Tested: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

---

## See Also

- [USAGE.md](./USAGE.md) - Practical usage examples
- [EXAMPLES.md](./EXAMPLES.md) - Real-world code examples
- [PROFILE-FORMAT.md](./PROFILE-FORMAT.md) - Profile JSON specification
