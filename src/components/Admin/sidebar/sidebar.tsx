import React from "react";
import { Sidebar } from "./sidebar.styles";
import { HomeIcon } from "../icons/sidebar/home-icon";
import { PaymentsIcon } from "../icons/sidebar/payments-icon";
import { AccountsIcon } from "../icons/sidebar/accounts-icon";
import { CustomersIcon } from "../icons/sidebar/customers-icon";
import { ProductsIcon } from "../icons/sidebar/products-icon";
import { ReportsIcon } from "../icons/sidebar/reports-icon";
import { SidebarItem } from "./sidebar-item";
import { SidebarMenu } from "./sidebar-menu";
import { usePathname } from "next/navigation";
import { useSidebarContext } from "@/src/app/admin/layout-context";
import { FaList } from "react-icons/fa";
import { FaMoneyBillWave } from "react-icons/fa6";

export const SidebarWrapper = () => {
  
  const pathname = usePathname();
  const { collapsed, setCollapsed } = useSidebarContext();


  return (
    <aside className="h-screen z-[20] sticky top-0">
      {collapsed ? (
        <div className={Sidebar.Overlay()} onClick={setCollapsed} />
      ) : null}
      <div
        className={Sidebar({
          collapsed: collapsed,
        })}
      >

        {/* <div className={Sidebar.Header()}>
          <CompaniesDropdown />
        </div> */}

        <div className="flex flex-col justify-between h-full bg-[#14304bf1] dark:bg-dgenDarkest text-white">
          <div className={Sidebar.Body()}>
            <SidebarItem
              title="Home"
              icon={<HomeIcon />}
              isActive={pathname === "/admin"}
              href="/admin"
            />

            <SidebarMenu title="Main Menu">
           
            <SidebarItem
                isActive={pathname === "/admin/orders"}
                title="Orders"
                icon={<PaymentsIcon />}
                href="/admin/orders"
              />

              <SidebarItem
                isActive={pathname === "/admin/users"}
                title="Users"
                icon={<AccountsIcon />}
                href="/admin/users"
              />
              
              <SidebarItem
                isActive={pathname === "/admin/payments"}
                title="Payments"
                icon={<FaMoneyBillWave className="text-[#A1A1AA] mx-1 text-xl" />}
    
                href="/admin/payments"
              />

              <SidebarItem
                isActive={pathname === "/admin/persons "}
                title="Customers"
                icon={<CustomersIcon />}
                href="/admin/persons "
              />
              <SidebarItem
                isActive={pathname === "/admin/posts"}
                title="Posts"
                icon={<ProductsIcon />}
                href="/admin/posts"
              />
               
               
              <SidebarItem
                  isActive={pathname === "/admin/print_logs"}
                  title="Print-Logs"
                  icon={<FaList className="text-[#A1A1AA] mx-1 text-xl" />}
                  href="/admin/print_logs"
                />
              
              
              
                <SidebarItem
                  isActive={pathname === "/admin/service_logs"}
                  title="Service-Logs"
                  icon={<FaList className="text-[#A1A1AA] mx-1 text-xl" />}
                  href="/admin/service_logs"
                />

                <SidebarItem
                  isActive={pathname === "/admin/reports"}
                  title="Reports"
                  icon={<ReportsIcon />}
                  href="/admin/reports"
                 />
                </SidebarMenu>


            {/* <SidebarMenu title="General">
              <SidebarItem
                isActive={pathname === "/developers"}
                title="Developers"
                icon={<DevIcon />}
              />
              <SidebarItem
                isActive={pathname === "/view"}
                title="View Test Data"
                icon={<ViewIcon />}
              />
              <SidebarItem
                isActive={pathname === "/settings"}
                title="Settings"
                icon={<SettingsIcon />}
              />
             </SidebarMenu>

             <SidebarMenu title="Updates">
              <SidebarItem
                isActive={pathname === "/changelog"}
                title="Changelog"
                icon={<ChangeLogIcon />}
              />
            </SidebarMenu> */}
          </div>
          {/* <div className={Sidebar.Footer()}>
            <Tooltip content={"Settings"} color="primary">
              <div className="max-w-fit">
                <SettingsIcon />
              </div>
            </Tooltip>
            <Tooltip content={"Adjustments"} color="primary">
              <div className="max-w-fit">
                <FilterIcon />
              </div>
            </Tooltip>
            <Tooltip content={"Profile"} color="primary">
              <Avatar
                src="https://i.pravatar.cc/150?u=a042581f4e29026704d"
                size="sm"
              />
            </Tooltip>
          </div> */}

        </div>
      </div>
    </aside>
  );
};
