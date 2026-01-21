import { Card, CardBody, Spinner } from "@heroui/react";
import React, { useEffect, useState } from "react";
import { Community } from "../icons/community";
import { get_count_orders } from "@/lib/store/admin/actions";

export const CardBalance3 = () => {
  const [totalOrders, setTotalOrders] = useState<number | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const ordersData = await get_count_orders();
        console.log("ordersData", ordersData);

        setTotalOrders(ordersData ? ordersData : null);
      } catch (error) {
        console.error("Failed to fetch order count:", error);
        setTotalOrders(null);
      }
    };

    fetchOrders();
  }, []);

  return (
    <Card className="xl:max-w-sm bg-gradient-to-r from-[#e4625de5] to-[#e4e6e4]  dark:bg-none dark:bg-[#353538] rounded-xl shadow-md px-3 w-full">
      <CardBody className="py-5 ">
        <div className="flex gap-2.5">
          <Community />
          <div className="flex flex-col">
            <span className="text-default-900 dark:text-white font-semibold">
              BD POST ADMIN
            </span>
            <span className="text-default-900 dark:text-white text-xs">
              Orders Info Cart
            </span>
          </div>
        </div>
        <div className="flex gap-2.5 py-2 items-center">
          <h4 className="font-bold text-default-900 dark:text-white text-large">
            Total Orders:{" "}
            <span className=" px-2">
              {totalOrders !== null ? totalOrders : "00"}
            </span>
          </h4>
          <span className="text-danger text-xs">- 4.5%</span>
        </div>
        <div className="flex items-center gap-6">
          <div>
            <div>
              <span className="font-semibold text-danger text-xs">{"↓"}</span>
              <span className="text-xs">100,930</span>
            </div>
            <span className="text-default-900 dark:text-white text-xs">
              success
            </span>
          </div>

          <div>
            <div>
              <span className="font-semibold text-danger text-xs">{"↑"}</span>
              <span className="text-xs">4,120</span>
            </div>
            <span className="text-default-900 dark:text-white text-xs">
              pending
            </span>
          </div>

          <div>
            <div>
              <span className="font-semibold text-danger text-xs">{"⭐"}</span>
              <span className="text-xs">125</span>
            </div>
            <span className="text-default-900 dark:text-white text-xs">
              failed
            </span>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};
