import { useAtom } from "jotai";
import jsyaml from "js-yaml";
import { edgesAtom, EdgeType } from "../atoms/edges_atom";
import { nodesAtom, ServiceType } from "../atoms/nodes_atom";

export const useParseYaml = () => {
  const [nodes, setNodes] = useAtom(nodesAtom);
  const [, setEdges] = useAtom(edgesAtom);

  const parseYaml = (yamlString: string) => {
    const parsedYaml = jsyaml.load(yamlString) as {
      services: {
        [key: string]: ServiceType;
      };
      volumes?: {
        [key: string]: {
          mountPath?: string;
          driver?: string;
        } | null;
      };
      networks?: {
        [key: string]: {
          driver?: string;
        } | null;
      };
    };

    const extractCommentsAsArray = (yamlString: string) => {
      const comments = yamlString.match(/^#edge:.*$/gm);
      return comments ? comments : [];
    };

    const comments = extractCommentsAsArray(yamlString);

    const convertCommentsToEdges = (comments: string[]) => {
      const edges: EdgeType[] = comments.map((comment, index) => {
        const edgeArray = comment.split(" ");
        const from = edgeArray[1];
        const to = edgeArray[3];
        return {
          id: `edge-${index}`,
          source: from,
          target: to,
        };
      });
      return edges;
    };

    // Transform services
    const parsedServices = Object.entries(parsedYaml.services).map(
      ([name, parsedService]) => {
        const node = nodes.find((node) => node.name === name);
        if (node) {
          // Update existing node
          return {
            ...node,
            ports: parsedService.ports,
            data: {
              image: parsedService.image,
              container_name: parsedService["container_name"],
              depends_on: parsedService["depends_on"],
              restart: parsedService.restart,
              expose: parsedService.expose,
              healthcheck: parsedService.healthcheck,
              deploy: parsedService.deploy,
              // environment: parsedService.environment,
              volumes: parsedService.volumes,
              networks: parsedService.networks,
            },
          };
        } else {
          // Create a new node for non-existing service
          return {
            name,
            id: name,
            type: "service" as const,
            ports: parsedService.ports,
            data: {
              image: parsedService.image,
              container_name: parsedService["container_name"],
              depends_on: parsedService["depends_on"],
              restart: parsedService.restart,
              expose: parsedService.expose,
              healthcheck: parsedService.healthcheck,
              deploy: parsedService.deploy,
              // environment: parsedService.environment,
              volumes: parsedService.volumes,
              networks: parsedService.networks,
            },
            x: 0, // Default x position
            y: 0, // Default y position
          };
        }
      }
    );

    // Transform volumes
    const bindMountedVolumes = parsedYaml.volumes
      ? Object.entries(parsedYaml.volumes).flatMap(([name, volume]) => {
          // Handle empty volume mappings
          const volumeData =
            typeof volume === "object" && volume !== null ? volume : {};

          // Skip named volumes (volumes without specific configuration)
          if (Object.keys(volumeData).length === 0) {
            return []; // Skip this volume by returning an empty array
          }

          const node = nodes.find((node) => node.name === name);

          if (node) {
            // Update existing node
            return [
              {
                ...node,
                data: {
                  mountPath: volumeData.mountPath ?? "",
                  driver: volumeData.driver ?? "",
                },
              },
            ];
          } else {
            // Create a new node for non-existing volume
            return [
              {
                name,
                id: `volume-${name}`,
                type: "volume" as const,
                data: {
                  mountPath: volumeData.mountPath ?? "",
                  driver: volumeData.driver ?? "",
                },
                x: 0, // Default x position
                y: 0, // Default y position
              },
            ];
          }
        })
      : [];

    const allEdges = [
      ...convertCommentsToEdges(comments),
    ];

    setEdges(allEdges);

    // Update the nodes atom with new nodes
    setNodes((prevNodes) => {
      const updatedNodes = [
        ...prevNodes.filter((node) =>
          [...parsedServices, ...bindMountedVolumes].some(
            (n) => n.name === node.name
          )
        ),
        ...parsedServices.filter(
          (s) => !prevNodes.some((n) => n.name === s.name)
        ),
        ...bindMountedVolumes.filter(
          (v) => !prevNodes.some((n) => n.name === v.name)
        ),
      ];
      return updatedNodes;
    });

    return { services: parsedServices, volumes: bindMountedVolumes };
  };

  return { parseYaml };
};
