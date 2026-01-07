import { useAtom, useSetAtom } from "jotai";
import { LayoutGroup } from "motion/react";
import React, { useLayoutEffect, useRef, useCallback } from "react";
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
  const [nodes] = useAtom(nodesAtom);
  const [edges] = useAtom(edgesAtom);
  const [, setSelectedNode] = useAtom(selectedNodeAtom);
  const [view, setView] = useAtom(viewAtom);
  const [, createNewNode] = useAtom(createNodeAtom);

  const isPanning = useRef(false);
  const lastPanPos = useRef({ x: 0, y: 0 });

  const handleGridContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleCtrlClick = (e: React.MouseEvent) => {
    if (!gridRef.current) return;
    if (!e.ctrlKey) return;
    const rect = gridRef.current.getBoundingClientRect();
    // Account for pan and scale
    const nodeX = (e.clientX - rect.left - view.panX) / view.scale;
    const nodeY = (e.clientY - rect.top - view.panY) / view.scale;
    createNewNode({
      x: nodeX,
      y: nodeY,
      type: "service",
      data: { image: "nginx/nginx:latest" },
    });
  };

  // Zoom with mouse wheel
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const rect = gridRef.current?.getBoundingClientRect();
      if (!rect) return;

      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
      const newScale = Math.min(Math.max(view.scale * zoomFactor, 0.2), 3);

      // Zoom towards mouse position
      const scaleChange = newScale / view.scale;
      const newPanX = mouseX - (mouseX - view.panX) * scaleChange;
      const newPanY = mouseY - (mouseY - view.panY) * scaleChange;

      setView((prev) => ({
        ...prev,
        scale: newScale,
        panX: newPanX,
        panY: newPanY,
      }));
    },
    [view.scale, view.panX, view.panY, setView]
  );

  // Pan with middle mouse button or space+drag
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button === 1 || (e.button === 0 && e.altKey)) {
        // Middle mouse or Alt+click
        isPanning.current = true;
        lastPanPos.current = { x: e.clientX, y: e.clientY };
        e.preventDefault();
      }
    },
    []
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isPanning.current) {
        const dx = e.clientX - lastPanPos.current.x;
        const dy = e.clientY - lastPanPos.current.y;
        lastPanPos.current = { x: e.clientX, y: e.clientY };

        setView((prev) => ({
          ...prev,
          panX: prev.panX + dx,
          panY: prev.panY + dy,
        }));
      }
    },
    [setView]
  );

  const handleMouseUp = useCallback(() => {
    isPanning.current = false;
  }, []);

  useLayoutEffect(() => {
    if (!gridRef.current) return;
    const { width, height } = gridRef.current.getBoundingClientRect();
    setView((prev) => ({ ...prev, gridWidth: width, gridHeight: height }));
  }, [setView]);

  // Reset zoom handler
  const resetZoom = useCallback(() => {
    setView((prev) => ({ ...prev, scale: 1, panX: 0, panY: 0 }));
  }, [setView]);

  return (
    <>
      <div className="relative w-full h-full border border-white/20 bg-zinc-900 gap-4 overflow-hidden rounded-l-2xl">
        <div
          ref={gridRef}
          onClick={handleCtrlClick}
          onDoubleClick={() => setSelectedNode(null)}
          onContextMenu={handleGridContextMenu}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="w-full h-full rounded-2xl absolute left-0 top-0 cursor-grab active:cursor-grabbing"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,245,0.1) 1px, transparent 1px)",
            backgroundSize: `${24 * view.scale}px ${24 * view.scale}px`,
            backgroundPosition: `${view.panX}px ${view.panY}px`,
          }}
        >
          {/* Transformed content */}
          <div
            style={{
              transform: `translate(${view.panX}px, ${view.panY}px) scale(${view.scale})`,
              transformOrigin: "0 0",
              width: "100%",
              height: "100%",
              position: "absolute",
            }}
          >
            {/* Edges layer */}
            <svg
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                pointerEvents: "none",
                width: "100%",
                height: "100%",
                overflow: "visible",
              }}
            >
              {edges.map((edge) => (
                <Edge key={edge.id} edge={edge} />
              ))}
            </svg>

            {/* Nodes layer */}
            <LayoutGroup>
              {nodes.map((node) => (
                <Node key={node.id} node={node} />
              ))}
            </LayoutGroup>
          </div>

          <Toolbar onResetZoom={resetZoom} />
        </div>
      </div>
    </>
  );
}

export default Grid;
