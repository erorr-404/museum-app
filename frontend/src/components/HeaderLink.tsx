import type { ReactNode } from "react";

type HeaderProps = {
  url: string;
  children?: ReactNode;
};

function HeaderLink({ url, children }: HeaderProps) {
  return (
    <a
      href={url}
      className="my-auto font-medium text-sky-50 hover:text-sky-500 text-lg "
    >
      {children}
    </a>
  );
}

export default HeaderLink;
