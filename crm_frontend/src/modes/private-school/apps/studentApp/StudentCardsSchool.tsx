import { Card, CardContent } from "@/components/ui/card";
import { GroupsStiker, outStiker, StudentStiker, TimeStiker } from "@/assets";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function StudentCardsSchool() {
    const { t } = useTranslation();
    const cards = [
        {
            icon: GroupsStiker,
            title: t("Asosiy ma'lumotlar"),
            link: "/about-student",
        },
        {
            icon: TimeStiker,
            title: t("Sovg'alar"),
            number: 0,
            link: "/gifts",
        },
        {
            icon: StudentStiker,
            title: t("Rating"),
            number: 0,
            link: "/rating",
        },
        {
            icon: outStiker,
            title: t("Coinlar"),
            number: 0,
            link: "/my-coin",
        },
    ];

    return (
        <div className="grid grid-cols-4 gap-2 max-[1086px]:grid-cols-4 max-[840px]:grid-cols-1">
            {cards.map((item, index) => {
                const Wrapper = item.link ? Link : "div";

                return (
                    <Wrapper to={item.link as any} key={index}>
                        <Card className="px-0 rounded-lg hover:shadow-md transition w-full">
                            <CardContent className="flex md:px-1 flex-row md:flex-col gap-4 items-center justify-center md:h-[86px]">
                                <div className="flex items-center flex-row md:flex-col md:justify-center w-full gap-[6px]">
                                    <img src={item.icon} alt={item.title} />
                                    <h2 className="md:text-[20px] text-[14px] text-center font-semibold text-[#181D27]">
                                        {item.title}
                                    </h2>
                                </div>
                            </CardContent>
                        </Card>
                    </Wrapper>
                );
            })}
        </div>
    );
}
