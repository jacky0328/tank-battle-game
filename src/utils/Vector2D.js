/**
 * Vector2D - 2D vector math utility class
 * Handles position, velocity, and direction calculations
 */

export class Vector2D {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  // Create a new vector from this one
  clone() {
    return new Vector2D(this.x, this.y);
  }

  // Set vector values
  set(x, y) {
    this.x = x;
    this.y = y;
    return this;
  }

  // Add another vector
  add(v) {
    this.x += v.x;
    this.y += v.y;
    return this;
  }

  // Subtract another vector
  sub(v) {
    this.x -= v.x;
    this.y -= v.y;
    return this;
  }

  // Multiply by scalar
  mult(scalar) {
    this.x *= scalar;
    this.y *= scalar;
    return this;
  }

  // Divide by scalar
  div(scalar) {
    if (scalar !== 0) {
      this.x /= scalar;
      this.y /= scalar;
    }
    return this;
  }

  // Get magnitude (length) of vector
  mag() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  // Get squared magnitude (faster, avoids sqrt)
  magSq() {
    return this.x * this.x + this.y * this.y;
  }

  // Normalize vector to unit length
  normalize() {
    const m = this.mag();
    if (m !== 0) {
      this.div(m);
    }
    return this;
  }

  // Limit magnitude to max value
  limit(max) {
    const mSq = this.magSq();
    if (mSq > max * max) {
      this.normalize().mult(max);
    }
    return this;
  }

  // Get distance to another vector
  dist(v) {
    const dx = this.x - v.x;
    const dy = this.y - v.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  // Get angle in radians (0 = right, Math.PI/2 = down)
  heading() {
    return Math.atan2(this.y, this.x);
  }

  // Rotate by angle (radians)
  rotate(angle) {
    const newHeading = this.heading() + angle;
    const mag = this.mag();
    this.x = Math.cos(newHeading) * mag;
    this.y = Math.sin(newHeading) * mag;
    return this;
  }

  // Dot product
  dot(v) {
    return this.x * v.x + this.y * v.y;
  }

  // Static methods for creating vectors without modifying originals

  static add(v1, v2) {
    return new Vector2D(v1.x + v2.x, v1.y + v2.y);
  }

  static sub(v1, v2) {
    return new Vector2D(v1.x - v2.x, v1.y - v2.y);
  }

  static mult(v, scalar) {
    return new Vector2D(v.x * scalar, v.y * scalar);
  }

  static div(v, scalar) {
    return new Vector2D(v.x / scalar, v.y / scalar);
  }

  static dist(v1, v2) {
    return v1.dist(v2);
  }

  static fromAngle(angle, length = 1) {
    return new Vector2D(Math.cos(angle) * length, Math.sin(angle) * length);
  }

  static random2D() {
    const angle = Math.random() * Math.PI * 2;
    return Vector2D.fromAngle(angle);
  }
}
