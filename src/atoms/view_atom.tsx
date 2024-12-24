import { atom } from "jotai";

export type ViewAtomType = {
  view: "condensed" | "expanded";
  gridWidth: number;
  gridHeight: number;
};

export const viewAtom = atom<ViewAtomType>({
  view: "condensed",
  gridWidth: 0,
  gridHeight: 0,
});
