import { motion } from "framer-motion";

const MotionDiv = motion.div;

const PageTransition = ({ children }) => {
    return (
        <MotionDiv
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
        >
            {children}
        </MotionDiv>
    );
};

export default PageTransition;