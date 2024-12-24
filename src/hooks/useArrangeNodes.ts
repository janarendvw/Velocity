import { useAtom } from "jotai";
import { nodesAtom } from "../atoms/nodes_atom";
import { viewAtom } from "../atoms/view_atom";

export const useArrangeNodes = () => {
  const [nodes, setNodes] = useAtom(nodesAtom);
  const [view] = useAtom(viewAtom);
  const padding = 50;
  let filledWidth = 0;
  const currentRow = 0;
  const arrangedNodes = nodes.map((node, index) => {
    console.log("node", node);
    !node.width && (node.width = 300);
    if (filledWidth < view.gridWidth) {
      filledWidth += node.width;
    }
    const x = padding + filledWidth * index;

    const y = padding + index * 100;
    return {
      ...node,
      x,
      y,
    };
  });

  return [arrangedNodes, setNodes] as const;
};
