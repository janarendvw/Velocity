import { useAtomValue } from "jotai";
import yaml from "js-yaml";
import { nodesAtom, NodeType } from "../atoms/nodes_atom";

export const useGenerateYaml = () => {
  const nodes = useAtomValue(nodesAtom); // Alleen lezen, geen setter nodig
  const services = nodes.filter(
    (node) => node.type === "service"
  ) as NodeType[];
  const volumes = nodes.filter((node) => node.type === "volume") as NodeType[];

  // Maak een object met servicenaam als sleutel
  const servicesObject = services.reduce(
    (acc: { [key: string]: any }, service) => {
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

  // Genereer YAML
  let yamlString = yaml.dump(
    {
      services: servicesObject,
      volumes: volumesObject,
    },
    { indent: 2 }
  );

  return yamlString;
};
