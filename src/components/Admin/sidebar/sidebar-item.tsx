import NextLink from "next/link";
import React from "react";
import clsx from "clsx";
import { useSidebarContext } from "@/src/app/admin/layout-context";

interface Props {
  title: string;
  icon: React.ReactNode;
  isActive?: boolean;
  href?: string;
}


export const SidebarItem = ({ icon, title, isActive, href = "" }: Props) => {
  const { collapsed, setCollapsed } = useSidebarContext();

  const handleClick = () => {
    if (window.innerWidth < 768) {
      setCollapsed();
    }
  };



  return (
    <NextLink
      href={href}
      className="text-white active:bg-none max-w-full "
    >
      <div
        className={clsx(
          isActive
            ? "bg-primary "
            : "hover:bg-postDark",
            "flex gap-2 w-full min-h-[44px] h-full items-center px-3.5 rounded-xl cursor-pointer transition-all duration-150 active:scale-[0.98]"
        )}
        onClick={handleClick}
      >
        {icon}
        <span className="te text-white">{title}</span>
      </div>
    </NextLink>

  );
};
