import { useAtom } from "jotai";
import jsyaml from "js-yaml";
import { edgesAtom, EdgeType } from "../atoms/edges_atom";
import { nodesAtom, ServiceType } from "../atoms/nodes_atom";

export const useParseYaml = () => {
  const [nodes, setNodes] = useAtom(nodesAtom);
  const [edges, setEdges] = useAtom(edgesAtom);

  const parseYaml = (yamlString: string) => {
    const parsedYaml = jsyaml.load(yamlString) as {
      services: {
        [key: string]: ServiceType;
      };
      volumes: {
        [key: string]: {
          mountPath: string | undefined;
          driver: string | undefined;
        };
      };
    };

    const extractCommentsAsArray = (yamlString: string) => {
      const comments = yamlString.match(/^#edge:.*$/gm);
      console.log(comments);
      return comments ? comments : [];
    };

    const comments = extractCommentsAsArray(yamlString);

    const convertCommentsToEdges = (comments: string[]) => {
      const edges: EdgeType[] = comments.map((comment, index) => {
        const edgeArray = comment.split(" ");
        const from = edgeArray[1];
        const to = edgeArray[3];
        console.log(comment);
        console.log(from, to);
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
    const volumes = Object.entries(parsedYaml.volumes).map(([name, volume]) => {
      const node = nodes.find((node) => node.name === name);
      if (node) {
        // Update existing node
        return {
          ...node,
          data: {
            mountPath: volume.mountPath ?? "",
            driver: volume.driver ?? "",
          },
        };
      } else {
        // Create a new node for non-existing volume
        return {
          name,
          id: `volume-${nodes.length}`,
          type: "volume" as const,
          data: {
            mountPath: volume.mountPath ?? "",
            driver: volume.driver ?? "",
          },
          x: 0, // Default x position
          y: 0, // Default y position
        };
      }
    });

    setEdges(convertCommentsToEdges(comments));

    // Update the nodes atom with new nodes
    setNodes((prevNodes) => {
      const updatedNodes = [
        ...prevNodes.filter((node) =>
          [...parsedServices, ...volumes].some((n) => n.name === node.name)
        ),
        ...parsedServices.filter(
          (s) => !prevNodes.some((n) => n.name === s.name)
        ),
        ...volumes.filter((v) => !prevNodes.some((n) => n.name === v.name)),
      ];
      return updatedNodes;
    });

    return { services: parsedServices, volumes };
  };

  return { parseYaml };
};
