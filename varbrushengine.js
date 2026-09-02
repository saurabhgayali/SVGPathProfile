/**
 * VarBrushEngine - Variable Width Profile Engine for SVG Paths
 * 
 * A reusable JavaScript library for applying variable-width profiles to arbitrary SVG paths.
 * This library separates stroke geometry from stroke appearance, allowing profiles to be
 * loaded and applied to any SVG path with any profile and path id as input.
 * 
 * @module VarBrushEngine
 * @version 1.0.0
 */

(function(global) {
    'use strict';

    /**
     * VarBrushEngine class - Core engine for processing variable width profiles on paths
     * 
     * This class provides the computational backbone for applying variable-width profiles
     * to SVG paths. It handles interpolation, outline generation, and geometric calculations
     * needed to transform a path and profile into a stroked shape.
     */
    class VarBrushEngine {
        /**
         * Initialize VarBrushEngine with default profile
         */
        constructor() {
            this.defaultProfile = [
                { x: 0, y: 0.1 },
                { x: 0.2, y: 0.8 },
                { x: 0.8, y: 0.8 },
                { x: 1, y: 0.1 }
            ];
        }

        /**
         * Get the width factor at a specific position along the path
         * 
         * Interpolates between profile points to determine the width value at a given
         * position (0 to 1, where 0 is the start and 1 is the end of the path).
         * 
         * @param {number} percent - Relative position along the path (0-1)
         * @param {Array} profileData - Array of profile points with { x, y } structure
         * @param {boolean} isCurved - If true, uses smooth curve interpolation; if false, uses linear
         * @returns {number} Width factor at the given position
         */
        getWidthAt(percent, profileData, isCurved) {
            const sorted = [...profileData].sort((a, b) => a.x - b.x);
            
            if (!isCurved) {
                // Linear interpolation
                let p1 = sorted[0], p2 = sorted[sorted.length - 1];
                for (let i = 0; i < sorted.length - 1; i++) {
                    if (percent >= sorted[i].x && percent <= sorted[i + 1].x) {
                        p1 = sorted[i];
                        p2 = sorted[i + 1];
                        break;
                    }
                }
                if (p1 === p2) return p1.y;
                const t = (percent - p1.x) / (p2.x - p1.x);
                return p1.y + (p2.y - p1.y) * t;
            } else {
                // Catmull-Rom spline interpolation (curved)
                if (sorted.length < 2) return sorted[0]?.y || 0.5;
                
                let idx = 0;
                for (let i = 0; i < sorted.length - 1; i++) {
                    if (percent >= sorted[i].x && percent <= sorted[i + 1].x) {
                        idx = i;
                        break;
                    }
                }
                
                const p0 = sorted[Math.max(0, idx - 1)];
                const p1 = sorted[idx];
                const p2 = sorted[idx + 1];
                const p3 = sorted[Math.min(sorted.length - 1, idx + 2)];
                
                const t = (percent - p1.x) / (p2.x - p1.x);
                
                // Catmull-Rom curve formula
                return 0.5 * (
                    (2 * p1.y) +
                    (-p0.y + p2.y) * t +
                    (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t * t +
                    (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t * t * t
                );
            }
        }

        /**
         * Calculate the outline (left and right sides) of a stroked path
         * 
         * This method is the core operation: it takes a path and a width profile,
         * then generates the left and right edges of the stroke. The result can be
         * used to render a filled shape or generate SVG path data.
         * 
         * @param {Array} points - Array of path points with { x, y } structure
         * @param {Array} profile - Array of profile points with { x, y } structure
         * @param {number} multiplier - Global width scaling factor
         * @param {boolean} isCurved - If true, uses smooth curve interpolation; if false, uses linear
         * @returns {Object|null} Object with { leftSide: Array, rightSide: Array } or null if invalid
         */
        calculateOutline(points, profile, multiplier, isCurved) {
            if (points.length < 2) return null;
            
            const leftSide = [];
            const rightSide = [];
            
            // Calculate cumulative path length
            let totalLength = 0;
            const lengths = [0];
            
            for (let i = 1; i < points.length; i++) {
                totalLength += Math.hypot(
                    points[i].x - points[i - 1].x,
                    points[i].y - points[i - 1].y
                );
                lengths.push(totalLength);
            }
            
            // Generate outline points
            for (let i = 0; i < points.length; i++) {
                const p = points[i];
                let dx, dy;
                
                // Calculate tangent direction at this point
                if (i === 0) {
                    // Start point: use direction to next point
                    dx = points[i + 1].x - p.x;
                    dy = points[i + 1].y - p.y;
                } else if (i === points.length - 1) {
                    // End point: use direction from previous point
                    dx = p.x - points[i - 1].x;
                    dy = p.y - points[i - 1].y;
                } else {
                    // Middle point: use average direction
                    dx = points[i + 1].x - points[i - 1].x;
                    dy = points[i + 1].y - points[i - 1].y;
                }
                
                // Convert tangent to normal (perpendicular) vector
                const angle = Math.atan2(dy, dx);
                const normAngle = angle + Math.PI / 2;
                
                // Calculate position along path as percentage (0 to 1)
                const percent = totalLength === 0 ? 0 : lengths[i] / totalLength;
                
                // Get width factor from profile at this position
                const widthFactor = this.getWidthAt(percent, profile, isCurved);
                const halfWidth = (widthFactor * multiplier) / 2;
                
                // Calculate offset points on left and right sides
                leftSide.push({
                    x: p.x + Math.cos(normAngle) * halfWidth,
                    y: p.y + Math.sin(normAngle) * halfWidth
                });
                
                rightSide.push({
                    x: p.x - Math.cos(normAngle) * halfWidth,
                    y: p.y - Math.sin(normAngle) * halfWidth
                });
            }
            
            return { leftSide, rightSide };
        }

        /**
         * Apply a profile to a path and return SVG path data
         * 
         * Convenience method that generates filled SVG path data from a path and profile.
         * 
         * @param {Array} points - Array of path points with { x, y } structure
         * @param {Array} profile - Array of profile points with { x, y } structure
         * @param {number} multiplier - Global width scaling factor
         * @param {boolean} isCurved - If true, uses smooth curve interpolation; if false, uses linear
         * @returns {string|null} SVG path data string or null if invalid
         */
        getPathData(points, profile, multiplier, isCurved) {
            const outline = this.calculateOutline(points, profile, multiplier, isCurved);
            if (!outline) return null;
            
            let d = `M ${outline.leftSide[0].x} ${outline.leftSide[0].y}`;
            
            // Add left side
            for (let p of outline.leftSide) {
                d += ` L ${p.x} ${p.y}`;
            }
            
            // Add right side in reverse
            for (let i = outline.rightSide.length - 1; i >= 0; i--) {
                d += ` L ${outline.rightSide[i].x} ${outline.rightSide[i].y}`;
            }
            
            d += ' Z';
            return d;
        }

        /**
         * Render stroke outline to 2D canvas context
         * 
         * Convenience method that draws a filled stroke directly to a canvas 2D context.
         * 
         * @param {CanvasRenderingContext2D} context - 2D canvas rendering context
         * @param {Array} points - Array of path points with { x, y } structure
         * @param {Array} profile - Array of profile points with { x, y } structure
         * @param {number} multiplier - Global width scaling factor
         * @param {string} color - Fill color (any CSS color value)
         * @param {boolean} isCurved - If true, uses smooth curve interpolation; if false, uses linear
         */
        drawToCanvas(context, points, profile, multiplier, color, isCurved) {
            const outline = this.calculateOutline(points, profile, multiplier, isCurved);
            if (!outline) return;
            
            context.fillStyle = color;
            context.beginPath();
            context.moveTo(outline.leftSide[0].x, outline.leftSide[0].y);
            
            for (let p of outline.leftSide) {
                context.lineTo(p.x, p.y);
            }
            
            for (let i = outline.rightSide.length - 1; i >= 0; i--) {
                context.lineTo(outline.rightSide[i].x, outline.rightSide[i].y);
            }
            
            context.closePath();
            context.fill();
        }
    }

    // Export for different module systems
    if (typeof module !== 'undefined' && module.exports) {
        // CommonJS (Node.js)
        module.exports = VarBrushEngine;
    } else if (typeof define === 'function' && define.amd) {
        // AMD (RequireJS)
        define([], function() {
            return VarBrushEngine;
        });
    } else {
        // Global variable (browser)
        global.VarBrushEngine = VarBrushEngine;
    }
})(typeof window !== 'undefined' ? window : typeof global !== 'undefined' ? global : typeof self !== 'undefined' ? self : this);
