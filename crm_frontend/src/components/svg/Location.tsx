
interface LocationProps {
    color?: string;
}


export default function Location({ color }: LocationProps) {
    return (
        <svg className={`text-[${color}] text-[20px]`} xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M6.99998 7.58464C7.96648 7.58464 8.74998 6.80113 8.74998 5.83464C8.74998 4.86814 7.96648 4.08464 6.99998 4.08464C6.03348 4.08464 5.24998 4.86814 5.24998 5.83464C5.24998 6.80113 6.03348 7.58464 6.99998 7.58464Z" stroke="#98A2B3" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M6.99998 12.8346C9.33331 10.5013 11.6666 8.41196 11.6666 5.83464C11.6666 3.25731 9.57731 1.16797 6.99998 1.16797C4.42265 1.16797 2.33331 3.25731 2.33331 5.83464C2.33331 8.41196 4.66665 10.5013 6.99998 12.8346Z" stroke="#98A2B3" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
    )
}