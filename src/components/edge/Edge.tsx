// Edge.tsx
import React from "react";
import { useAtom } from "jotai";
import { edgesAtom } from "../../atoms/edges_atom";
import { nodesAtom } from "../../atoms/nodes_atom";

interface EdgeProps {
  id: string;
}

const Edge: React.FC<EdgeProps> = ({ id }) => {
  const [nodes] = useAtom(nodesAtom);
  const [edges] = useAtom(edgesAtom);

  const COLORS = {
    volume: "#FFAA00",
    service: "#00FF66",
  };

  const edge = edges.find((e) => e.id === id);
  if (!edge) return null;

  const fromNode = nodes.find((n) => n.id === edge.from);
  const toNode = nodes.find((n) => n.id === edge.to);

  if (!fromNode || !toNode) return null;

  const getNodeCenter = (node: typeof fromNode) => ({
    x: node.x + (node.width || 0) / 2,
    y: node.y + (node.height || 0) / 2,
  });

  const fromCenter = getNodeCenter(fromNode);
  const toCenter = getNodeCenter(toNode);

  // Controlepunten berekenen voor een vloeiende curve
  const controlPoint1 = {
    x: fromCenter.x + (toCenter.x - fromCenter.x) / 3,
    y: fromCenter.y * 1.2,
  };

  const controlPoint2 = {
    x: toCenter.x - (toCenter.x - fromCenter.x) / 3,
    y: toCenter.y * 1.2,
  };

  const strokeColor =
    fromNode.type === "volume" || toNode.type === "volume"
      ? COLORS.volume
      : COLORS.service;

  return (
    <path
      d={`M ${fromCenter.x} ${fromCenter.y} 
         C ${controlPoint1.x} ${controlPoint1.y}, 
           ${controlPoint2.x} ${controlPoint2.y}, 
           ${toCenter.x} ${toCenter.y}`}
      strokeLinecap="round"
      strokeLinejoin="round"
      stroke={strokeColor}
      strokeWidth={3}
      fill="none"
    />
  );
};

export default Edge;
