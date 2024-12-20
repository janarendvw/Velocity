import { atom } from "jotai";
import { ServiceAtom } from "./services_atom";
import { VolumesAtom } from "./volumes_atom";

export type SelectedItemAtom = {
  item: ServiceAtom | VolumesAtom;
  type: "service" | "volume";
};

export const selectedItemAtom = atom<SelectedItemAtom | null>(null);