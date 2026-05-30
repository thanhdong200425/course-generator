import { AnimatePresence, motion } from "framer-motion";

interface Props {
  message: string | null;
}

export default function AuthFormError({ message }: Props) {
  return (
    <AnimatePresence mode="popLayout">
      {message && (
        <motion.p
          key="form-error"
          className="text-center text-[13px] text-[#EF4444]"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
