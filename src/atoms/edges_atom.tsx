import { atom } from "jotai";
import { NodeType } from "./nodes_atom";

export type EdgeType = {
  id: string;
  source: NodeType["name"];
  target: NodeType["name"];
  description?: string;
  color?: string;
  type?: "edge" | "volume";
};

export const tempEdgeAtom = atom<{
  source: NodeType["name"];
  target: NodeType["name"] | null;
} | null>(null);

export const edgesAtom = atom<EdgeType[]>([
  { id: "edge-1", source: "service-1", target: "service-2" },
]);
