import { LayoutPanelLeft } from "lucide-react";
import { useArrangeNodes } from "../../hooks/useArrangeNodes";
import SwapViewButton from "./SwapViewButton";

function Toolbar() {
  const arrangeNodesFunc = useArrangeNodes();
  return (
    <div className="absolute left-1/2 -translate-x-1/2 bottom-5 bg-stone-600 flex items-center px-5 py-3 gap-4 rounded-xl z-30">
      <SwapViewButton />
        <div className="w-[1px] h-5 bg-white/10" />
      <button className="flex items-center justify-center" onClick={() => arrangeNodesFunc()}>
        <LayoutPanelLeft size={16} className="stroke-white" />
      </button>
    </div>
  );
}

export default Toolbar;
