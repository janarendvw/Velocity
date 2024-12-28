import { atom } from "jotai";

type healthcheck = {
  test: string;
  interval: string;
  timeout: string;
  retries: string;
  startPeriod: string;
};

export type ServiceType = {
  image?: string;
  container_name?: string;
  restart?: string;
  depends_on?: string[];
  expose?: string[];
  networks?: string;
  volumes?: string[];
  environment?: [object];
  command?: string[];
  ports?: string[];
  healthcheck?: healthcheck;
  deploy?: string;
};

export type VolumeType = {
  mountPath?: string;
  driver?: string;
};

export type NodeType = {
  id: string;
  name: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  ports?: string[];
  data?: ServiceType & VolumeType;
  type: "service" | "volume";
};

export const nodesAtom = atom<NodeType[]>([
  {
    id: "node-1",
    name: "service-1",
    x: 50,
    y: 50,
    type: "service",
    data: {
      image: "nginx/nginx:latest",
      container_name: "nginx",
      restart: "always",
      ports: ["80:80"],
      expose: ["3000"],
      depends_on: ["service-2"],
      healthcheck: {
        test: "CMD-SHELL curl -f http://localhost || exit 1",
        interval: "30s",
        timeout: "30s",
        retries: "3",
        startPeriod: "40s",
      },
      deploy: "replicas=5",
      environment: [
        {
          DATABASE_URL: "postgres://postgres:postgres@db:5432/postgres",
        },
      ],
      volumes: ["/data"],
      networks: "network-1",
    },
  },
  {
    id: "node-2",
    name: "service-2",
    x: 250,
    y: 150,
    type: "service",
    data: { image: "nginx/nginx:latest" },
    ports: ["80:80"],
  },
  {
    id: "volume-1",
    name: "volume-1",
    x: 650,
    y: 350,
    type: "volume",
    data: { mountPath: "/data", driver: "local" },
  },
  {
    id: "node-5",
    name: "service-5",
    x: 850,
    y: 450,
    type: "service",
    data: {
      image: "nginx/nginx:latest",
      container_name: "reee",
      restart: "always",
    },
  },
]);

export const selectedNodeAtom = atom<string | null>(null);

export const setSelectedNodeAtom = atom(null, (_, set, id: string) => {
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

export const updateNodeSizeAtom = atom(
  null,
  (get, set, { id, width, height }: { id: string; width: number; height: number }) => {
    const currentNodes = get(nodesAtom);
    const updatedNodes = currentNodes.map((node) =>
      node.id === id ? { ...node, width, height } : node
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
      data,
    }: {
      x: number;
      y: number;
      type: "service" | "volume";
      data: ServiceType & VolumeType;
    }
  ) => {
    const currentNodes = get(nodesAtom);
    const id = Date.now().toString() + Math.random().toString();
    const name = `${type}-${currentNodes.length + 1}`;
    const newNode = { id, name, x, y, type, data };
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
          ? { ...node, data: { ...node.data, [key]: value } }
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
