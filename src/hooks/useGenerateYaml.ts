import { useAtomValue } from "jotai";
import yaml from "js-yaml";
import { edgesAtom } from "../atoms/edges_atom";
import { nodesAtom, NodeType, ServiceType } from "../atoms/nodes_atom";

export const useGenerateYaml = () => {
  const nodes = useAtomValue(nodesAtom); // Alleen lezen, geen setter nodig
  const edges = useAtomValue(edgesAtom);

  // Check of een edge een volume betreft
  const isVolumeEdge = (edge: { source: string; target: string }) => {
    const sourceNode = nodes.find((node) => node.name === edge.source);
    const targetNode = nodes.find((node) => node.name === edge.target);
    return sourceNode?.type === "volume" || targetNode?.type === "volume";
  };

  const services = nodes.filter(
    (node) => node.type === "service"
  ) as NodeType[];
  const volumes = nodes.filter((node) => node.type === "volume") as NodeType[];

  // Maak een object met servicenaam als sleutel
  const servicesObject = services.reduce(
    (acc: { [key: string]: ServiceType }, service) => {
      acc[service.name] = {
        image: service.data?.image,
        ports: service.ports,
        container_name: service.data?.["container_name"],
        depends_on: service.data?.["depends_on"],
        restart: service.data?.restart,
        expose: service.data?.expose,
        healthcheck: service.data?.healthcheck,
        deploy: service.data?.deploy,
        environment: service.data?.environment,
        volumes: service.data?.volumes,
        networks: service.data?.networks,
      };
      return acc;
    },
    {}
  );

  // Verdeel volumes in bind mounts en named volumes
  const { bindVolumes, namedVolumes } = volumes.reduce(
    (
      acc: {
        bindVolumes: {
          [key: string]: {
            mountPath: string | undefined;
            driver: string | undefined;
          };
        };
        namedVolumes: string[];
      },
      volume
    ) => {
      const mountPath = volume.data?.mountPath;
      const driver = volume.data?.driver;

      if (mountPath || driver) {
        // Bind-mounted volume (heeft configuratie)
        acc.bindVolumes[volume.name] = {
          mountPath,
          driver,
        };
      } else {
        // Named volume (geen configuratie)
        acc.namedVolumes.push(volume.name);
      }

      return acc;
    },
    { bindVolumes: {}, namedVolumes: [] }
  );

  // Voeg named volumes toe aan de volumes-sectie
  const volumesObject = {
    ...bindVolumes,
    ...namedVolumes.reduce((acc, volumeName) => {
      acc[volumeName] = null; // Named volumes worden zonder configuratie gedefinieerd
      return acc;
    }, {} as { [key: string]: null }),
  };

  // Genereer YAML zonder comments
  const yamlBody = yaml.dump(
    {
      services: servicesObject,
      volumes: volumesObject,
    },
    { indent: 2 }
  );

  // Genereer comments als een aparte string
  const edgeComments = edges
    .map((edge) => {
      // Use stored edge type if available, otherwise fall back to detection
      const isVolume = edge.type === "volume" || isVolumeEdge(edge);
      const prefix = isVolume ? "#volume:" : "#edge:";
      let result = `${prefix} ${edge.source} -> ${edge.target}`;
      if (edge.description || edge.color) {
        result += ` | ${edge.description || ""}`;
      }
      if (edge.color) {
        result += ` | ${edge.color}`;
      }
      return result;
    })
    .join("\n");

  // Combineer comments en YAML-body
  const yamlString = `${yamlBody}\n${edgeComments}`;

  return yamlString;
};
