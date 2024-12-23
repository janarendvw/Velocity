import { atom } from "jotai";

type Service = {
  image?: string;
};

type Volume = {
  mountPath?: string;
  driver?: string;
};

export interface NodeType {
  id: string;
  name: string;
  x: number;
  y: number;
  ports?: string[];
  child?: Service & Volume;
  type: "service" | "volume";
}

export const nodesAtom = atom<NodeType[]>([
  {
    id: "node-1",
    name: "service-1",
    x: 50,
    y: 50,
    type: "service",
    child: { image: "nginx/nginx:latest" },
  },
  {
    id: "node-2",
    name: "service-2",
    x: 250,
    y: 150,
    type: "service",
    child: { image: "nginx/nginx:latest" },
    ports: ["80:80"],
  },
  {
    id: "volume-1",
    name: "volume-1",
    x: 650,
    y: 350,
    type: "volume",
    child: { mountPath: "/data", driver: "local" },
  },
  {
    id: "node-5",
    name: "service-5",
    x: 850,
    y: 450,
    type: "service",
    child: { image: "nginx/nginx:latest" },
  },
]);

export const selectedNodeAtom = atom<string | null>(null);

export const setSelectedNodeAtom = atom(null, (get, set, id: string) => {
  set(selectedNodeAtom, id);
});

export const updateNodePositionAtom = atom(
  null,
  (get, set, { id, x, y }: { id: string; x: number; y: number }) => {
    const currentNodes = get(nodesAtom);
    const updatedNodes = currentNodes.map((node) =>
      node.id === id ? { ...node, x, y } : node
    );
    set(nodesAtom, updatedNodes);
  }
);

export const createNodeAtom = atom(
  null,
  (
    get,
    set,
    {
      x,
      y,
      type,
      child,
    }: {
      x: number;
      y: number;
      type: "service" | "volume";
      child: Service & Volume;
    }
  ) => {
    const currentNodes = get(nodesAtom);
    const id = Date.now().toString() + Math.random().toString();
    const name = `${type}-${currentNodes.length + 1}`;
    const newNode = { id, name, x, y, type, child };
    set(nodesAtom, [...currentNodes, newNode]);
  }
);

export const deleteNodeAtom = atom(null, (get, set, id: string) => {
  const currentNodes = get(nodesAtom);
  const updatedNodes = currentNodes.filter((node) => node.id !== id);
  set(nodesAtom, updatedNodes);
});

export const updateNodePropertyAtom = atom(
  null,
  (
    get,
    set,
    {
      id,
      key,
      value,
    }: {
      id: string;
      key: "name" | "ports" | "image" | "mountPath" | "driver";
      value: string;
    }
  ) => {
    const currentNodes = get(nodesAtom);
    if (key === "image" || key === "mountPath" || key === "driver") {
      const updatedNodes = currentNodes.map((node) =>
        node.id === id
          ? { ...node, child: { ...node.child, [key]: value } }
          : node
      );
      set(nodesAtom, updatedNodes);
      return;
    }

    const updatedNodes = currentNodes.map((node) =>
      node.id === id ? { ...node, [key]: value } : node
    );
    set(nodesAtom, updatedNodes);
  }
);
