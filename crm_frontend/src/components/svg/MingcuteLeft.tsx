interface MingcuteLeftProps {
    isActive: boolean;
}

export default function MingcuteLeft({ isActive }: MingcuteLeftProps) {
    return (
        <>
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="8"
                height="12"
                viewBox="0 0 8 12"
                fill="none"
                className={`transition-transform duration-300 ${isActive ? "rotate-180" : ""
                    }`}
            >
                <path
                    d="M6.5 11L1.5 6L6.5 1"
                    stroke="white"
                    strokeWidth="1.66667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </>
    )
}