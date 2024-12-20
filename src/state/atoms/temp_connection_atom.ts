import { atom } from "jotai";
import { ConnectionSource } from "./connections_atom";

export const tempConnectionAtom = atom<ConnectionSource | null>(null);
