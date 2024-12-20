import { atom } from "jotai";

export type ConnectorAtom = {
  id: string;
  x: number;
  y: number;
};

export const connectorAtom = atom<ConnectorAtom[]>([]);
