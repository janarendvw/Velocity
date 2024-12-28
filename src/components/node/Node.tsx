import { useAtom } from "jotai";
import { motion } from "motion/react";
import React, { useLayoutEffect, useMemo } from "react";
import {
  deleteNodeAtom,
  NodeType,
  selectedNodeAtom,
  setSelectedNodeAtom,
  updateNodePositionAtom,
  updateNodeSizeAtom,
} from "../../atoms/nodes_atom";

import { edgesAtom } from "../../atoms/edges_atom";
import { viewAtom } from "../../atoms/view_atom";
// import { useAddEdge } from "../../hooks/useAddEdge";
import Service from "./partials/Service";
import Volume from "./partials/Volume";

type NodeProps = {
  node: NodeType;
};

const Node: React.FC<NodeProps> = ({ node }) => {
  // const handleNodeClick = useAddEdge();
  const nodeRef = React.useRef<HTMLDivElement>(null);
  const [, updateNodePosition] = useAtom(updateNodePositionAtom);
  const [edges] = useAtom(edgesAtom);
  const [view] = useAtom(viewAtom);
  const [, updateNodeSize] = useAtom(updateNodeSizeAtom);
  const [, deleteNode] = useAtom(deleteNodeAtom);
  const [, selectNode] = useAtom(setSelectedNodeAtom);
  const [selectedNode] = useAtom(selectedNodeAtom);

  const handleMouseDown = (e: React.MouseEvent) => {
    const startX = e.clientX;
    const startY = e.clientY;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;
      updateNodePosition({
        id: node.id,
        x: node.x + deltaX,
        y: node.y + deltaY,
      });
    };

    const onMouseUp = () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  const isPartOfSelectedEdges = useMemo(() => {
    if (!selectedNode) return true;
    if (selectedNode === node.id) return true;
    // return all edges that are connected to the currently selected node
    const highlightedEdges = edges.filter(
      (edge) => edge.source === selectedNode || edge.target === selectedNode
    );
    // check if the current node is part of the highlighted edges
    return highlightedEdges.some(
      (edge) => edge.source === node.name || edge.target === node.name
    );
  }, [edges, node.name, selectedNode, node.id]);

  const handleDoubleClick = (
    e: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    selectNode(node.id);
  };
  const handleDelete = () => {
    deleteNode(node.id);
  };

  useLayoutEffect(() => {
    if (!nodeRef.current) return;
    const rect = nodeRef.current.getBoundingClientRect();

    updateNodeSize({
      id: node.id,
      width: rect.width,
      height: rect.height,
    });
  }, [nodeRef, updateNodeSize, node.id, view]);
  return (
    <motion.div
      onContextMenu={(e) => {
        e.preventDefault();
        handleDelete();
      }}
      ref={nodeRef}
      onMouseDown={handleMouseDown}
      onDoubleClick={(e) => handleDoubleClick(e)}
      style={{
        position: "absolute",
        left: node.x,
        top: node.y,
        zIndex: 10,
      }}
      animate={{
        opacity: isPartOfSelectedEdges ? 1 : 0.1,
        filter: isPartOfSelectedEdges
          ? "brightness(1) blur(0px) saturate(1)"
          : "brightness(1) blur(0px) saturate(0)",
      }}
      className={`shadow-md w-64 h-fit ${node.type === "service" ? "bg-zinc-950 border-zinc-900" : "bg-amber-500/20 border-amber-500/10"} border-[1px] rounded-xl backdrop-blur-md cursor-grab text-white`}
    >
      <div className="flex-1 px-1 pt-2 flex items-center justify-center">
        <div className="grid grid-cols-6 gap-0.5">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-0.5 w-0.5 bg-white/30 rounded" />
          ))}
        </div>
      </div>
      {node.type === "service" ? (
        <Service node={node} />
      ) : (
        <Volume node={node} />
      )}
      {/* <div
        className="px-1 py-2 text-xs flex items-center justify-center bg-emerald-500 rounded-full bottom-1/2 right-0 absolute translate-y-1/2 translate-x-1/2 z-10 cursor-pointer"
        onClick={() => handleNodeClick(node.name)}
      /> */}
      {/* {selectedNode === node.id && (
        <motion.div
          layoutId="selection"
          className="absolute w-full h-full left-0 top-0 outline-double outline-1 outline-emerald-300 outline-offset-[20px] border-dashed rounded-xl pointer-events-none"
        />
      )} */}
    </motion.div>
  );
};

export default Node;
