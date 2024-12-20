import { atom } from "jotai";
import { ServiceAtom } from "./services_atom";
import { VolumesAtom } from "./volumes_atom";

export type SystemAtom = {
  name: string;
  description: string;
  version: string;
  services: ServiceAtom[];
  volumes: VolumesAtom[];
};

export const systemAtom = atom<SystemAtom>({
  name: "Untitled System",
  description: "This is a description",
  version: "0.0.0",
  services: [],
  volumes: [],
});
