# VarBrushEngine Documentation

## Overview

**VarBrushEngine** is a standalone JavaScript library for applying variable-width stroke profiles to arbitrary SVG paths. It enables the separation of path geometry from stroke appearance, creating reusable, transferable width profiles that can be applied to any path.

## Quick Start

### 1. Include the Library

```html
<script src="varbrushengine.js"></script>
```

### 2. Create an Instance

```javascript
const engine = new VarBrushEngine();
```

### 3. Apply a Profile to a Path

```javascript
// Define a path as an array of points
const path = [
    { x: 100, y: 100 },
    { x: 200, y: 150 },
    { x: 300, y: 100 }
];

// Define a profile
const profile = [
    { x: 0, y: 0.1 },    // Start: thin
    { x: 0.5, y: 1.0 },  // Middle: thick
    { x: 1, y: 0.1 }     // End: thin
];

// Get the outline
const outline = engine.calculateOutline(path, profile, 20, false);
// outline.leftSide and outline.rightSide contain the stroke edges
```

## Key Concepts

### What is a Profile?

A **profile** is a JSON object that describes how stroke width varies along the length of a path:

```json
{
  "multiplier": 20,
  "profile": [
    { "x": 0, "y": 0.1 },
    { "x": 0.5, "y": 1.0 },
    { "x": 1, "y": 0.1 }
  ],
  "isProfileCurved": false
}
```

- **x**: Relative position along the path (0 = start, 1 = end)
- **y**: Width factor at that position (0 = no width, 1 = normal, >1 = thicker)
- **multiplier**: Global scaling factor applied to all widths
- **isProfileCurved**: Whether to use smooth (true) or linear (false) interpolation

### What is a Path?

A **path** is simply an array of points:

```javascript
const path = [
    { x: 10, y: 20 },
    { x: 30, y: 40 },
    { x: 50, y: 35 }
];
```

### The Separation Model

VarBrushEngine enables this workflow:

```
Path (geometry)  +  Profile (appearance)  →  Rendered Stroke
```

The key advantage: **the same profile can be applied to unlimited different paths**.

## Common Use Cases

### 1. Canvas Rendering

```javascript
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const path = [/* array of points */];
const profile = [/* array of profile points */];

engine.drawToCanvas(ctx, path, profile, 20, '#3b82f6', false);
```

### 2. SVG Path Generation

```javascript
const svgPath = engine.getPathData(path, profile, 20, false);
console.log(svgPath); // "M 100 100 L 102 101 L ... Z"
```

### 3. Custom Rendering

```javascript
const outline = engine.calculateOutline(path, profile, 20, false);

// Use outline.leftSide and outline.rightSide for custom processing
outline.leftSide.forEach(point => {
    // Process each point
});
```

## Linear vs. Curved Profiles

### Linear Interpolation (isCurved = false)

Creates sharp transitions between profile points. Useful for:
- Technical drawings
- Mechanical designs
- Stylized strokes

```javascript
engine.calculateOutline(path, profile, 20, false);
```

### Curved Interpolation (isCurved = true)

Uses Catmull-Rom spline interpolation for smooth transitions. Useful for:
- Natural-looking strokes
- Calligraphic effects
- Brush-like appearance

```javascript
engine.calculateOutline(path, profile, 20, true);
```

## API Reference

For detailed API documentation, see [API.md](./API.md).

For usage examples, see [USAGE.md](./USAGE.md).

For profile format specification, see [PROFILE-FORMAT.md](./PROFILE-FORMAT.md).

For real-world examples, see [EXAMPLES.md](./EXAMPLES.md).

## Architecture

VarBrushEngine is designed with three core responsibilities:

1. **Width Interpolation** (`getWidthAt`) - Determine stroke width at any position
2. **Geometric Calculation** (`calculateOutline`) - Generate stroke outline
3. **Rendering Helpers** (`drawToCanvas`, `getPathData`) - Output to canvas or SVG

This separation enables flexibility: you can use just the outline calculation for custom rendering, or use the convenience methods for quick canvas/SVG output.

## Module Support

VarBrushEngine supports multiple module systems:

- **Browser Global**: `<script>` tag creates `window.VarBrushEngine`
- **CommonJS**: `const VarBrushEngine = require('varbrushengine.js');`
- **AMD**: `define(['varbrushengine'], function(VarBrushEngine) { ... })`

## Browser Compatibility

VarBrushEngine works in all modern browsers that support:
- ES6 Classes
- Arrow functions
- Template literals
- Canvas 2D Context (for drawing)

Tested in:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance Considerations

### Optimization Tips

1. **Reuse Engine Instance**: Create once, use many times
   ```javascript
   const engine = new VarBrushEngine();
   // Use engine multiple times
   ```

2. **Profile Caching**: Store frequently-used profiles in variables
   ```javascript
   const thinProfile = [{ x: 0, y: 0.2 }, { x: 1, y: 0.2 }];
   ```

3. **Point Count**: Fewer path points = faster rendering
   - Consider simplifying paths with high point counts
   - Typical paths: 10-500 points
   - Heavy paths: 1000+ points (may need optimization)

## Troubleshooting

### Invalid Path
**Problem**: `calculateOutline` returns `null`

**Solution**: Ensure path has at least 2 points
```javascript
if (path.length < 2) {
    console.error('Path must have at least 2 points');
}
```

### Unexpected Width Values
**Problem**: Stroke appears too thin or thick

**Solution**: Check profile values (should be 0-1.5) and multiplier
```javascript
// Profile y values should typically be between 0 and 1.5
// Multiplier should be positive
```

### Smooth Curves Not Working
**Problem**: `isCurved: true` produces unexpected results

**Solution**: Ensure profile has at least 2 points for smooth interpolation
```javascript
if (profile.length < 2) {
    console.warn('Profile should have at least 2 points for interpolation');
}
```

## Next Steps

- Read [API.md](./API.md) for complete method reference
- Check [USAGE.md](./USAGE.md) for code examples
- Explore [EXAMPLES.md](./EXAMPLES.md) for real-world applications
- See the root `index.html` for a full interactive application example

## License

MIT License - See repository for details
