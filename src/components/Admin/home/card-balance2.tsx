import { Card, CardBody, Spinner } from "@heroui/react";
import React, { useEffect, useState } from "react";
import { Community } from "../icons/community";
import { get_count_payment } from "@/lib/store/admin/actions";

export const CardBalance2 = () => {
  const [totalPayment, setTotalPayment] = useState<number | null>(null);

  useEffect(() => {
    const fetchPayment = async () => {
      try {
        const paymentData = await get_count_payment();
        // console.log("paymentData", paymentData);
        setTotalPayment(paymentData ? paymentData : null);
      } catch (error) {
        console.error("Failed to fetch payment count:", error);
        setTotalPayment(null);
      }
    };

    fetchPayment();
  }, []);

  return (
    <Card className="xl:max-w-sm bg-gradient-to-r from-[#83bee6] to-[#e4e6e4]  dark:bg-none dark:bg-[#353538] rounded-xl shadow-md px-3 w-full">
      <CardBody className="py-5">
        <div className="flex gap-2.5">
          <Community />
          <div className="flex flex-col">
            <span className="text-default-900 font-semibold">
              BD POST ADMIN
            </span>
            <span className="text-default-900 text-xs">
              + Payments info cart
            </span>
          </div>
        </div>
        <div className="flex gap-2.5 py-2 items-center">
          <h4 className="font-bold text-large flex items-center">
            Total Payments : {totalPayment !== null ? totalPayment : "00"}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 30"
              x="0px"
              y="0px"
              className="w-6 h-6 text-black dark:text-white" // <- Here is the dark mode color
            >
              <title>taka_bangladesh_trade_BDT</title>
              <path
                fill="currentColor" // <- Uses the text color dynamically
                d="M17,14a2,2,0,0,0-.18,4,3.09,3.09,0,0,1-.8,1.24A3,3,0,0,1,13.7,20,3.13,3.13,0,0,1,11,16.83V12h4a1,1,0,0,0,0-2H11V6A3,3,0,0,0,5,6,1,1,0,0,0,7,6,1,1,0,0,1,9,6v4H7a1,1,0,0,0,0,2H9v4.83A5.14,5.14,0,0,0,13.51,22L14,22a5,5,0,0,0,5-5V16A2,2,0,0,0,17,14Z"
              />
            </svg>
          </h4>

          <span className="text-danger text-xs">- 4.5%</span>
        </div>
        <div className="flex items-center gap-6">
          <div>
            <div>
              <span className="font-semibold text-success-600 text-xs">
                {"↓"}
              </span>
              <span className="text-xs">11,930</span>
            </div>
            <span className="text-default-900 text-xs">success</span>
          </div>

          <div>
            <div>
              <span className="font-semibold text-danger text-xs">{"↑"}</span>
              <span className="text-xs">54,120</span>
            </div>
            <span className="text-default-900 text-xs">pending </span>
          </div>

          <div>
            <div>
              <span className="font-semibold text-danger text-xs">{"⭐"}</span>
              <span className="text-xs">150</span>
            </div>
            <span className="text-default-900 text-xs">failed</span>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};
