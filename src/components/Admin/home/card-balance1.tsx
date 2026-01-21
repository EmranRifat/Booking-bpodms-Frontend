import { Card, CardBody, Spinner } from "@heroui/react";
import React, { useEffect, useState } from "react";
import { Community } from "../icons/community";
import { get_count_post } from "@/lib/store/admin/actions";



export const CardBalance1 = () => {
  const [totalPost, setTotalPost] = useState<number | null>(null);

  useEffect(() => {
    const fetchPayment = async () => {
      try {
        const postData = await get_count_post();
        // console.log("postData", postData);
        setTotalPost(postData ? postData : null);
      }
      catch (error) {
        console.error("Failed to fetch post count:", error);
        setTotalPost(null);
      }
    };

    fetchPayment();
  }, []);


  return (
    <Card className="xl:max-w-sm bg-gradient-to-r from-[#3a9189] to-[#e4e6e4] dark:bg-none dark:bg-[#353538] rounded-xl shadow-md px-3 w-full ">


      <CardBody className="py-5 overflow-hidden ">
        <div className="flex gap-2.5">
          <Community />
          <div className="flex flex-col">
            <span className="text-default-900 dark:text-white font-semibold">BD POST ADMIN</span>
            <span className="text-default-900 dark:text-white text-xs">Posts Details Cart</span>
          </div>
        </div>
        <div className="flex gap-2.5 py-2 items-center">
          <h4 className="font-bold text-default-900 dark:text-white text-large">
            Total Posts : {totalPost !== null ? totalPost : "00"}
          </h4>
          <span className="text-postRed text-xs">+ 4.5%</span>
        </div>
        <div className="flex items-center gap-6">
          <div>
            <div>
              <span className="font-semibold text-success text-xs">{"↓"}</span>
              <span className="text-xs text-default-900 dark:text-white">100,930</span>
            </div>
            <span className="text-default-900 dark:text-white text-xs">success </span>
          </div>

          <div>
            <div>
              <span className="font-semibold text-danger text-xs">{"↑"}</span>
              <span className="text-xs text-default-900 dark:text-white">54,120</span>
            </div>
            <span className="text-default-900 dark:text-white text-xs"> pending</span>
          </div>

          <div>
            <div>
              <span className="font-semibold text-danger text-xs">{"⭐"}</span>
              <span className="text-xs text-default-900 dark:text-white">125</span>
            </div>
            <span className="text-default-900 dark:text-white text-xs">failed</span>
          </div>
        </div>
      </CardBody>
    </Card>

  );
};
