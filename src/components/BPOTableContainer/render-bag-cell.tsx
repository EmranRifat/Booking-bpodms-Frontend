"use client";
import React, { useState } from "react";
import { Chip, Snippet, Tooltip } from "@heroui/react";
import { EyeIcon } from "../Admin/icons/eye-icon";

interface Props {
  log: Record<string, any>;
  columnKey: string | React.Key;
}

export const RenderBagCell = ({ log, columnKey }: Props) => {
  // @ts-ignore
  const cellValue = log[columnKey];
  // console.log("log", log);
  switch (columnKey) {

    case "actions":
      return (
        <div className="flex items-center gap-4 ">
          <div>
            <Tooltip content="Details">
              <EyeIcon size={20} fill="#FF0080" />
            </Tooltip>
          </div>
        </div>
      );
    default:
      return <div className="text-postDark dark:text-postLight">{cellValue}</div>;
  }
};
