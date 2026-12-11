import { motion, AnimatePresence } from "framer-motion";

interface ImageZoomModalProps {
  image: string | null;
  onClose: () => void;
}

/** Full-screen preview of a single page thumbnail. */
export default function ImageZoomModal({ image, onClose }: ImageZoomModalProps) {
  return (
    <AnimatePresence>
      {image && (
        <motion.div
          className="fixed inset-0 z-999999 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="relative max-w-5xl max-h-[90vh] bg-white rounded-2xl overflow-hidden shadow-2xl p-2 flex flex-col items-center"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.9 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-4 right-4 bg-slate-900 text-white w-9 h-9 rounded-full flex items-center justify-center shadow-lg hover:bg-slate-700 transition-all z-10 cursor-pointer text-lg font-bold"
              onClick={onClose}
              title="Close"
            >
              ✕
            </button>
            <img
              src={image}
              alt="Zoomed page"
              className="w-auto max-h-[85vh] object-contain rounded-xl"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
