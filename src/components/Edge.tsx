// Edge.tsx
import { useAtom } from "jotai";
import React from "react";
import { edgesAtom } from "../atoms/edges_atom";
import { nodesAtom } from "../atoms/nodes_atom";

interface EdgeProps {
  id: string;
}

const Edge: React.FC<EdgeProps> = ({ id }) => {
  const [nodes] = useAtom(nodesAtom);
  const [edges] = useAtom(edgesAtom);

  const volumeEdgeColor = "#FFAA55";
  const serviceEdgeColor = "#55FFAA";

  const volumeGlow = "drop-shadow(0 0 5px #FFAA55)";
  const serviceGlow = "drop-shadow(0 0 5px #55FFAA)";

  const edge = edges.find((e) => e.id === id);
  if (!edge) return null;

  const fromNode = nodes.find((n) => n.id === edge.from);
  const toNode = nodes.find((n) => n.id === edge.to);

  if (!fromNode || !toNode) return null;

  const x1 = fromNode.x;
  const y1 = fromNode.y + 70;
  const x2 = toNode.x;
  const y2 = toNode.y + 70;

  return (
    <>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={
          fromNode.type === "volume" || toNode.type === "volume"
            ? volumeEdgeColor
            : serviceEdgeColor
        }
        strokeWidth={2}
      />
    </>
  );
};

export default Edge;
