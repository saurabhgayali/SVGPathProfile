# Profile Format Specification

This document defines the JSON format for VarBrushEngine width profiles.

## Overview

A profile is a JSON object that describes how stroke width varies along the length of a path. It contains three main components: multiplier, profile points array, and interpolation mode.

## Complete Example

```json
{
  "multiplier": 20,
  "profile": [
    { "x": 0.0, "y": 0.1 },
    { "x": 0.2, "y": 0.8 },
    { "x": 0.5, "y": 1.0 },
    { "x": 0.8, "y": 0.8 },
    { "x": 1.0, "y": 0.1 }
  ],
  "isProfileCurved": true
}
```

## Properties

### `multiplier` (required, number)

Global width scaling factor applied to all width values.

**Type**: number

**Range**: Any positive number (typically 5-100)

**Common Values**:
- `10` - Very thin strokes
- `20` - Medium thin strokes (default)
- `50` - Thick strokes
- `100` - Very thick strokes

**Description**: This value multiplies all profile y-values to determine the final width. A multiplier of 20 with a profile y-value of 0.5 results in a width of 10 pixels.

**Examples**:
```json
{ "multiplier": 10 }   // Thin output
{ "multiplier": 50 }   // Thick output
{ "multiplier": 75 }   // Very thick output
```

---

### `profile` (required, array)

Array of control points defining how width changes along the path.

**Type**: Array of objects

**Minimum**: 2 points (start and end)

**Recommended**: 3-7 points for natural curves

**Point Structure**:
```json
{
  "x": number,  // Relative position along path (0-1)
  "y": number   // Width factor at that position (0-1.5)
}
```

#### Point Properties

##### `x` (required, number)

Relative position along the path.

- **Range**: 0 to 1
- **0**: Beginning of path
- **0.5**: Exact middle of path
- **1**: End of path
- **Interpolation**: Values between 0 and 1 are interpolated

**Examples**:
```json
{ "x": 0, "y": 0.5 }      // Start of path
{ "x": 0.25, "y": 1.0 }   // 1/4 way along
{ "x": 0.5, "y": 0.8 }    // Halfway
{ "x": 1, "y": 0.3 }      // End of path
```

##### `y` (required, number)

Width factor at this position along the path.

- **Range**: 0 to 1.5 (unlimited, but 0-1.5 is typical)
- **0**: Invisible (no width)
- **0.5**: Half width
- **1.0**: Normal/default width
- **1.5**: 1.5x width
- **>1.5**: Extra thick (use sparingly)

**Examples**:
```json
{ "x": 0, "y": 0 }        // Needle point at start
{ "x": 0.5, "y": 1.0 }    // Normal width at middle
{ "x": 1, "y": 0.5 }      // Half width at end
```

---

### `isProfileCurved` (optional, boolean)

Whether to use smooth curve interpolation between profile points.

**Type**: boolean

**Default**: false

**true**: Uses Catmull-Rom spline interpolation
- Produces smooth, natural-looking width transitions
- Better for brush-like effects
- Requires at least 2 points

**false**: Uses linear interpolation
- Produces sharp transitions between points
- Better for technical drawings
- More predictable results

**Examples**:
```json
{ "isProfileCurved": false }  // Sharp transitions
{ "isProfileCurved": true }   // Smooth transitions
```

---

## Common Profile Patterns

### Pattern 1: Uniform Width (Simple Line)

```json
{
  "multiplier": 20,
  "profile": [
    { "x": 0, "y": 0.5 },
    { "x": 1, "y": 0.5 }
  ],
  "isProfileCurved": false
}
```

Creates a stroke with constant width throughout.

---

### Pattern 2: Tapered (Thin at Ends)

```json
{
  "multiplier": 30,
  "profile": [
    { "x": 0, "y": 0.1 },
    { "x": 0.5, "y": 1.0 },
    { "x": 1, "y": 0.1 }
  ],
  "isProfileCurved": false
}
```

Thin at start, thick in middle, thin at end. Good for calligraphic strokes.

---

### Pattern 3: Brush (Thick to Thin)

```json
{
  "multiplier": 25,
  "profile": [
    { "x": 0, "y": 0.9 },
    { "x": 0.3, "y": 0.7 },
    { "x": 1, "y": 0.2 }
  ],
  "isProfileCurved": true
}
```

Thick at start, gradually thinning toward the end. Good for brush effects.

---

### Pattern 4: Pen/Needle

```json
{
  "multiplier": 15,
  "profile": [
    { "x": 0, "y": 0 },
    { "x": 0.1, "y": 0.5 },
    { "x": 1, "y": 0.5 }
  ],
  "isProfileCurved": false
}
```

Needle point start, then constant width. Good for pen effects.

---

### Pattern 5: Smooth Curve

```json
{
  "multiplier": 35,
  "profile": [
    { "x": 0, "y": 0.2 },
    { "x": 0.25, "y": 0.8 },
    { "x": 0.5, "y": 1.0 },
    { "x": 0.75, "y": 0.6 },
    { "x": 1, "y": 0.3 }
  ],
  "isProfileCurved": true
}
```

Complex curve with smooth interpolation. Good for artistic effects.

---

### Pattern 6: Step Profile

