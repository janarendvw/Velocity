import { useAtom } from "jotai";
import { ChevronsLeftRightEllipsis, Network } from "lucide-react";
import { motion } from "motion/react";
import React, { useLayoutEffect } from "react";
import {
  deleteNodeAtom,
  nodesAtom,
  selectedNodeAtom,
  setSelectedNodeAtom,
  updateNodePositionAtom,
  updateNodeSizeAtom,
} from "../../atoms/nodes_atom";
import { viewAtom } from "../../atoms/view_atom";
import { useAddEdge } from "../../hooks/useAddEdge";
import Service from "./partials/Service";
import Volume from "./partials/Volume";

interface NodeProps {
  id: string;
}

const Node: React.FC<NodeProps> = ({ id }) => {
  const handleNodeClick = useAddEdge();
  const nodeRef = React.useRef<HTMLDivElement>(null);
  const [nodes] = useAtom(nodesAtom);
  const [view] = useAtom(viewAtom);
  const [, updateNodePosition] = useAtom(updateNodePositionAtom);
  const [, updateNodeSize] = useAtom(updateNodeSizeAtom);
  const [, deleteNode] = useAtom(deleteNodeAtom);
  const [, selectNode] = useAtom(setSelectedNodeAtom);
  const [selectedNode] = useAtom(selectedNodeAtom);
  const node = nodes.find((n) => n.id === id);
  if (!node) return null;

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

  const handleMouseUp = () => {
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
  }, [view.view]);

  return (
    <motion.div
      onContextMenu={(e) => {
        e.preventDefault();
        handleDelete();
      }}
      onDoubleClick={(e) => e.stopPropagation()}
      ref={nodeRef}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      initial={{ scale: 0, filter: "blur(10px)" }}
      animate={{ scale: 1, filter: "none" }}
      style={{
        position: "absolute",
        left: node.x,
        top: node.y,
        zIndex: 10,
      }}
      className="shadow-md w-64 h-fit bg-zinc-900/60 border border-white/10 rounded-xl backdrop-blur-sm cursor-grab text-white"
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
        className="w-2 h-5 outline outline-2 outline-offset-4 outline-emerald-200/10 bg-emerald-500 rounded-full top-1/2 absolute -translate-y-1/2 -translate-x-1/2 z-10 cursor-pointer"
        onClick={() => handleNodeClick(node.id)}
      />
      {selectedNode === node.id && (
        <motion.div
          layoutId="selection"
          animate={{ scale: 1.1 }}
          className="absolute w-full h-full left-0 top-0 border border-lime-300/50 border-dashed bg-lime-300/5 rounded-xl pointer-events-none"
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
