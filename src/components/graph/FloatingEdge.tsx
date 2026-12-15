import {
  BaseEdge,
  getStraightPath,
  useInternalNode,
  type EdgeProps,
  type InternalNode,
} from "@xyflow/react";

import {
  rectangleIntersection,
  circleIntersection,
  type Point,
} from "./edgeGeometry";

import type { GraphFlowNode } from "./flowAdapter";

function getNodeGeometry(node: InternalNode) {
  const width = node.measured.width;
  const height = node.measured.height;

  if (!width || !height) {
    return undefined;
  }

  const position = node.internals.positionAbsolute;

  return {
    center: {
      x: position.x + width / 2,
      y: position.y + height / 2,
    },
    width,
    height,
  };
}

function getBoundaryPoint(
  geometry: {
    center: Point;
    width: number;
    height: number;
  },
  toward: Point,
  circular: boolean,
): Point {
  if (circular) {
    return circleIntersection(
      {
        center: geometry.center,
        radius: geometry.width / 2,
      },
      toward,
    );
  }

  return rectangleIntersection(geometry, toward);
}

export default function FloatingEdge({
  id,
  source,
  target,
  markerStart,
  markerEnd,
  style,
  interactionWidth,
  label,
}: EdgeProps) {
  const sourceNode = useInternalNode<GraphFlowNode>(source);
  const targetNode = useInternalNode<GraphFlowNode>(target);

  if (!sourceNode || !targetNode) {
    return null;
  }

  const sourceGeometry = getNodeGeometry(sourceNode);
  const targetGeometry = getNodeGeometry(targetNode);

  if (!sourceGeometry || !targetGeometry) {
    return null;
  }

  const sourcePoint = getBoundaryPoint(
    sourceGeometry,
    targetGeometry.center,
    sourceNode.data.detailLevel === "structural",
  );

  const targetPoint = getBoundaryPoint(
    targetGeometry,
    sourceGeometry.center,
    targetNode.data.detailLevel === "structural",
  );
  const [edgePath, labelX, labelY] = getStraightPath({
    sourceX: sourcePoint.x,
    sourceY: sourcePoint.y,
    targetX: targetPoint.x,
    targetY: targetPoint.y,
  });

  return (
    <BaseEdge
      id={id}
      path={edgePath}
      markerStart={markerStart}
      markerEnd={markerEnd}
      style={style}
      interactionWidth={interactionWidth}
      label={label}
      labelX={labelX}
      labelY={labelY}
    />
  );
}
