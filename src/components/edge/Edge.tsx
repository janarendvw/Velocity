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

  const getNodeCenter = (node: typeof fromNode) => ({
    x: node.x + (node.width || 0) / 2,
    y: node.y + (node.height || 0) / 2,
  });

  const fromCenter = getNodeCenter(fromNode);
  const toCenter = getNodeCenter(toNode);

  const controlPoint1 = {
    x: fromCenter.x + (toCenter.x - fromCenter.x) / 2,
    y: fromCenter.y * 1.2,
  };

  const controlPoint2 = {
    x: toCenter.x - (toCenter.x - fromCenter.x) / 2,
    y: toCenter.y * 1.2,
  };

  const isVolume = fromNode.type === "volume" || toNode.type === "volume";

  const strokeColor =
    isVolume
      ? COLORS.volume
      : COLORS.service;

  return (
    <>
      <motion.path
      d={`M ${fromCenter.x} ${fromCenter.y} 
       C ${controlPoint1.x} ${controlPoint1.y}, 
         ${controlPoint2.x} ${controlPoint2.y}, 
         ${toCenter.x} ${toCenter.y}`}
      animate={{
        opacity: isSelected ? 1 : 0.4,
        filter: isSelected ? `brightness(1.2)` : "brightness(0.6)",
      }}
      transition={{
        duration: 0.2,
        ease: "easeInOut",
      }}
      stroke={strokeColor}
      strokeWidth={isSelected ? 1.8 : 1}
      fill="none"
      strokeDasharray={isVolume ? "2 4" : "8 4"}
      markerMid="url(#arrowhead)"
      initial={{ opacity: 0 }}
      exit={{ opacity: 0 }}
      />
    </>
  );
};

export default Edge;