```json
{
  "multiplier": 20,
  "profile": [
    { "x": 0, "y": 0.3 },
    { "x": 0.33, "y": 0.3 },
    { "x": 0.33, "y": 0.8 },
    { "x": 0.66, "y": 0.8 },
    { "x": 0.66, "y": 0.4 },
    { "x": 1, "y": 0.4 }
  ],
  "isProfileCurved": false
}
```

Creates visible steps in width. Linear interpolation emphasizes transitions.

---

## Constraints and Validation

### Required Fields
- `multiplier` - Must be present and be a positive number
- `profile` - Must be present and be an array
- Each profile point must have `x` and `y` properties

### Optional Fields
- `isProfileCurved` - Defaults to false if omitted

### Validation Rules

1. **x values must be ordered**
   - Profile points should be in ascending order by x
   - VarBrushEngine sorts points automatically, but it's good practice
   ```json
   // Good
   [{ "x": 0, "y": 0.5 }, { "x": 0.5, "y": 1 }, { "x": 1, "y": 0.5 }]
   
   // Will be reordered by engine
   [{ "x": 1, "y": 0.5 }, { "x": 0, "y": 0.5 }, { "x": 0.5, "y": 1 }]
   ```

2. **Minimum 2 profile points**
   ```json
   // Valid
   [{ "x": 0, "y": 0.5 }, { "x": 1, "y": 0.5 }]
   
   // Invalid (only 1 point)
   [{ "x": 0.5, "y": 0.5 }]
   ```

3. **x must be in range 0-1**
   ```json
   // Valid
   { "x": 0.5, "y": 0.5 }
   
   // Invalid
   { "x": 1.5, "y": 0.5 }  // x > 1
   { "x": -0.1, "y": 0.5 } // x < 0
   ```

4. **y should be 0-1.5 (but unlimited)**
   ```json
   // Valid
   { "x": 0.5, "y": 0.5 }   // Normal range
   { "x": 0.5, "y": 2.0 }   // Extra thick (works but unusual)
   { "x": 0.5, "y": 0 }     // Invisible point
   ```

---

## Usage in VarBrushEngine

### Loading Profile

```javascript
const engine = new VarBrushEngine();

// Profile data
const profileData = {
  "multiplier": 20,
  "profile": [
    { "x": 0, "y": 0.1 },
    { "x": 1, "y": 0.1 }
  ],
  "isProfileCurved": false
};

// Apply profile
const outline = engine.calculateOutline(
    pathPoints,
    profileData.profile,
    profileData.multiplier,
    profileData.isProfileCurved
);
```

### Exporting Profile

```javascript
function exportProfile(profile, multiplier, isCurved) {
    return {
        "multiplier": multiplier,
        "profile": profile,
        "isProfileCurved": isCurved
    };
}

// Save to JSON file
const profileJSON = JSON.stringify(exportProfile([...], 20, false), null, 2);
```

---

## File Format

Profiles are typically stored as JSON files with `.json` extension.

### File Naming Convention

```
profiles/
├── brush.json
├── pen.json
├── pencil.json
├── marker.json
└── calligraphy.json
```

Recommended naming:
- Use lowercase file names
- Use descriptive names
- Use hyphens for spaces (e.g., `wide-brush.json`)

### File Header (Optional)

Some tools add metadata before the profile:

```json
{
  "name": "Thick Brush",
  "description": "A thick brush profile for bold strokes",
  "author": "Designer Name",
  "created": "2024-01-15",
  "multiplier": 30,
  "profile": [...],
  "isProfileCurved": true
}
```

VarBrushEngine only uses `multiplier`, `profile`, and `isProfileCurved`.

---

## Tips for Creating Profiles

### For Natural Brush Strokes

1. Use `isProfileCurved: true` for smooth transitions
2. Start thin, build to a peak in the middle, taper at the end
3. Use 3-5 control points
4. Multiplier 25-40 works well

Example:
```json
{
  "multiplier": 30,
  "profile": [
    { "x": 0, "y": 0.2 },
    { "x": 0.4, "y": 0.9 },
    { "x": 0.6, "y": 1.0 },
    { "x": 1, "y": 0.3 }
  ],
  "isProfileCurved": true
}
```

### For Technical/Sharp Strokes

1. Use `isProfileCurved: false` for predictable results
2. Place points exactly where transitions should occur
3. Use fewer points (2-4)
4. Multiplier 10-25 works well

Example:
```json
{
  "multiplier": 15,
  "profile": [
    { "x": 0, "y": 0.3 },
    { "x": 0.5, "y": 0.3 },
    { "x": 1, "y": 0.3 }
  ],
  "isProfileCurved": false
}
```

### For Artistic Effects

1. Experiment with multiple peaks
2. Use curved interpolation
3. Consider extreme values (very thin and very thick)
4. Use 5-7 control points

Example:
```json
{
  "multiplier": 40,
  "profile": [
    { "x": 0, "y": 0.1 },
    { "x": 0.2, "y": 1.2 },
    { "x": 0.35, "y": 0.3 },
    { "x": 0.6, "y": 0.9 },
    { "x": 0.8, "y": 0.4 },
    { "x": 1, "y": 0.2 }
  ],
  "isProfileCurved": true
}
```

---

## Version History

### Version 1.0

Current format as described in this document.

---

## Related Documentation

- [README.md](./README.md) - Quick start guide
- [API.md](./API.md) - Method reference
- [USAGE.md](./USAGE.md) - Code examples
- [EXAMPLES.md](./EXAMPLES.md) - Real-world applications
