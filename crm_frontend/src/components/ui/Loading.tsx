import React from "react";
import { motion } from "framer-motion";

const Loading: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center h-screen ">
            <motion.svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 100 100"
                width="80"
                height="80"
                fill="none"
                stroke="#7F56D9"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-spin"
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
            >
                <circle cx="50" cy="50" r="40" strokeOpacity="0.2" />
                <motion.circle
                    cx="50"
                    cy="50"
                    r="40"
                    strokeDasharray="80"
                    strokeDashoffset="60"
                    stroke="#7F56D9"
                    animate={{ strokeDashoffset: [60, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                />
            </motion.svg>

        </div>
    );
};

export default Loading;
