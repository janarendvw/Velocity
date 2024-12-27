import { useState, useEffect, useCallback } from "react";

function useGridPanAndZoom(gridRef: React.RefObject<HTMLDivElement>) {
  const [isPanning, setIsPanning] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  const handleMouseDown = useCallback((e:MouseEvent) => {
    if (e.button === 1 && gridRef.current) {
      // Middle mouse button pressed
      e.preventDefault();
      setIsPanning(true);
      setStartPoint({ x: e.clientX, y: e.clientY });
    }
  }, [gridRef]);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (isPanning && gridRef.current) {
        const deltaX = e.clientX - startPoint.x;
        const deltaY = e.clientY - startPoint.y;
        setStartPoint({ x: e.clientX, y: e.clientY });
        setPanOffset((prev) => ({ x: prev.x + deltaX, y: prev.y + deltaY }));
      }
    },
    [isPanning, startPoint]
  );

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  const handleWheel = useCallback((e: WheelEvent) => {
    if (gridRef.current) {
      e.preventDefault();
      const scaleFactor = 0.001;
      const newZoom = Math.min(Math.max(zoom - e.deltaY * scaleFactor, 0.5), 2); // Clamp zoom between 0.5 and 2

      const { x, y } = gridRef.current.getBoundingClientRect();
      const mouseX = e.clientX - x;
      const mouseY = e.clientY - y;

      const zoomRatio = newZoom / zoom;

      setPanOffset((prev) => ({
        x: mouseX - (mouseX - prev.x) * zoomRatio,
        y: mouseY - (mouseY - prev.y) * zoomRatio,
      }));

      setZoom(newZoom);
    }
  }, [gridRef, zoom]);

  useEffect(() => {
    if (!gridRef.current) return;

    const grid = gridRef.current;
    grid.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    grid.addEventListener("wheel", handleWheel);

    return () => {
      grid.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      grid.removeEventListener("wheel", handleWheel);
    };
  }, [gridRef, handleMouseDown, handleMouseMove, handleMouseUp, handleWheel]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.style.transform = `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`;
    }
  }, [panOffset, zoom, gridRef]);
}

export default useGridPanAndZoom;