"use client";
import React from "react";
import dynamic from "next/dynamic";
import { CardBalance1 } from "./card-balance1";
import { CardBalance2 } from "./card-balance2";
import { CardBalance3 } from "./card-balance3";
import { Locale } from "@/dictionaries/dictionaty";
import { ServiceState } from "@/lib/store/service/types";
import {
  AddressLocale,
  CommonLocale,
  PrintingLocale,
  ServiceLocale,
} from "@/dictionaries/types";
import BPOOrderTableData from "../../BPOTableContainer/BPOOrderTable";


interface ContentProps {
  lang: Locale;
  printingLocale: PrintingLocale;
  services: ServiceState;
  serviceLocale: ServiceLocale;
  addressLocale: AddressLocale;
  commonLocale: CommonLocale;
}

export const Content = ({

  commonLocale,
  addressLocale,
  serviceLocale,
  services,
  lang,
  printingLocale,

}: ContentProps) => (
  <div className="h-full w-[100%] lg:px-6 dark:bg-postDarker bg-white ">
    <div className="flex justify-center gap-4 xl:gap-6  px-4 lg:px-0  flex-wrap  ">
      <div className=" gap-6 flex flex-col w-full">
        {/* Card Section Top */}
        <div className="flex flex-col gap-2 pt-4">
          <h3 className="text-xl font-semibold text-postDark  px-2">
            Available Statements{" "}
          </h3>
          <div className="grid md:grid-cols-2 grid-cols-1 2xl:grid-cols-3 gap-5  justify-center w-full">
            <CardBalance1 />
            <CardBalance2 />
            <CardBalance3 />
          </div>
        </div>

        {/* Chart */}
        {/* <div className="h-full flex flex-col gap-2">
          <h3 className="text-xl font-semibold text-postDark  px-2">Statistics</h3>
          <div className="w-full bg-default-50 shadow-lg rounded-2xl p-6 ">
            <Chart />
          </div>
        </div> */}

      </div>

      {/* Table Latest Users */}
      <div className="flex flex-col justify-center w-full ">
        {/* <div className="flex  flex-wrap justify-between">
          <h3 className="text-center text-xl font-semibold text-postDark px-2 ">
            Latest Orders
          </h3>
        </div> */}

        {/* <TableWrapper /> */}

        {/* <AdminOrderTable lang={lang} /> */}
                  <BPOOrderTableData/>

      </div>
    </div>
  </div>
);
