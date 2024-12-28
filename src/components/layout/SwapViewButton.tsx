import { useAtom } from "jotai";
import { viewAtom } from "../../atoms/view_atom";
import {  FoldVertical,  UnfoldVertical } from "lucide-react";

function SwapViewButton() {
  const [view, setView] = useAtom(viewAtom);
  return (
    <div>
      <button
      className="flex items-center justify-center"
        onClick={() =>
          setView({
            ...view,
            view: view.view === "condensed" ? "expanded" : "condensed",
          })
        }
      >
      {view.view === "condensed" ? <UnfoldVertical size={16} className="stroke-white" /> : <FoldVertical size={16} className="stroke-white" />}
      </button>
    </div>
  );
}

export default SwapViewButton;
