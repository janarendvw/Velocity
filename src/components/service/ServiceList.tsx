import { useAtom } from "jotai";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { servicesAtom } from "../../state/atoms/services_atom";

type Props = {};

function ServiceList({}: Props) {
  const [services] = useAtom(servicesAtom);

  return (
    <div className="flex flex-col gap-0.5 p-3">
      <LayoutGroup id="service">
        <AnimatePresence mode="popLayout">
          {services
            .slice()
            .reverse()
            .map((service) => {
              return (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  layout
                  className="w-full px-2 py-0.5 bg-zinc-700 text-white rounded-t"
                  key={service.id}
                >
                  <h4 className="font-bold text-sm">{service.name}</h4>
                </motion.div>
              );
            })}
        </AnimatePresence>
      </LayoutGroup>
    </div>
  );
}

export default ServiceList;
