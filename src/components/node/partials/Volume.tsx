import { Container, GripHorizontal, Server } from "lucide-react";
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
      <div className="flex-1 px-6 py-4 grid grid-cols-[min-content_1fr] items-center gap-y-3 gap-x-2">
        <Server size={16} />
        <input
          type="text"
          onMouseDown={(e) => e.stopPropagation()}
          className="capitalize text-sm font-mono font-semibold w-full bg-transparent rounded rounded-r"
          value={node.name}
        />
      </div>
    </div>
  );
}

export default Volume;
