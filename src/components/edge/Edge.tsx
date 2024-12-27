import { useAtom } from "jotai";
import { motion } from "motion/react";
import React from "react";
import { edgesAtom } from "../../atoms/edges_atom";
import { nodesAtom, selectedNodeAtom } from "../../atoms/nodes_atom";

interface EdgeProps {
  id: string;
}

const Edge: React.FC<EdgeProps> = ({ id }) => {
  const [nodes] = useAtom(nodesAtom);
  const [edges] = useAtom(edgesAtom);
  const [selectedNode] = useAtom(selectedNodeAtom);

  const COLORS = {
    volume: "#FFAA00",
    service: "#00FF66",
  };

  const edge = edges.find((e) => e.id === id);
  if (!edge) return null;

  const fromNode = nodes.find((n) => n.name === edge.source);
  const toNode = nodes.find((n) => n.name === edge.target);

  if (!fromNode || !toNode) return null;

  const getNodeCenter = (node: typeof fromNode) => ({
    x: node.x + (node.width || 0) / 2,
    y: node.y + (node.height || 0) / 2,
  });

  const fromCenter = getNodeCenter(fromNode);
  const toCenter = getNodeCenter(toNode);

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

  const isSelected = selectedNode === fromNode.id || selectedNode === toNode.id;

  return (
    <>
      <motion.path
        d={`M ${fromCenter.x} ${fromCenter.y} 
         C ${controlPoint1.x} ${controlPoint1.y}, 
           ${controlPoint2.x} ${controlPoint2.y}, 
           ${toCenter.x} ${toCenter.y}`}
        animate={{
          opacity: isSelected ? 1 : 0.4, // Animate the opacity based on isSelected
          filter: isSelected ? "brightness(1.2)" : "brightness(0.6)", // Optional
        }}
        transition={{
          duration: 0.2, // Animation duration in seconds
          ease: "easeInOut", // Easing function
        }}
        stroke={strokeColor}
        strokeWidth={isSelected ? 3 : 1}
        fill="none"
        markerMid="url(#arrowhead)"
        initial={{ opacity: 0 }}
        exit={{ opacity: 0 }}
      />
    </>
  );
};

export default Edge;
