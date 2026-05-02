
interface CommonHeaderProps {
  title: string;
  desc?: string; 
}

export default function CommonHeader({ title, desc }: CommonHeaderProps) {
  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <h1
          className="
            font-semibold 
            text-[30px] 
            leading-[127%] 
            text-[var(--colors-text-text-primary-900)]
          "
        >
          {title}
        </h1>
        <div className="flex items-center gap-3"></div>
      </div>
      {desc && (
        <p
          className="
            max-w-[800px]
            font-[var(--font-family)]  
            mt-[5px]
            text-[16px] 
            leading-[150%] 
            text-[#475467] 
          "
        >
          {desc}
        </p>
      )}
    </div>
  );
}
