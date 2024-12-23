import { useAtom } from "jotai";
import { nodesAtom, selectedNodeAtom } from "../../atoms/nodes_atom";

type SelectionBarProps = {};

function SelectionBar({}: SelectionBarProps) {
  const [selectedNode] = useAtom(selectedNodeAtom);
  const [nodes] = useAtom(nodesAtom);
  const node = nodes.find((n) => n.id === selectedNode);
  return (
    <div className="p-4">
      <div className="bg-zinc-800 w-full rounded p-4">
        <h1 className="text-white font-semibold">Selected node</h1>
      </div>
    </div>
  );
}

export default SelectionBar;
