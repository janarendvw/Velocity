import { atom } from "jotai";

export type ViewAtomType = {
  view: "condensed" | "expanded";
  gridWidth: number;
  gridHeight: number;
  scale: number;
  panX: number;
  panY: number;
};

export const viewAtom = atom<ViewAtomType>({
  view: "condensed",
  gridWidth: 0,
  gridHeight: 0,
  scale: 1,
  panX: 0,
  panY: 0,
});
