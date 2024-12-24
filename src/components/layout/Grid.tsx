import { useAtom, useSetAtom } from "jotai";
import { LayoutGroup } from "motion/react";
import React, { useLayoutEffect, useRef } from "react";
import { edgesAtom } from "../../atoms/edges_atom";
import { createNodeAtom, nodesAtom } from "../../atoms/nodes_atom";
import { viewAtom } from "../../atoms/view_atom";
import ArrangeNodes from "../../utils/arrangeNodes";
import Edge from "../Edge";
import Node from "../node/Node";
import SwapViewButton from "./SwapViewButton";

function Grid() {
  const gridRef = useRef<HTMLDivElement>(null);
  const handleGridContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const [nodes] = useAtom(nodesAtom);
  const [edges] = useAtom(edgesAtom);
  const setView = useSetAtom(viewAtom);
  const [, createNewNode] = useAtom(createNodeAtom);

  const handleDoubleClick = (e: React.MouseEvent) => {
    if (!gridRef.current) return;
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
  }, [gridRef.current]);

  return (
    <>
      <div
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleGridContextMenu}
        ref={gridRef}
        className="relative w-full h-full border border-white/20 bg-gradient-to-br bg-zinc-900 gap-4 overflow-hidden rounded-lg"
      >
        <div
          className="w-full h-full rounded-2xl absolute left-0 top-0"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,245,0.1) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />

        <LayoutGroup>
          {nodes.map((node) => (
            <Node key={node.id} id={node.id} />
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
            <Edge key={edge.id} id={edge.id} />
          ))}
        </svg>
        <div className="text-white/40 absolute bottom-4 left-4">
          <SwapViewButton />
          <ArrangeNodes />
        </div>
      </div>
    </>
  );
}

export default Grid;
