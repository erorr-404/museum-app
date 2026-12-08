import type { ReactNode } from "react";
import { Link } from "react-router";

type HeaderProps = {
  url: string;
  children?: ReactNode;
};

function HeaderLink({ url, children }: HeaderProps) {
  return (
    <Link
      to={url}
      className="my-auto font-medium text-sky-50 hover:text-sky-700 duration-150 text-lg "
    >
      {children}
    </Link>
  );
}

export default HeaderLink;
