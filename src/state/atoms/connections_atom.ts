import { atom } from "jotai";
import { ConnectorAtom } from "./connector_atom";
import { ServiceAtom } from "./services_atom";
import { VolumesAtom } from "./volumes_atom";

export type ConnectionSource = {
  item: ServiceAtom | VolumesAtom;
  connector: ConnectorAtom;
  port?: string;
};

type ConnectionTarget = {
  item: ServiceAtom | VolumesAtom;
  connector: ConnectorAtom;
  port?: string;
};

export type ConnectionAtom = {
  connectionID: string;
  source: ConnectionSource;
  target: ConnectionTarget;
};

export const connectionsAtom = atom<ConnectionAtom[]>([]);
