import { useAtomValue } from "jotai";
import yaml from "js-yaml";
import { edgesAtom } from "../atoms/edges_atom";
import { nodesAtom, NodeType, ServiceType } from "../atoms/nodes_atom";

export const useGenerateYaml = () => {
  const nodes = useAtomValue(nodesAtom); // Alleen lezen, geen setter nodig
  const services = nodes.filter(
    (node) => node.type === "service"
  ) as NodeType[];
  const volumes = nodes.filter((node) => node.type === "volume") as NodeType[];

  const edges = useAtomValue(edgesAtom);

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

  const volumesObject = volumes.reduce(
    (
      acc: {
        [key: string]: {
          mountPath: string | undefined;
          driver: string | undefined;
        };
      },
      volume
    ) => {
      acc[volume.name] = {
        mountPath: volume.data?.mountPath,
        driver: volume.data?.driver,
      };
      return acc;
    },
    {}
  );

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
    .map((edge) => `#edge: ${edge.source} -> ${edge.target}`) // Maak een commentaarregel
    .join("\n");

  // Combineer comments en YAML-body
  const yamlString = `${yamlBody}\n${edgeComments}`;

  return yamlString;
};
