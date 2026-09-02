# VarBrushEngine Usage Guide

This guide provides practical code examples for common tasks using VarBrushEngine.

## Table of Contents

1. [Setup](#setup)
2. [Drawing on Canvas](#drawing-on-canvas)
3. [Generating SVG](#generating-svg)
4. [Working with Profiles](#working-with-profiles)
5. [Advanced Techniques](#advanced-techniques)
6. [Integration Examples](#integration-examples)

---

## Setup

### Browser HTML

```html
<!DOCTYPE html>
<html>
<head>
    <title>VarBrushEngine Example</title>
</head>
<body>
    <canvas id="myCanvas"></canvas>
    
    <!-- Load the library -->
    <script src="varbrushengine.js"></script>
    
    <!-- Your code -->
    <script>
        const engine = new VarBrushEngine();
        // Use engine here
    </script>
</body>
</html>
```

### Node.js / Module

```javascript
const VarBrushEngine = require('./varbrushengine.js');
const engine = new VarBrushEngine();
```

---

## Drawing on Canvas

### Basic Canvas Drawing

```javascript
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');
const engine = new VarBrushEngine();

// Define path: straight line from (50, 50) to (150, 50)
const path = [
    { x: 50, y: 50 },
    { x: 150, y: 50 }
];

// Define profile: thin → thick → thin
const profile = [
    { x: 0, y: 0.3 },
    { x: 0.5, y: 1.0 },
    { x: 1, y: 0.3 }
];

// Draw to canvas
engine.drawToCanvas(ctx, path, profile, 20, '#3b82f6', false);
```

### Curved Path Example

```javascript
const engine = new VarBrushEngine();
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

// Curved path: wave-like shape
const path = [];
for (let i = 0; i <= 100; i++) {
    path.push({
        x: 100 + i * 2,
        y: 150 + Math.sin(i / 10) * 30
    });
}

const profile = [
    { x: 0, y: 0.5 },
    { x: 1, y: 0.5 }
];

engine.drawToCanvas(ctx, path, profile, 15, '#ef4444', false);
```

### Multiple Strokes

```javascript
const engine = new VarBrushEngine();
const ctx = canvas.getContext('2d');

// Stroke 1: Horizontal line
engine.drawToCanvas(
    ctx,
    [{ x: 50, y: 50 }, { x: 200, y: 50 }],
    [{ x: 0, y: 0.3 }, { x: 1, y: 0.3 }],
    20,
    '#3b82f6',
    false
);

// Stroke 2: Vertical line
engine.drawToCanvas(
    ctx,
    [{ x: 100, y: 100 }, { x: 100, y: 250 }],
    [{ x: 0, y: 0.5 }, { x: 0.5, y: 1.0 }, { x: 1, y: 0.5 }],
    25,
    '#ef4444',
    false
);
```

### Real-time Drawing with Mouse

```javascript
const engine = new VarBrushEngine();
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

let isDrawing = false;
let currentPath = [];

const profile = [
    { x: 0, y: 0.4 },
    { x: 0.5, y: 1.0 },
    { x: 1, y: 0.4 }
];

canvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    currentPath = [{ x: e.offsetX, y: e.offsetY }];
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    
    currentPath.push({ x: e.offsetX, y: e.offsetY });
    
    if (currentPath.length >= 2) {
        // Redraw canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        engine.drawToCanvas(ctx, currentPath, profile, 20, '#3b82f6', false);
    }
});

canvas.addEventListener('mouseup', () => {
    isDrawing = false;
});
```

---

## Generating SVG

### Basic SVG Generation

```javascript
const engine = new VarBrushEngine();

const path = [
    { x: 50, y: 50 },
    { x: 150, y: 75 },
    { x: 250, y: 50 }
];

const profile = [
    { x: 0, y: 0.2 },
    { x: 0.5, y: 1.0 },
    { x: 1, y: 0.2 }
];

// Get SVG path data
const pathData = engine.getPathData(path, profile, 30, false);

// Create SVG element
const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="300" height="100">
        <path d="${pathData}" fill="#3b82f6"/>
    </svg>
`;

// Insert into page
document.body.innerHTML += svg;
```

### Multiple Strokes to SVG

```javascript
const engine = new VarBrushEngine();

const strokes = [
    {
        path: [{ x: 50, y: 50 }, { x: 200, y: 50 }],
        profile: [{ x: 0, y: 0.3 }, { x: 1, y: 0.3 }],
        color: '#3b82f6'
    },
    {
        path: [{ x: 100, y: 100 }, { x: 100, y: 200 }],
        profile: [{ x: 0, y: 0.2 }, { x: 0.5, y: 0.8 }, { x: 1, y: 0.2 }],
        color: '#ef4444'
    }
];

// Generate SVG
let svgContent = '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="250">';

strokes.forEach(stroke => {
    const pathData = engine.getPathData(stroke.path, stroke.profile, 20, false);
    svgContent += `<path d="${pathData}" fill="${stroke.color}"/>`;
});

svgContent += '</svg>';

// Save or display
console.log(svgContent);
```

### Export to SVG File

```javascript
function downloadSVG(svgContent, filename = 'drawing.svg') {
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
}

const engine = new VarBrushEngine();
const pathData = engine.getPathData(myPath, myProfile, 20, false);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
    <path d="${pathData}" fill="#3b82f6"/>
</svg>`;

downloadSVG(svg, 'my-stroke.svg');
```

---

## Working with Profiles

### Loading Profile from JSON

```javascript
async function loadProfile(url) {
    const response = await fetch(url);
    return await response.json();
}

async function drawWithLoadedProfile() {
    const engine = new VarBrushEngine();
    const profile = await loadProfile('profiles/brush.json');
    
    const path = [/* your path */];
    
    const outline = engine.calculateOutline(
        path,
        profile.profile,
        profile.multiplier,
        profile.isProfileCurved
    );
}
```

### Creating Custom Profiles Programmatically

```javascript
// Thin profile
const thinProfile = [
    { x: 0, y: 0.3 },
    { x: 1, y: 0.3 }
];

// Tapered profile (thin at ends, thick in middle)
const taperedProfile = [
    { x: 0, y: 0.2 },
    { x: 0.5, y: 1.0 },
    { x: 1, y: 0.2 }
];

// Brush profile (thick at start, thin at end)
const brushProfile = [
    { x: 0, y: 0.8 },
    { x: 0.5, y: 0.5 },
    { x: 1, y: 0.2 }
];

// Sharp peak profile
const peakProfile = [
    { x: 0, y: 0.1 },
    { x: 0.3, y: 1.5 },
    { x: 1, y: 0.1 }
];

const engine = new VarBrushEngine();

// Use different profiles
engine.drawToCanvas(ctx, path1, thinProfile, 20, '#000', false);
engine.drawToCanvas(ctx, path2, taperedProfile, 25, '#f00', false);
engine.drawToCanvas(ctx, path3, brushProfile, 30, '#0f0', false);
engine.drawToCanvas(ctx, path4, peakProfile, 20, '#00f', false);
```

### Applying Same Profile to Multiple Paths

```javascript
const engine = new VarBrushEngine();
const ctx = canvas.getContext('2d');

// Define profile once
const handwritingProfile = [
    { x: 0, y: 0.5 },
    { x: 0.3, y: 1.0 },
    { x: 0.7, y: 0.8 },
    { x: 1, y: 0.5 }
];

// Multiple paths (e.g., different letters or strokes)
const paths = [
    [{ x: 10, y: 10 }, { x: 50, y: 60 }, { x: 100, y: 10 }],
    [{ x: 120, y: 10 }, { x: 120, y: 70 }],
    [{ x: 150, y: 10 }, { x: 200, y: 70 }]
];

// Apply same profile to all paths
paths.forEach(path => {
    engine.drawToCanvas(ctx, path, handwritingProfile, 20, '#000', true);
});
```

---

## Advanced Techniques

### Linear vs. Curved Interpolation

```javascript
const engine = new VarBrushEngine();
const ctx = canvas.getContext('2d');

const path = [
    { x: 50, y: 100 },
    { x: 150, y: 100 }
];

const profile = [
    { x: 0, y: 0.1 },
    { x: 0.5, y: 1.0 },
    { x: 1, y: 0.1 }
];

// Linear interpolation (sharp transitions)
engine.drawToCanvas(ctx, path, profile, 20, '#3b82f6', false);

// Curved interpolation (smooth transitions)
engine.drawToCanvas(ctx, path, profile, 20, '#ef4444', true);
```

### Get Outline for Custom Processing

```javascript
const engine = new VarBrushEngine();

const path = [/* your path */];
const profile = [/* your profile */];

const outline = engine.calculateOutline(path, profile, 20, false);

if (outline) {
    // Access left and right sides
    const leftPoints = outline.leftSide;
    const rightPoints = outline.rightSide;
    
    // Custom processing
    leftPoints.forEach((point, i) => {
        console.log(`Left point ${i}: (${point.x}, ${point.y})`);
    });
    
    // Calculate area
    let area = 0;
    for (let i = 0; i < leftPoints.length - 1; i++) {
        area += (leftPoints[i].x * leftPoints[i+1].y - 
                 leftPoints[i+1].x * leftPoints[i].y) / 2;
    }
    console.log('Approximate area:', Math.abs(area));
}
```

### Sample Width at Specific Positions

```javascript
const engine = new VarBrushEngine();

const profile = [
    { x: 0, y: 0.2 },
    { x: 0.5, y: 1.0 },
    { x: 1, y: 0.3 }
];

// Sample width at different positions
const positions = [0, 0.25, 0.5, 0.75, 1];

positions.forEach(pos => {
    const width = engine.getWidthAt(pos, profile, false);
    console.log(`Width at ${(pos*100).toFixed(0)}%: ${width.toFixed(2)}`);
});

// Output:
// Width at 0%: 0.20
// Width at 25%: 0.60
// Width at 50%: 1.00
// Width at 75%: 0.65
// Width at 100%: 0.30
```

---

## Integration Examples

### React Component

```javascript
import React, { useEffect, useRef } from 'react';

const StrokeDrawer = () => {
    const canvasRef = useRef(null);
    const engineRef = useRef(null);

    useEffect(() => {
        // Initialize engine once
        if (!engineRef.current) {
            engineRef.current = new VarBrushEngine();
        }

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        // Draw
        const path = [
            { x: 50, y: 100 },
            { x: 200, y: 150 },
            { x: 350, y: 100 }
        ];

        const profile = [
            { x: 0, y: 0.3 },
            { x: 0.5, y: 1.0 },
            { x: 1, y: 0.3 }
        ];

        engineRef.current.drawToCanvas(
            ctx, path, profile, 20, '#3b82f6', false
        );
    }, []);

    return <canvas ref={canvasRef} width={400} height={300} />;
};

export default StrokeDrawer;
```

### Vue Component

```vue
<template>
    <canvas ref="canvas" width="400" height="300"></canvas>
</template>

<script>
export default {
    mounted() {
        this.engine = new VarBrushEngine();
        const ctx = this.$refs.canvas.getContext('2d');

        const path = [
            { x: 50, y: 100 },
            { x: 200, y: 150 }
        ];

        const profile = [
            { x: 0, y: 0.4 },
            { x: 1, y: 0.4 }
        ];

        this.engine.drawToCanvas(ctx, path, profile, 20, '#f00', false);
    }
};
</script>
```

### Batch Processing with File I/O

```javascript
const engine = new VarBrushEngine();

async function processBatch(pathsFile, profileFile) {
    // Load files
    const pathsResponse = await fetch(pathsFile);
    const paths = await pathsResponse.json();
    
    const profileResponse = await fetch(profileFile);
    const profile = await profileResponse.json();

    // Process each path
    const results = [];
    paths.forEach(pathData => {
        const outline = engine.calculateOutline(
            pathData.points,
            profile.profile,
            profile.multiplier,
            profile.isProfileCurved
        );
        
        results.push({
            id: pathData.id,
            outline: outline
        });
    });

    return results;
}
```

### Interactive Profile Editor

```javascript
const engine = new VarBrushEngine();
const ctx = canvas.getContext('2d');

let profile = [
    { x: 0, y: 0.3 },
    { x: 0.5, y: 1.0 },
    { x: 1, y: 0.3 }
];

const path = [/* your test path */];

function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    engine.drawToCanvas(ctx, path, profile, 20, '#3b82f6', false);
}

// Allow user to modify profile points
function updateProfilePoint(index, x, y) {
    if (index < profile.length) {
        profile[index].x = Math.max(0, Math.min(1, x));
        profile[index].y = Math.max(0, Math.min(1.5, y));
        redraw();
    }
}

// Initial draw
redraw();
```

---

## Performance Tips

### 1. Reuse Engine Instance

```javascript
// Good: Create once
const engine = new VarBrushEngine();

function drawMultipleStrokes(strokes) {
    strokes.forEach(stroke => {
        engine.drawToCanvas(ctx, stroke.path, stroke.profile, 20, stroke.color, false);
    });
}

// Avoid: Creating new instance each time
function drawStroke(stroke) {
    const engine = new VarBrushEngine(); // BAD
    // ... use engine
}
```

### 2. Cache Profiles

```javascript
// Good: Cache profiles
const profiles = {
    thin: [{ x: 0, y: 0.2 }, { x: 1, y: 0.2 }],
    brush: [{ x: 0, y: 0.8 }, { x: 1, y: 0.2 }],
    tapered: [{ x: 0, y: 0.1 }, { x: 0.5, y: 1.0 }, { x: 1, y: 0.1 }]
};

engine.drawToCanvas(ctx, path, profiles.thin, 20, '#000', false);
engine.drawToCanvas(ctx, path, profiles.brush, 20, '#f00', false);
```

### 3. Optimize Path Points

```javascript
// If path has too many points, simplify it
function simplifyPath(points, tolerance = 1) {
    const simplified = [points[0]];
    
    for (let i = 1; i < points.length - 1; i++) {
        const dx = points[i].x - points[i-1].x;
        const dy = points[i].y - points[i-1].y;
        const distance = Math.hypot(dx, dy);
        
        if (distance > tolerance) {
            simplified.push(points[i]);
        }
    }
    
    simplified.push(points[points.length - 1]);
    return simplified;
}

const simplifiedPath = simplifyPath(originalPath);
engine.drawToCanvas(ctx, simplifiedPath, profile, 20, '#000', false);
```

---

## Common Patterns

### Create a Drawing Application

See the root `index.html` for a complete interactive drawing application using VarBrushEngine.

### Create Profile Libraries

Store profiles in JSON files and load them as needed:

```
profiles/
├── brush.json
├── pen.json
├── marker.json
└── pencil.json
```

### Combine with SVG Editors

Generate SVG output from VarBrushEngine and import into Inkscape or other SVG editors.

---

## See Also

- [API.md](./API.md) - Complete API reference
- [EXAMPLES.md](./EXAMPLES.md) - More code examples
- [PROFILE-FORMAT.md](./PROFILE-FORMAT.md) - Profile JSON format
