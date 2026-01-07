import { useAtom } from "jotai";
import { motion } from "motion/react";
import React, { useMemo } from "react";
import { EdgeType } from "../../atoms/edges_atom";
import { nodesAtom, selectedNodeAtom } from "../../atoms/nodes_atom";

interface EdgeProps {
  edge: EdgeType;
}

const Edge: React.FC<EdgeProps> = ({ edge }) => {
  const [nodes] = useAtom(nodesAtom);
  const [selectedNode] = useAtom(selectedNodeAtom);

  const COLORS = {
    volume: "#FFAA00",
    service: "#00FF66",
  };

  const fromNode = nodes.find((n) => n.name === edge.source);
  const toNode = nodes.find((n) => n.name === edge.target);

  const isSelected = useMemo(() => {
    if (!selectedNode) return true;
    if (!fromNode || !toNode) return false;
    return selectedNode === fromNode.id || selectedNode === toNode.id;
  }, [fromNode, selectedNode, toNode]);

  if (!fromNode || !toNode) return null;

  // Get node dimensions with defaults
  const fromWidth = fromNode.width || 256;
  const fromHeight = fromNode.height || 80;
  const toWidth = toNode.width || 256;
  const toHeight = toNode.height || 80;

  // Calculate node centers
  const fromCenter = {
    x: fromNode.x + fromWidth / 2,
    y: fromNode.y + fromHeight / 2,
  };
  const toCenter = {
    x: toNode.x + toWidth / 2,
    y: toNode.y + toHeight / 2,
  };

  // Calculate direction
  const dx = toCenter.x - fromCenter.x;
  const dy = toCenter.y - fromCenter.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  // Get connection point on node edge
  const getEdgePoint = (
    center: { x: number; y: number },
    width: number,
    height: number,
    target: { x: number; y: number }
  ) => {
    const tdx = target.x - center.x;
    const tdy = target.y - center.y;

    if (tdx === 0 && tdy === 0) {
      return { x: center.x, y: center.y + height / 2 };
    }

    const halfW = width / 2;
    const halfH = height / 2;

    // Calculate intersection with rectangle
    const absTdx = Math.abs(tdx);
    const absTdy = Math.abs(tdy);

    let scale;
    if (absTdx * halfH > absTdy * halfW) {
      // Hits left or right side
      scale = halfW / absTdx;
    } else {
      // Hits top or bottom
      scale = halfH / absTdy;
    }

    return {
      x: center.x + tdx * scale,
      y: center.y + tdy * scale,
    };
  };

  const start = getEdgePoint(fromCenter, fromWidth, fromHeight, toCenter);
  const end = getEdgePoint(toCenter, toWidth, toHeight, fromCenter);

  // Calculate control points for smooth curve
  const midX = (start.x + end.x) / 2;
  const midY = (start.y + end.y) / 2;

  // Curve offset based on distance and direction
  const curveStrength = Math.min(distance * 0.3, 100);
  const isMoreHorizontal = Math.abs(dx) > Math.abs(dy);

  let cp1, cp2;
  if (isMoreHorizontal) {
    // Curve vertically for horizontal connections
    const curveDir = dy > 0 ? -1 : 1;
    cp1 = { x: start.x + (end.x - start.x) * 0.3, y: start.y + curveDir * curveStrength * 0.5 };
    cp2 = { x: start.x + (end.x - start.x) * 0.7, y: end.y + curveDir * curveStrength * 0.5 };
  } else {
    // Curve horizontally for vertical connections
    const curveDir = dx > 0 ? -1 : 1;
    cp1 = { x: start.x + curveDir * curveStrength * 0.5, y: start.y + (end.y - start.y) * 0.3 };
    cp2 = { x: end.x + curveDir * curveStrength * 0.5, y: start.y + (end.y - start.y) * 0.7 };
  }

  // Calculate midpoint on bezier for label
  const t = 0.5;
  const mt = 1 - t;
  const midPoint = {
    x: mt*mt*mt*start.x + 3*mt*mt*t*cp1.x + 3*mt*t*t*cp2.x + t*t*t*end.x,
    y: mt*mt*mt*start.y + 3*mt*mt*t*cp1.y + 3*mt*t*t*cp2.y + t*t*t*end.y,
  };

  // Use stored edge type or detect from nodes
  const isVolume = edge.type === "volume" || fromNode.type === "volume" || toNode.type === "volume";

  // Use custom color if provided
  const strokeColor = edge.color || (isVolume ? COLORS.volume : COLORS.service);

  const markerId = `arrow-${edge.id.replace(/[^a-zA-Z0-9]/g, '')}`;

  const pathD = `M ${start.x} ${start.y} C ${cp1.x} ${cp1.y}, ${cp2.x} ${cp2.y}, ${end.x} ${end.y}`;

  return (
    <g>
      {/* Arrow marker */}
      <defs>
        <marker
          id={markerId}
          markerWidth="12"
          markerHeight="12"
          refX="10"
          refY="6"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path
            d="M 0 0 L 12 6 L 0 12 L 4 6 Z"
            fill={strokeColor}
          />
        </marker>
      </defs>

      {/* Main edge path */}
      <motion.path
        d={pathD}
        stroke={strokeColor}
        strokeWidth={isSelected ? 2.5 : 1.5}
        fill="none"
        strokeDasharray={isVolume ? "6 4" : undefined}
        strokeLinecap="round"
        markerEnd={`url(#${markerId})`}
        initial={{ opacity: 0 }}
        animate={{
          opacity: isSelected ? 1 : 0.4,
        }}
        transition={{ duration: 0.2 }}
      />

      {/* Flow animation when selected */}
      {isSelected && !isVolume && (
        <motion.circle
          key={pathD} // Re-create when path changes
          r={4}
          fill={strokeColor}
          initial={{ offsetDistance: "0%" }}
          animate={{ offsetDistance: "100%" }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            offsetPath: `path("${pathD}")`,
          }}
        />
      )}

      {/* Label */}
      {edge.description && (
        <g
          style={{
            opacity: isSelected ? 1 : 0.6,
            transition: "opacity 0.2s",
          }}
        >
          <rect
            x={midPoint.x - (edge.description.length * 3.5 + 10)}
            y={midPoint.y - 11}
            width={edge.description.length * 7 + 20}
            height={22}
            rx={11}
            fill="#0a0a0a"
            stroke={strokeColor}
            strokeWidth={1.5}
          />
          <text
            x={midPoint.x}
            y={midPoint.y + 4}
            fill={strokeColor}
            fontSize={12}
            fontFamily="ui-monospace, monospace"
            textAnchor="middle"
            fontWeight={500}
          >
            {edge.description}
          </text>
        </g>
      )}
    </g>
  );
};

export default Edge;
