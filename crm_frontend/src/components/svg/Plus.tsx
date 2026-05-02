
interface PlusProps {
    color?: string; // необязательно, можно передавать цвет
}

export default function Plus({ color }: PlusProps) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
        >
            <path
                d="M6.99996 1.16699V12.8337M1.16663 7.00033H12.8333"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
