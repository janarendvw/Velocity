import { useAtom } from "jotai";
import { viewAtom } from "../../atoms/view_atom";
import {  Maximize, Minimize } from "lucide-react";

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
      {view.view === "condensed" ? <Maximize size={16} className="stroke-white" /> : <Minimize size={16} className="stroke-white" />}
      </button>
    </div>
  );
}

export default SwapViewButton;
