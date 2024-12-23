import { atom, useAtom } from "jotai";

export interface EdgeType {
  id: string;
  from: string;
  to: string;
}

export const tempEdgeAtom = atom<{ from: string; to: string | null } | null>(null);

export const edgesAtom = atom<EdgeType[]>([
  { id: "edge-1", from: "node-1", to: "node-2" },
  { id: "edge-2", from: "node-1", to: "volume-2" },
  { id: "edge-3", from: "node-2", to: "volume-1" },
  { id: "edge-4", from: "volume-1", to: "node-5" },
  { id: "edge-5", from: "volume-2", to: "node-5" },
  { id: "edge-6", from: "node-5", to: "node-1" },
]);


