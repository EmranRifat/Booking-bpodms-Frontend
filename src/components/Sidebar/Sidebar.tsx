"use client"

import { useState } from "react";
import { useLockedBody } from "../Admin/hooks/useBodyLock";
import { SidebarWrapper } from "../Admin/sidebar/sidebar";
import { Locale } from "@/dictionaries/dictionaty";
import { SidebarContext } from "@/src/app/admin/layout-context";

interface SidebarProps {
    children: React.ReactNode;
    lang: Locale
}



export default function Sidebar({ children }: SidebarProps) {
   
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

            <section className="flex w-full">
                <SidebarWrapper />
                {children}
            </section>
        </SidebarContext.Provider>
    )
}
