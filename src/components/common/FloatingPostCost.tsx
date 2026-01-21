"use client";

import { Locale, getDictionary } from "@/dictionaries/dictionaty";
import { CommonLocale, ServiceLocale } from "@/dictionaries/types";
import { usePost } from "@/lib/hooks/useFetchPost";
import { Cart } from "@/lib/store/cart/types";
import { AdditionalServiceItem, Post, PostType } from "@/lib/store/post/types";
import { get_service_name, PostService, ServiceState } from "@/lib/store/service/types";
import { e_to_b } from "@/lib/utils/EnglishNumberToBengali";
import { motion } from "framer-motion";
import React, { useEffect } from "react";
import Cookies from "js-cookie";
import { useSearchParams } from "next/navigation";
import { AdditionalServiceState } from "@/lib/store/additional_service/types";


export interface PageProps {
  lang: Locale;
  serviceLocale: ServiceLocale,
  services: ServiceState,
  additional_services: AdditionalServiceState
}


export default function FloatingPostCost({ lang, serviceLocale, services, additional_services }: PageProps) {
  const searchParams = useSearchParams();
  const post_id = (searchParams.get('post') && searchParams.get('post') !== "new") ? searchParams.get('post') : "0";
  const { data: post, error: post_state_error, isLoading: post_state_loading, } = usePost(Cookies.get('access') || "", Number(post_id));
  const [postCostCollapsed, setPostCostCollapsed] = React.useState(true);
  // // console.log("post from floating cost post", post)
  const handlePostCostCollapsing = () => {
    setPostCostCollapsed(!postCostCollapsed);
  };



  return (
    <div>
      {post && <div className={`flex bg-postLight !bg-opacity-80 text-postDarkest dark:text-postLightest shadow-sticky backdrop-blur-sm !transition dark:!bg-primary dark:!bg-opacity-20" : "shadow-lg "} rounded-l-lg`}>
        <div
          className="cursor-pointer flex items-center  dark:text-postLightest justify-center rounded-l-lg bg-postLight dark:bg-postGreenLight px-1  "
          onClick={handlePostCostCollapsing}
        >
          {!postCostCollapsed ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1}
              stroke="currentColor"
              className="w-4 h-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m5.25 4.5 7.5 7.5-7.5 7.5m6-15 7.5 7.5-7.5 7.5"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1}
              stroke="currentColor"
              className="w-4 h-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m18.75 4.5-7.5 7.5 7.5 7.5m-6-15L5.25 12l7.5 7.5"
              />
            </svg>
          )}
        </div>

        {postCostCollapsed && (
          <div
            className="p-3 bg-postLight dark:bg-postDarkest"

          >
            <label htmlFor="" className="block text-lg text-center">
              মাশুল (৳)
              {/* {serviceLocale.post_cost} */}
            </label>
            <p className="text-center"> ৳ :{lang == "bn" ? e_to_b(`${post.total_cost}`) : (post.total_cost)}</p>
          </div>
        )}

        {!postCostCollapsed && (
          <div
            className={`py-2 px-2 bg-postLight dark:bg-postDarkest ${postCostCollapsed && "hidden"
              }`}

          >
            {/* <label htmlFor="" className="block text-lg text-center font-semibold">
            {serviceLocale?.post_cost}
            </label> */}

            <table className="border border-pdfLightHover dark:border-dgenDarkBorder">
              <thead>
                <tr className="border-b border-pdfLightHover dark:border-dgenDarkBorder">
                  <th className="border-r border-pdfLightHover dark:border-dgenDarkBorder  font-semibold">
                    {serviceLocale.service}
                  </th>
                  <th className=" font-semibold"> {serviceLocale.cost}</th>
                </tr>
              </thead>
              <tbody>

                {post.service_id !== 0 && <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                  <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{get_service_name(post.service_name, serviceLocale)}</td>
                  <td className="px-8">৳  {lang == "bn" ? e_to_b(`${post.service_cost}`) : post.service_cost}</td>
                </tr>}

                {post.additional_service_items.map((item: AdditionalServiceItem) => {
                  if (+item.selected) {
                    return <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                      <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder"> {additional_services && get_service_name(additional_services[item.additional_service_id].name, serviceLocale)}</td>
                      <td className="px-8">৳ {lang == "bn" ? e_to_b(`${item.cost}`) : item.cost}</td>
                    </tr>
                  }

                })}

                <tr>
                  <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{serviceLocale.total}</td>

                  <td className="px-8 font-semibold">৳ {lang == "bn" ? e_to_b(`${post.total_cost}`) : post.total_cost}</td>
                </tr>


              </tbody>
            </table>
          </div>
        )}
      </div>}
    </div>
  );
}
