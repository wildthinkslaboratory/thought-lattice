import { describe, it, expect } from "vitest";

import {
  rectangleIntersection,
  circleIntersection,
  type Rectangle,
  type Circle,
} from "./edgeGeometry";

describe("rectangleIntersection", () => {
  const rectangle: Rectangle = {
    center: { x: 10, y: 20 },
    width: 100,
    height: 60,
  };

  it("intersects the right boundary", () => {
    expect(rectangleIntersection(rectangle, { x: 200, y: 20 })).toEqual({
      x: 60,
      y: 20,
    });
  });

  it("intersects the left boundary", () => {
    expect(rectangleIntersection(rectangle, { x: -200, y: 20 })).toEqual({
      x: -40,
      y: 20,
    });
  });

  it("intersects the bottom boundary", () => {
    expect(rectangleIntersection(rectangle, { x: 10, y: 200 })).toEqual({
      x: 10,
      y: 50,
    });
  });

  it("intersects the top boundary", () => {
    expect(rectangleIntersection(rectangle, { x: 10, y: -200 })).toEqual({
      x: 10,
      y: -10,
    });
  });

  it("intersects a vertical side diagonally", () => {
    expect(rectangleIntersection(rectangle, { x: 110, y: 60 })).toEqual({
      x: 60,
      y: 40,
    });
  });

  it("intersects a horizontal side diagonally", () => {
    expect(rectangleIntersection(rectangle, { x: 50, y: 100 })).toEqual({
      x: 25,
      y: 50,
    });
  });

  it("intersects a corner", () => {
    expect(rectangleIntersection(rectangle, { x: 110, y: 80 })).toEqual({
      x: 60,
      y: 50,
    });
  });

  it("extends the ray when the point is inside the rectangle", () => {
    expect(rectangleIntersection(rectangle, { x: 20, y: 20 })).toEqual({
      x: 60,
      y: 20,
    });
  });

  it("handles coincident centers", () => {
    expect(rectangleIntersection(rectangle, rectangle.center)).toEqual(
      rectangle.center,
    );
  });
});

describe("circleIntersection", () => {
  const circle: Circle = {
    center: { x: 10, y: 20 },
    radius: 25,
  };

  it("intersects horizontally", () => {
    expect(circleIntersection(circle, { x: 100, y: 20 })).toEqual({
      x: 35,
      y: 20,
    });
  });

  it("intersects vertically", () => {
    expect(circleIntersection(circle, { x: 10, y: -100 })).toEqual({
      x: 10,
      y: -5,
    });
  });

  it("intersects diagonally", () => {
    const result = circleIntersection(circle, {
      x: 40,
      y: 60,
    });

    expect(result.x).toBeCloseTo(25);
    expect(result.y).toBeCloseTo(40);
  });

  it("extends the ray when the point is inside the circle", () => {
    expect(circleIntersection(circle, { x: 15, y: 20 })).toEqual({
      x: 35,
      y: 20,
    });
  });

  it("handles coincident centers", () => {
    expect(circleIntersection(circle, circle.center)).toEqual(circle.center);
  });
});
