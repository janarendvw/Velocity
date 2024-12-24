import { useAtom } from "jotai";
import { nodesAtom } from "../atoms/nodes_atom";
import { viewAtom } from "../atoms/view_atom";

type Props = {};

function ArrangeNodes({}: Props) {
  const padding = 50; // Padding tussen nodes
  const [nodes, setNodes] = useAtom(nodesAtom);
  const [view] = useAtom(viewAtom);

  const arrangeNodes = () => {
    console.log("arrangeNodes");
    console.log(view.gridWidth);

    // Initialize layout state
    let filledWidth = 0; // Huidige breedte van de rij
    let currentRowHeight = 0; // Hoogte van de huidige rij
    let currentRowY = padding; // Beginpositie van de eerste rij

    const arrangedNodes = nodes.map((node) => {
      const width = node.width || 300; // Fallback voor breedte
      const height = node.height || 300; // Fallback voor hoogte

      // Check of de node in de huidige rij past
      if (filledWidth + width > view.gridWidth) {
        // Nieuwe rij
        filledWidth = 0;
        currentRowY += currentRowHeight + padding; // Verplaats naar de volgende rij
        currentRowHeight = 0; // Reset de hoogte van de huidige rij
      }

      // Bereken de positie van de huidige node
      const x = padding + filledWidth;
      const y = currentRowY;

      // Update de breedte en hoogte van de huidige rij
      filledWidth += width;
      currentRowHeight = Math.max(currentRowHeight, height); // Houd de hoogste node in de rij bij

      // Return de node met bijgewerkte positie
      return { ...node, x, y };
    });

    setNodes(arrangedNodes);
  };

  return <button onClick={arrangeNodes}>Arrange Nodes</button>;
}

export default ArrangeNodes;
