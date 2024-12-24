import { useAtom } from "jotai";
import { viewAtom } from "../../atoms/view_atom";

type Props = {};

function SwapViewButton({}: Props) {
  const [view, setView] = useAtom(viewAtom);
  return (
    <div>
      <button
        onClick={() =>
          setView({
            ...view,
            view: view.view === "condensed" ? "expanded" : "condensed",
          })
        }
      >
        {view.view === "condensed" ? "Expand" : "Condense"}
      </button>
    </div>
  );
}

export default SwapViewButton;
