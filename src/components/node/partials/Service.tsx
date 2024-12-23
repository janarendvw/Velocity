import { useAtom } from "jotai";
import { Blocks, TableProperties } from "lucide-react";
import { NodeType, updateNodePropertyAtom } from "../../../atoms/nodes_atom";

type ServiceProps = {
  node: NodeType;
};

function Service({ node }: ServiceProps) {
  const [, updateNodeProperty] = useAtom(updateNodePropertyAtom);
  return (
    <div className="flex flex-col rounded-xl overflow-hidden h-full w-full">
      <div className="flex-1 bg-blue-500 p-2 grid grid-cols-7 gap-1 min-h-16">
        <div className="h-full w-full bg-blue-600 border-2 border-blue-400 rounded"></div>
        <div className="h-full w-full bg-blue-600 border-2 border-blue-400 rounded"></div>
        <div className="h-full w-full bg-blue-600 border-2 border-blue-400 rounded"></div>
        <div className="h-full w-full bg-blue-600 border-2 border-blue-400 rounded"></div>
        <div className="h-full w-full bg-blue-600 border-2 border-blue-400 rounded"></div>
        <div className="h-full w-full bg-blue-600 border-2 border-blue-400 rounded"></div>
        <div className="h-full w-full bg-blue-600 border-2 border-blue-400 rounded"></div>
      </div>
      <div className="flex-1 p-3 grid grid-cols-[min-content_1fr] items-center gap-2">
        <Blocks size={16} />
        <input
          type="text"
          onMouseDown={(e) => e.stopPropagation()}
          className="capitalize text-sm font-mono font-semibold w-full bg-transparent rounded px-1 rounded-r"
          value={node.name}
          onChange={(e) =>
            updateNodeProperty({
              id: node.id,
              key: "name",
              value: e.target.value,
            })
          }
        />
        <TableProperties size={16} className="stroke-emerald-300" />
        <input
          type="text"
          onMouseDown={(e) => e.stopPropagation()}
          className="text-sm text-emerald-300 font-mono flex items-center bg-transparent rounded px-1 w-full"
          value={node.child?.image}
          onChange={(e) =>
            updateNodeProperty({
              id: node.id,
              key: "image",
              value: e.target.value,
            })
          }
        />
      </div>
    </div>
  );
}

export default Service;
