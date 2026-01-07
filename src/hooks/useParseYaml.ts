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
      const comments = yamlString.match(/^#(edge|volume):.*$/gm);
      return comments ? comments : [];
    };

    const comments = extractCommentsAsArray(yamlString);

    const convertCommentsToEdges = (comments: string[]) => {
      const edges: EdgeType[] = comments.map((comment, index) => {
        // Check if there's a description and/or color after pipe characters
        const parts = comment.split("|").map((s) => s.trim());
        const edgePart = parts[0];
        const description = parts[1] || undefined;
        const color = parts[2] || undefined;
        const edgeArray = edgePart.split(" ");
        const edgeType = edgeArray[0] === "#volume:" ? "volume" : "edge";
        const from = edgeArray[1];
        const to = edgeArray[3];
        return {
          id: `edge-${index}`,
          source: from,
          target: to,
          description,
          color,
          type: edgeType as "edge" | "volume",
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

    // Transform volumes - include ALL volumes (both named and configured)
    const allVolumes = parsedYaml.volumes
      ? Object.entries(parsedYaml.volumes).flatMap(([name, volume]) => {
          // Handle empty volume mappings
          const volumeData =
            typeof volume === "object" && volume !== null ? volume : {};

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
            // Create a new node for non-existing volume (including named volumes)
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

    // Extract volume names from #volume: comments and create nodes for them (fallback)
    const volumeComments = comments.filter((c) => c.startsWith("#volume:"));
    const volumeNodesFromEdges = volumeComments.flatMap((comment) => {
      const parts = comment.split("|").map((s) => s.trim());
      const edgePart = parts[0];
      const edgeArray = edgePart.split(" ");
      const volumeName = edgeArray[1]; // source is the volume name

      // Check if this volume already exists in allVolumes or nodes
      const existsInAllVolumes = allVolumes.some((v) => v.name === volumeName);
      const existingNode = nodes.find((node) => node.name === volumeName);
      if (existsInAllVolumes || existingNode) {
        return [];
      }

      // Create a new volume node
      return [
        {
          name: volumeName,
          id: `volume-${volumeName}`,
          type: "volume" as const,
          data: {
            mountPath: "",
            driver: "",
          },
          x: 0,
          y: 0,
        },
      ];
    });

    setEdges(allEdges);

    // Update the nodes atom with new nodes
    setNodes((prevNodes) => {
      const allNewNodes = [...parsedServices, ...allVolumes, ...volumeNodesFromEdges];
      const updatedNodes = [
        ...prevNodes.filter((node) =>
          allNewNodes.some((n) => n.name === node.name)
        ),
        ...parsedServices.filter(
          (s) => !prevNodes.some((n) => n.name === s.name)
        ),
        ...allVolumes.filter(
          (v) => !prevNodes.some((n) => n.name === v.name)
        ),
        ...volumeNodesFromEdges.filter(
          (v) => !prevNodes.some((n) => n.name === v.name)
        ),
      ];
      return updatedNodes;
    });

    return { services: parsedServices, volumes: allVolumes };
  };

  return { parseYaml };
};
