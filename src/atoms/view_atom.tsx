import { atom } from "jotai";

export type ViewAtomType = {
  view: "condensed" | "expanded";
};

export const viewAtom = atom<ViewAtomType>({
  view: "condensed",
});
