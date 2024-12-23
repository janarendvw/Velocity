import { useAtom } from "jotai";
import { edgesAtom, EdgeType, tempEdgeAtom } from "../atoms/edges_atom";

export const useAddEdge = () => {
  const [edges, setEdges] = useAtom(edgesAtom);
  const [tempEdge, setTempEdge] = useAtom(tempEdgeAtom);

  const handleNodeClick = (nodeId: string) => {
    setTempEdge((prev) => {
      if (!prev) {
        // Eerste node wordt geselecteerd
        return { from: nodeId, to: null };
      }

      if (prev.to === null) {
        if (prev.from === nodeId) {
          return null;
        }
        // Tweede node wordt geselecteerd, edge wordt toegevoegd
        const newEdge: EdgeType = {
          id: `edge-${edges.length + 1}`,
          from: prev.from,
          to: nodeId,
        };
        setEdges((prevEdges) => [...prevEdges, newEdge]);
        return null; // Reset tempEdge
      }

      return prev; // Blijft hetzelfde als er al een edge wordt aangemaakt
    });
  };

  return handleNodeClick;
};
