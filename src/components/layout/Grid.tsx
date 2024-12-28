import { useAtom, useSetAtom } from "jotai";
import { LayoutGroup } from "motion/react";
import React, { useLayoutEffect, useRef } from "react";
import { edgesAtom } from "../../atoms/edges_atom";
import {
  createNodeAtom,
  nodesAtom,
  selectedNodeAtom,
} from "../../atoms/nodes_atom";
import { viewAtom } from "../../atoms/view_atom";
import Edge from "../edge/Edge";
import Node from "../node/Node";
import Toolbar from "./Toolbar";

function Grid() {
  const gridRef = useRef<HTMLDivElement>(null);
  const handleGridContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
  };
  const [nodes] = useAtom(nodesAtom);
  const [edges] = useAtom(edgesAtom);
  const [, setSelectedNode] = useAtom(selectedNodeAtom);
  const setView = useSetAtom(viewAtom);
  const [, createNewNode] = useAtom(createNodeAtom);

  const handleCtrlClick = (e: React.MouseEvent) => {
    if (!gridRef.current) return;
    if (!e.ctrlKey) return;
    const { x, y } = gridRef.current.getBoundingClientRect();
    const nodeX = e.clientX - x;
    const nodeY = e.clientY - y;
    createNewNode({
      x: nodeX,
      y: nodeY,
      type: "service",
      data: { image: "nginx/nginx:latest" },
    });
  };

  useLayoutEffect(() => {
    if (!gridRef.current) return;
    const { width, height } = gridRef.current.getBoundingClientRect();
    setView((prev) => ({ ...prev, gridWidth: width, gridHeight: height }));
  }, [setView]);

  return (
    <>
      <div className="relative w-full h-full border border-white/20 bg-gradient-to-br bg-zinc-900 gap-4 overflow-hidden rounded-l-2xl">
        <div
          ref={gridRef}
          onClick={handleCtrlClick}
          onDoubleClick={() => setSelectedNode(null)}
          onContextMenu={handleGridContextMenu}
          className="w-full h-full rounded-2xl absolute left-0 top-0"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,245,0.1) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          <LayoutGroup>
            {nodes.map((node) => (
              <Node key={node.id} node={node} />
            ))}
          </LayoutGroup>

          <svg
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              pointerEvents: "none",
              width: "100%",
              height: "100%",
              zIndex: 1,
            }}
            className="animate-dash"
          >
            {edges.map((edge) => (
              <Edge key={edge.id} edge={edge} />
            ))}
          </svg>
          <Toolbar />
        </div>
      </div>
    </>
  );
}

export default Grid;
