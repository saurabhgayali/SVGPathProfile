# VarBrushEngine Examples

Real-world code examples demonstrating VarBrushEngine capabilities.

## Table of Contents

1. [Basic Examples](#basic-examples)
2. [Drawing Applications](#drawing-applications)
3. [SVG Generation](#svg-generation)
4. [Advanced Graphics](#advanced-graphics)
5. [Integration Patterns](#integration-patterns)

---

## Basic Examples

### Example 1: Simple Stroke on Canvas

```javascript
// Setup
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const engine = new VarBrushEngine();

// Define a simple curved path
const path = [
    { x: 50, y: 150 },
    { x: 100, y: 100 },
    { x: 150, y: 120 },
    { x: 200, y: 50 }
];

// Define a tapered profile
const profile = [
    { x: 0, y: 0.2 },      // Thin at start
    { x: 0.5, y: 1.0 },    // Thick in middle
    { x: 1, y: 0.2 }       // Thin at end
];

// Draw the stroke
engine.drawToCanvas(ctx, path, profile, 25, '#3b82f6', false);
```

### Example 2: Multiple Strokes with Different Profiles

```javascript
const engine = new VarBrushEngine();
const ctx = canvas.getContext('2d');

// Three different profiles
const profiles = {
    thin: [{ x: 0, y: 0.3 }, { x: 1, y: 0.3 }],
    
    medium: [
        { x: 0, y: 0.5 },
        { x: 0.5, y: 0.8 },
        { x: 1, y: 0.5 }
    ],
    
    brush: [
        { x: 0, y: 0.8 },
        { x: 0.5, y: 1.0 },
        { x: 1, y: 0.2 }
    ]
};

// Three paths
const paths = [
    [{ x: 50, y: 50 }, { x: 200, y: 50 }],
    [{ x: 50, y: 100 }, { x: 200, y: 150 }],
    [{ x: 50, y: 200 }, { x: 200, y: 250 }]
];

// Draw with different profiles
engine.drawToCanvas(ctx, paths[0], profiles.thin, 15, '#ef4444', false);
engine.drawToCanvas(ctx, paths[1], profiles.medium, 20, '#10b981', false);
engine.drawToCanvas(ctx, paths[2], profiles.brush, 30, '#3b82f6', true);
```

---

## Drawing Applications

### Example 3: Simple Drawing App

```javascript
class SimpleDrawingApp {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.engine = new VarBrushEngine();
        
        this.isDrawing = false;
        this.currentPath = [];
        
        this.profile = [
            { x: 0, y: 0.4 },
            { x: 0.5, y: 1.0 },
            { x: 1, y: 0.4 }
        ];
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
        this.canvas.addEventListener('mousemove', (e) => this.draw(e));
        this.canvas.addEventListener('mouseup', () => this.endDrawing());
        this.canvas.addEventListener('mouseleave', () => this.endDrawing());
    }
    
    startDrawing(e) {
        this.isDrawing = true;
        this.currentPath = [this.getMousePos(e)];
    }
    
    draw(e) {
        if (!this.isDrawing) return;
        
        const pos = this.getMousePos(e);
        const lastPos = this.currentPath[this.currentPath.length - 1];
        
        // Add point if far enough from last point
        const distance = Math.hypot(pos.x - lastPos.x, pos.y - lastPos.y);
        if (distance > 2) {
            this.currentPath.push(pos);
            this.redraw();
        }
    }
    
    endDrawing() {
        this.isDrawing = false;
    }
    
    redraw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.currentPath.length >= 2) {
            this.engine.drawToCanvas(
                this.ctx,
                this.currentPath,
                this.profile,
                20,
                '#000000',
                false
            );
        }
    }
    
    getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }
    
    setProfile(profile) {
        this.profile = profile;
    }
    
    clear() {
        this.currentPath = [];
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
}

// Usage
const app = new SimpleDrawingApp('canvas');
```

### Example 4: Advanced Drawing App with Profiles

```javascript
class AdvancedDrawingApp extends SimpleDrawingApp {
    constructor(canvasId) {
        super(canvasId);
        this.strokes = [];
        this.color = '#000000';
        this.multiplier = 20;
        
        this.profiles = {
            thin: [{ x: 0, y: 0.3 }, { x: 1, y: 0.3 }],
            normal: [{ x: 0, y: 0.5 }, { x: 1, y: 0.5 }],
            thick: [{ x: 0, y: 0.8 }, { x: 1, y: 0.8 }],
            tapered: [
                { x: 0, y: 0.1 },
                { x: 0.5, y: 1.0 },
                { x: 1, y: 0.1 }
            ],
            brush: [
                { x: 0, y: 0.8 },
                { x: 0.5, y: 1.0 },
                { x: 1, y: 0.2 }
            ]
        };
        
        this.currentProfileName = 'normal';
        this.profile = this.profiles[this.currentProfileName];
    }
    
    endDrawing() {
        if (this.currentPath.length >= 2) {
            this.strokes.push({
                path: [...this.currentPath],
                profile: [...this.profile],
                color: this.color,
                multiplier: this.multiplier
            });
        }
        this.isDrawing = false;
        this.currentPath = [];
        this.redraw();
    }
    
    redraw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw saved strokes
        this.strokes.forEach(stroke => {
            this.engine.drawToCanvas(
                this.ctx,
                stroke.path,
                stroke.profile,
                stroke.multiplier,
                stroke.color,
                false
            );
        });
        
        // Draw current stroke
        if (this.currentPath.length >= 2) {
            this.engine.drawToCanvas(
                this.ctx,
                this.currentPath,
                this.profile,
                this.multiplier,
                this.color,
                false
            );
        }
    }
    
    setProfileByName(name) {
        if (name in this.profiles) {
            this.currentProfileName = name;
            this.profile = JSON.parse(JSON.stringify(this.profiles[name]));
        }
    }
    
    setColor(color) {
        this.color = color;
    }
    
    setMultiplier(value) {
        this.multiplier = value;
    }
    
    undo() {
        this.strokes.pop();
        this.redraw();
    }
    
    clear() {
        this.strokes = [];
        this.currentPath = [];
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    exportSVG() {
        let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${this.canvas.width}" height="${this.canvas.height}">`;
        
        this.strokes.forEach(stroke => {
            const pathData = this.engine.getPathData(
                stroke.path,
                stroke.profile,
                stroke.multiplier,
                false
            );
            svg += `<path d="${pathData}" fill="${stroke.color}"/>`;
        });
        
        svg += '</svg>';
        return svg;
    }
    
    downloadSVG(filename = 'drawing.svg') {
        const svg = this.exportSVG();
        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
    }
}

// HTML Setup
/*
<div>
    <label>Profile:
        <select id="profileSelect">
            <option value="thin">Thin</option>
            <option value="normal" selected>Normal</option>
            <option value="thick">Thick</option>
            <option value="tapered">Tapered</option>
            <option value="brush">Brush</option>
        </select>
    </label>
    
    <label>Color:
        <input type="color" id="colorPicker" value="#000000">
    </label>
    
    <label>Width:
        <input type="range" id="widthSlider" min="5" max="50" value="20">
    </label>
    
    <button id="undoBtn">Undo</button>
    <button id="clearBtn">Clear</button>
    <button id="downloadBtn">Download SVG</button>
</div>

<canvas id="canvas" width="800" height="600"></canvas>
*/

// JavaScript
const app = new AdvancedDrawingApp('canvas');

document.getElementById('profileSelect').addEventListener('change', (e) => {
    app.setProfileByName(e.target.value);
});

document.getElementById('colorPicker').addEventListener('change', (e) => {
    app.setColor(e.target.value);
});

document.getElementById('widthSlider').addEventListener('input', (e) => {
    app.setMultiplier(parseInt(e.target.value));
});

document.getElementById('undoBtn').addEventListener('click', () => app.undo());
document.getElementById('clearBtn').addEventListener('click', () => app.clear());
document.getElementById('downloadBtn').addEventListener('click', () => app.downloadSVG());
```

---

## SVG Generation

### Example 5: Generate SVG from Paths

```javascript
function generateSignatureSVG() {
    const engine = new VarBrushEngine();
    
    // Signature-like paths (stylized)
    const paths = [
        // First stroke (S shape)
        [
            { x: 50, y: 150 },
            { x: 80, y: 100 },
            { x: 120, y: 100 },
            { x: 150, y: 150 },
            { x: 150, y: 200 }
        ],
        // Second stroke (dot)
        [
            { x: 180, y: 220 },
            { x: 180, y: 230 }
        ]
    ];
    
    // Signature profile - thin and elegant
    const profile = [
        { x: 0, y: 0.15 },
        { x: 0.5, y: 0.7 },
        { x: 1, y: 0.15 }
    ];
    
    // Generate SVG
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
        <rect width="300" height="300" fill="white"/>`;
    
    paths.forEach((path, index) => {
        const pathData = engine.getPathData(path, profile, 15, true);
        if (pathData) {
            svg += `<path d="${pathData}" fill="#1f2937" stroke="none"/>`;
        }
    });
    
    svg += `</svg>`;
    return svg;
}

// Use it
const signatureSVG = generateSignatureSVG();
document.body.innerHTML += signatureSVG;
```

### Example 6: Batch SVG Generation from JSON

```javascript
async function generateMultipleSVGs() {
    const engine = new VarBrushEngine();
    
    // Load stroke data and profiles
    const strokesResponse = await fetch('strokes.json');
    const strokes = await strokesResponse.json();
    
    const profilesResponse = await fetch('profiles.json');
    const profiles = await profilesResponse.json();
    
    // Generate SVG for each stroke
    const results = [];
    strokes.forEach(stroke => {
        const profile = profiles[stroke.profileId];
        
        let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">`;
        
        const pathData = engine.getPathData(
            stroke.points,
            profile.profile,
            profile.multiplier,
            profile.isProfileCurved
        );
        
        if (pathData) {
            svg += `<path d="${pathData}" fill="${stroke.color}"/>`;
        }
        
        svg += `</svg>`;
        
        results.push({
            id: stroke.id,
            svg: svg
        });
    });
    
    return results;
}
```

---

## Advanced Graphics

### Example 7: Animated Stroke Drawing

```javascript
class AnimatedStrokeDrawer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.engine = new VarBrushEngine();
        
        this.paths = [];
        this.profiles = [];
        this.colors = [];
        this.progress = 0;
        this.isAnimating = false;
    }
    
    addPath(path, profile, color) {
        this.paths.push(path);
        this.profiles.push(profile);
        this.colors.push(color);
    }
    
    animate(duration = 1000) {
        this.isAnimating = true;
        const startTime = Date.now();
        
        const frame = () => {
            const elapsed = Date.now() - startTime;
            this.progress = Math.min(1, elapsed / duration);
            
            this.draw();
            
            if (this.progress < 1) {
                requestAnimationFrame(frame);
            } else {
                this.isAnimating = false;
            }
        };
        
        requestAnimationFrame(frame);
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.paths.forEach((path, i) => {
            // Calculate how many points to draw
            const pointsToShow = Math.ceil(path.length * this.progress);
            const visiblePath = path.slice(0, pointsToShow);
            
            if (visiblePath.length >= 2) {
                this.engine.drawToCanvas(
                    this.ctx,
                    visiblePath,
                    this.profiles[i],
                    20,
                    this.colors[i],
                    false
                );
            }
        });
    }
}

