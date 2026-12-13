import type { HTMLAttributes } from "react";
import { H4 } from "../Layout/Headers";
import Card from "../Card";

type StatisticsCardProps = HTMLAttributes<HTMLDivElement> & {
  title?: string;
};

function StatisticsCard({ className, title, children, ...props }: StatisticsCardProps) {
  return (
    <Card className={`flex h-full flex-col gap-4 ${className ?? ""}`} {...props}>
      {title && <H4 className="text-left">{title}</H4>}
      {children}
    </Card>
  );
}

export default StatisticsCard;
