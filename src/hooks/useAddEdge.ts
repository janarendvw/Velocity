import { useAtom } from "jotai";
import { edgesAtom, EdgeType, tempEdgeAtom } from "../atoms/edges_atom";

export const useAddEdge = () => {
  const [edges, setEdges] = useAtom(edgesAtom);
  const [, setTempEdge] = useAtom(tempEdgeAtom);

  const handleNodeClick = (nodeName: string) => {
    setTempEdge((prev) => {
      if (!prev) {
        // Eerste node wordt geselecteerd
        return { source: nodeName, target: null };
      }

      if (prev.target === null) {
        if (prev.source === nodeName) {
          return null;
        }
        // Tweede node wordt geselecteerd, edge wordt toegevoegd
        const newEdge: EdgeType = {
          id: `edge-${edges.length + 1}`,
          source: prev.source,
          target: nodeName,
        };
        setEdges((prevEdges) => [...prevEdges, newEdge]);
        return null; // Reset tempEdge
      }

      return prev; // Blijft hetzelfde als er al een edge wordt aangemaakt
    });
  };

  return handleNodeClick;
};