// Usage
const animator = new AnimatedStrokeDrawer('canvas');

animator.addPath(
    [{ x: 50, y: 50 }, { x: 150, y: 100 }, { x: 250, y: 50 }],
    [{ x: 0, y: 0.5 }, { x: 1, y: 0.5 }],
    '#3b82f6'
);

animator.animate(2000); // 2 second animation
```

### Example 8: Procedurally Generated Art

```javascript
function generateProceduralArt() {
    const engine = new VarBrushEngine();
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    
    // Generate random curved paths
    function generateRandomPath(startX, startY, segments = 20) {
        const path = [{ x: startX, y: startY }];
        let x = startX, y = startY;
        
        for (let i = 0; i < segments; i++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = 20 + Math.random() * 20;
            x += Math.cos(angle) * distance;
            y += Math.sin(angle) * distance;
            path.push({ x, y });
        }
        
        return path;
    }
    
    // Generate random profile
    function generateRandomProfile() {
        const numPoints = 3 + Math.floor(Math.random() * 4);
        const profile = [];
        
        for (let i = 0; i < numPoints; i++) {
            profile.push({
                x: i / (numPoints - 1),
                y: Math.random() * 0.8 + 0.1
            });
        }
        
        return profile;
    }
    
    // Generate artwork
    for (let i = 0; i < 5; i++) {
        const path = generateRandomPath(
            Math.random() * canvas.width,
            Math.random() * canvas.height
        );
        const profile = generateRandomProfile();
        const color = `hsl(${Math.random() * 360}, 70%, 50%)`;
        
        engine.drawToCanvas(ctx, path, profile, 20, color, true);
    }
}

