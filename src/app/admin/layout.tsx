import React from "react";
import Sidebar from "@/src/components/Sidebar/Sidebar";
import { BurguerButton } from "@/src/components/Admin/navbar/burguer-button";
import AdminNav from "@/src/components/Admin/navbar/adminNav";
import { get_lang_cookie } from "@/lib/store/user/actions";

interface Props {
  children: React.ReactNode;
}

export default async function DashboardLayout({ children }: Props) {
  let lang = await get_lang_cookie();
  return (

    <div className=" bg-[#f0f0f3] dark:bg-postDarkest overflow-hidden">
      <AdminNav />
      <Sidebar lang={lang}>
        <BurguerButton />
        {children}
      </Sidebar>
    </div>
  );
}
