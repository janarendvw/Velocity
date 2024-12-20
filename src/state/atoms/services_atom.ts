import { atom } from "jotai";
import { ConnectorAtom } from "./connector_atom";

// Type voor Item eigenschappen
export type ServiceAtom = {
  id: string;
  name: string; // Naam van het item
  image?: string; // Docker image naam (optioneel, voor containers)
  x: number; // X-coördinaat
  y: number; // Y-coördinaat
  volume?: string; // Volume path (optioneel, voor volumes)
  ports?: string[]; // Poorten (optioneel, voor containers)
  connectors?: ConnectorAtom[]; // Connectors (optioneel, voor connecties)
};

// Atom om items bij te houden in het grid
export const servicesAtom = atom<ServiceAtom[]>([]);