generateProceduralArt();
```

---

## Integration Patterns

### Example 9: React Integration

```javascript
import React, { useEffect, useRef, useState } from 'react';

const VarBrushCanvas = () => {
    const canvasRef = useRef(null);
    const engineRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [currentPath, setCurrentPath] = useState([]);
    const [color, setColor] = useState('#000000');
    
    useEffect(() => {
        engineRef.current = new VarBrushEngine();
    }, []);
    
    const handleMouseDown = (e) => {
        setIsDrawing(true);
        const rect = canvasRef.current.getBoundingClientRect();
        setCurrentPath([{
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        }]);
    };
    
    const handleMouseMove = (e) => {
        if (!isDrawing) return;
        
        const rect = canvasRef.current.getBoundingClientRect();
        const newPoint = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
        
        setCurrentPath(prev => [...prev, newPoint]);
    };
    
    const handleMouseUp = () => {
        setIsDrawing(false);
        setCurrentPath([]);
    };
    
    useEffect(() => {
        if (currentPath.length < 2) return;
        
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const profile = [
            { x: 0, y: 0.3 },
            { x: 0.5, y: 1.0 },
            { x: 1, y: 0.3 }
        ];
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        engineRef.current.drawToCanvas(ctx, currentPath, profile, 20, color, false);
    }, [currentPath, color]);
    
    return (
        <div>
            <div>
                <label>Color:
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                    />
                </label>
            </div>
            <canvas
                ref={canvasRef}
                width={800}
                height={600}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                style={{ border: '1px solid black' }}
            />
        </div>
    );
};

export default VarBrushCanvas;
```

### Example 10: WebGL-based Rendering

```javascript
// Advanced example: Using VarBrushEngine output with WebGL
class WebGLStrokeRenderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.gl = this.canvas.getContext('webgl2');
        this.engine = new VarBrushEngine();
    }
    
    pathToVertices(path, profile, multiplier) {
        // Use VarBrushEngine to get outline
        const outline = this.engine.calculateOutline(path, profile, multiplier, false);
        
        if (!outline) return null;
        
        // Convert outline to WebGL vertices
        const vertices = [];
        
        // Add left side
        outline.leftSide.forEach(point => {
            vertices.push(point.x, point.y, 0);
        });
        
        // Add right side
        outline.rightSide.forEach(point => {
            vertices.push(point.x, point.y, 0);
        });
        
        return vertices;
    }
    
    // ... rest of WebGL implementation
}
```

---

## See Also

- [README.md](./README.md) - Quick start
- [API.md](./API.md) - Complete API reference
- [USAGE.md](./USAGE.md) - More usage patterns
- [PROFILE-FORMAT.md](./PROFILE-FORMAT.md) - Profile specification
