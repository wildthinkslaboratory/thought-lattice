export interface Point {
  x: number;
  y: number;
}

export interface Rectangle {
  center: Point;
  width: number;
  height: number;
}

export interface Circle {
  center: Point;
  radius: number;
}

/**
 * Returns the intersection of the rectangle's boundary
 * with a ray extending from its center toward a point.
 */
export function rectangleIntersection(
  rectangle: Rectangle,
  toward: Point,
): Point {
  const { center, width, height } = rectangle;

  const dx = toward.x - center.x;
  const dy = toward.y - center.y;

  if (dx === 0 && dy === 0) {
    return { ...center };
  }

  const scale = Math.min(
    width / (2 * Math.abs(dx)),
    height / (2 * Math.abs(dy)),
  );

  return {
    x: center.x + scale * dx,
    y: center.y + scale * dy,
  };
}

/**
 * Returns the intersection of the circle's boundary
 * with a ray extending from its center toward a point.
 */
export function circleIntersection(circle: Circle, toward: Point): Point {
  const { center, radius } = circle;

  const dx = toward.x - center.x;
  const dy = toward.y - center.y;

  const distance = Math.hypot(dx, dy);

  if (distance === 0) {
    return { ...center };
  }

  const scale = radius / distance;

  return {
    x: center.x + scale * dx,
    y: center.y + scale * dy,
  };
}

export function midpoint(p1: Point, p2: Point): Point {
  return {
    x: (p1.x + p2.x) / 2,
    y: (p1.y + p2.y) / 2,
  };
}
