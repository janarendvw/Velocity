import { atom } from "jotai";
import { ConnectorAtom } from "./connector_atom";

export type VolumesAtom = {
  id: string;
  name: string; // Naam van het volume
  x: number; // X-coördinaat
  y: number; // Y-coördinaat
  connectors?: ConnectorAtom[]; // Connectors (optioneel, voor connecties)
};

export const volumesAtom = atom<VolumesAtom[]>([]);
