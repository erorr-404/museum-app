import type { ReactNode } from "react";

type HeadingProps = {
  children: ReactNode;
  className?: string;
};

const headingClasses = {
  h1: "text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl",
  h2: "text-3xl font-bold tracking-tight text-slate-900",
  h3: "text-2xl font-semibold tracking-tight text-slate-900",
  h4: "text-xl font-semibold text-slate-900",
  h5: "text-lg font-semibold text-slate-900",
  h6: "text-base font-semibold text-slate-900",
};

function createHeading(
  Tag: "h1" | "h2" | "h3" | "h4" | "h5" | "h6",
  classes: string,
) {
  return function Heading({
    children,
    className = "",
    ...props
  }: HeadingProps) {
    return (
      <Tag className={`${classes} text-center ${className}`.trim()} {...props}>
        {children}
      </Tag>
    );
  };
}

export const H1 = createHeading("h1", headingClasses.h1);
export const H2 = createHeading("h2", headingClasses.h2);
export const H3 = createHeading("h3", headingClasses.h3);
export const H4 = createHeading("h4", headingClasses.h4);
export const H5 = createHeading("h5", headingClasses.h5);
export const H6 = createHeading("h6", headingClasses.h6);
