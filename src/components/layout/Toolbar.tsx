import { LayoutPanelLeft } from "lucide-react";
import { useArrangeNodes } from "../../hooks/useArrangeNodes";
import SwapViewButton from "./SwapViewButton";

type Props = {};

function Toolbar({}: Props) {
  const arrangeNodesFunc = useArrangeNodes();
  return (
    <div className="absolute left-1/2 -translate-x-1/2 bottom-5 bg-zinc-800 border border-white/10 flex items-center px-5 py-3 gap-4 rounded-xl">
      <SwapViewButton />
        <div className="w-[1px] h-5 bg-white/10" />
      <button className="flex items-center justify-center" onClick={() => arrangeNodesFunc()}>
        <LayoutPanelLeft className="stroke-white" />
      </button>
    </div>
  );
}

export default Toolbar;
