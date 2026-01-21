"use client"

import { useState } from "react";

import { useLockedBody } from "../hooks/useBodyLock";
import { SidebarContext } from "@/src/app/admin/layout-context";

interface SidebarProps {
    children: React.ReactNode;
}



export default function NavSidebar({ children }: SidebarProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [_, setLocked] = useLockedBody(false);
    const handleToggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
        setLocked(!sidebarOpen);
    };
    return (

        <SidebarContext.Provider
            value={{
                collapsed: sidebarOpen,
                setCollapsed: handleToggleSidebar,
            }}
        >


            {children}

        </SidebarContext.Provider>
    )
}
