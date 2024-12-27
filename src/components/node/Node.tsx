import { useAtom } from "jotai";
import { ChevronsLeftRightEllipsis, Network } from "lucide-react";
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
import { useAddEdge } from "../../hooks/useAddEdge";
import Service from "./partials/Service";
import Volume from "./partials/Volume";

interface NodeProps {
  node: NodeType;
}

const Node: React.FC<NodeProps> = ({ node }) => {
  const handleNodeClick = useAddEdge();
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
        opacity: isPartOfSelectedEdges ? 1 : 0.3,
        filter: isPartOfSelectedEdges ? "brightness(1)" : "brightness(0.6)",
      }}
      className="shadow-md w-64 h-fit bg-zinc-950 border border-white/20 rounded-xl backdrop-blur-sm cursor-grab text-white"
    >
      {node.type === "service" ? (
        <Service node={node} />
      ) : (
        <Volume node={node} />
      )}
      <div className="w-full h-[1px] bg-white/10" />
      <div className="p-3 grid grid-cols-[min-content_1fr] items-center gap-2">
        <Network size={16} className="stroke-lime-400" />
        <code className="text-xs rounded text-lime-400 flex items-center gap-1">
          {node.ports?.length ?? 0}{" "}
          {node.ports?.length === 1 ? "port" : "ports"}
        </code>
        {node.ports?.map((port, index) => (
          <React.Fragment key={node.id + index}>
            <ChevronsLeftRightEllipsis size={16} className="stroke-lime-400" />
            <code className="text-xs rounded text-lime-400">{port}</code>
          </React.Fragment>
        ))}
      </div>
      <div
        className="px-2 py-1 text-xs flex items-center justify-center outline outline-1 outline-offset-4 outline-emerald-200/20 bg-emerald-500 rounded-full bottom-0 left-1/2 absolute translate-y-1/2 -translate-x-1/2 z-10 cursor-pointer"
        onClick={() => handleNodeClick(node.name)}
      />
      {selectedNode === node.id && (
        <motion.div
          layoutId="selection"
          className="absolute w-full h-full left-0 top-0 border border-lime-300/50 border-dashed bg-lime-300/0 rounded-xl pointer-events-none"
        >
          <div className="absolute border-lime-300 w-3 h-3 border-t-2 border-l-2 -left-3 -top-3" />
          <div className="absolute border-lime-300 w-3 h-3 border-t-2 border-r-2 -right-3 -top-3" />
          <div className="absolute border-lime-300 w-3 h-3 border-b-2 border-l-2 -left-3 -bottom-3" />
          <div className="absolute border-lime-300 w-3 h-3 border-b-2 border-r-2 -right-3 -bottom-3" />
        </motion.div>
      )}
    </motion.div>
  );
};

export default Node;
