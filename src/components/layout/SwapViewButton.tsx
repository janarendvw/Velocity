import { useAtom } from "jotai";
import { viewAtom } from "../../atoms/view_atom";
import { Expand, Maximize, Minimize } from "lucide-react";

type Props = {};

function SwapViewButton({}: Props) {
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
        {view.view === "condensed" ? <Maximize className="stroke-white" /> : <Minimize className="stroke-white" />}
      </button>
    </div>
  );
}

export default SwapViewButton;
