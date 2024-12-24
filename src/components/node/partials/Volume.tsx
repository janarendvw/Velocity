import { GripHorizontal } from "lucide-react";
import { NodeType } from "../../../atoms/nodes_atom";

type VolumeProps = {
  node: NodeType;
};

function Volume({ node }: VolumeProps) {
  return (
    <div className="flex flex-col rounded-xl overflow-hidden h-full w-full">
      <div className="flex-1 bg-amber-500 p-1 flex items-center justify-center">
      <GripHorizontal size={16} />
      </div>
      <div className="flex-1">
        <div className="p-3 text-white">
          <h1 className="font-semibold">{node.name}</h1>
          <div className="grid grid-cols-2 gap-2">
            <span className="text-xs text-amber-400">Mount Path:</span>
            <code className="text-xs bg-amber-400/10 p-1 rounded text-amber-400">
              /data
            </code>
            <span className="text-xs text-amber-400">Driver:</span>
            <code className="text-xs bg-amber-400/10 p-1 rounded text-amber-400">
              local
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Volume;
