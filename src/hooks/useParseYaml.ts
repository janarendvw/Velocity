import { useAtom } from "jotai";
import jsyaml from "js-yaml";
import { nodesAtom, ServiceType } from "../atoms/nodes_atom";

export const useParseYaml = () => {
  const [nodes, setNodes] = useAtom(nodesAtom);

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
    // Transform volumes
    const volumes = Object.entries(parsedYaml.volumes).map(([name, volume]) => {
      // Controleer of volume niet null is
      const volumeData = volume || {}; // Gebruik een lege fallback

      const node = nodes.find((node) => node.name === name);
      if (node) {
        // Update existing node
        return {
          ...node,
          data: {
            mountPath: volumeData.mountPath ?? "",
            driver: volumeData.driver ?? "",
          },
        };
      } else {
        // Create a new node for non-existing volume
        return {
          name,
          id: `volume-${name}`,
          type: "volume" as const,
          data: {
            mountPath: volumeData.mountPath ?? "",
            driver: volumeData.driver ?? "",
          },
          x: 0, // Default x position
          y: 0, // Default y position
        };
      }
    });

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
