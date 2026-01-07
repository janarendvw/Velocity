import { GitBranch, LayoutGrid, Sparkles, ZoomIn, ZoomOut, Maximize } from "lucide-react";
import { useAtom } from "jotai";
import { useAutoLayout } from "../../hooks/useAutoLayout";
import { useArrangeNodes } from "../../hooks/useArrangeNodes";
import { viewAtom } from "../../atoms/view_atom";
import SwapViewButton from "./SwapViewButton";

interface ToolbarProps {
  onResetZoom?: () => void;
}

function Toolbar({ onResetZoom }: ToolbarProps) {
  const arrangeNodesFunc = useArrangeNodes();
  const { autoLayout, hierarchicalLayout } = useAutoLayout();
  const [view, setView] = useAtom(viewAtom);

  const zoomIn = () => {
    setView((prev) => ({
      ...prev,
      scale: Math.min(prev.scale * 1.2, 3),
    }));
  };

  const zoomOut = () => {
    setView((prev) => ({
      ...prev,
      scale: Math.max(prev.scale * 0.8, 0.2),
    }));
  };

  return (
    <div className="absolute left-1/2 -translate-x-1/2 bottom-5 bg-zinc-800/90 backdrop-blur-sm border border-zinc-700 flex items-center px-4 py-2.5 gap-2 rounded-xl z-30 shadow-xl">
      <SwapViewButton />

      <div className="w-[1px] h-5 bg-zinc-600" />

      {/* Layout buttons */}
      <button
        className="flex items-center justify-center p-1.5 rounded-lg hover:bg-zinc-700 transition-colors group"
        onClick={() => arrangeNodesFunc()}
        title="Grid Layout"
      >
        <LayoutGrid size={18} className="stroke-zinc-400 group-hover:stroke-white transition-colors" />
      </button>

      <button
        className="flex items-center justify-center p-1.5 rounded-lg hover:bg-zinc-700 transition-colors group"
        onClick={() => hierarchicalLayout()}
        title="Hierarchical Layout"
      >
        <GitBranch size={18} className="stroke-zinc-400 group-hover:stroke-white transition-colors" />
      </button>

      <button
        className="flex items-center justify-center p-1.5 rounded-lg hover:bg-zinc-700 transition-colors group"
        onClick={() => autoLayout()}
        title="Auto Layout"
      >
        <Sparkles size={18} className="stroke-zinc-400 group-hover:stroke-white transition-colors" />
      </button>

      <div className="w-[1px] h-5 bg-zinc-600" />

      {/* Zoom controls */}
      <button
        className="flex items-center justify-center p-1.5 rounded-lg hover:bg-zinc-700 transition-colors group"
        onClick={zoomOut}
        title="Zoom Out"
      >
        <ZoomOut size={18} className="stroke-zinc-400 group-hover:stroke-white transition-colors" />
      </button>

      <button
        className="flex items-center justify-center px-2 py-1 rounded-lg hover:bg-zinc-700 transition-colors group min-w-[50px]"
        onClick={onResetZoom}
        title="Reset Zoom"
      >
        <span className="text-xs text-zinc-400 group-hover:text-white font-mono">
          {Math.round(view.scale * 100)}%
        </span>
      </button>

      <button
        className="flex items-center justify-center p-1.5 rounded-lg hover:bg-zinc-700 transition-colors group"
        onClick={zoomIn}
        title="Zoom In"
      >
        <ZoomIn size={18} className="stroke-zinc-400 group-hover:stroke-white transition-colors" />
      </button>

      <button
        className="flex items-center justify-center p-1.5 rounded-lg hover:bg-zinc-700 transition-colors group"
        onClick={onResetZoom}
        title="Fit to Screen"
      >
        <Maximize size={18} className="stroke-zinc-400 group-hover:stroke-white transition-colors" />
      </button>
    </div>
  );
}

export default Toolbar;
