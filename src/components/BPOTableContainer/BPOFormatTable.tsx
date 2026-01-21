"use client";

import React, { useState } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableColumn,
  TableRow,
  TableCell,
  Pagination,
  Input,
  Select,
  SelectItem,
  Spinner,
  Selection,
  DateRangePicker,
  RangeValue,
} from "@heroui/react";
import { Column, initialDateTimeRangeOptions } from "@/lib/store/common/types";
import {
  getLocalTimeZone,
  ZonedDateTime,
  parseZonedDateTime,
} from "@internationalized/date";
import numberWithCommas from "@/lib/utils/numberWithComma";

interface BPODateRangeField {
  key: string;
  label: string;
  queryKeyStart: string;
  queryKeyEnd: string;
}

interface Props<T> {
  columns: Column[];
  headerTitle?: string;
  headerSubTitle?: string;
  data: T[];
  isLoading: boolean;
  shouldShowPagination?: boolean;
  total: number;
  queryParams: {
    page: number;
    per_page: number;
    [key: string]: string | number;
  };

  handlePageChange: (page: number) => void;
  handlePerPageChange: (value: number) => void;
  dateRangeFields?: BPODateRangeField[];
  filters?: {
    key: string;
    label: string;
    options: { label: string; value: string | number }[];
  }[];
  setFilter: (key: string, value: string | number) => void;
  searchFields?: {
    key: string;
    placeholder: string;
  }[];
}

export function BPOTable<T extends Record<string, any>>({
  columns,
  data,
  headerTitle,
  headerSubTitle,
  isLoading,
  total,
  queryParams,
  shouldShowPagination,
  handlePageChange,
  handlePerPageChange,
  dateRangeFields = [],
  filters = [],
  setFilter,
  searchFields = [],
}: Props<T>) {
  console.log("data in dynamic table", data);

  const [selectedOption, setSelectedOption] = useState<Selection>(
    new Set(["daily"])
  );
  const [selectedOptionName, setSelectedOptionName] = useState<string>("daily");
  // Get the current time zone
  const timeZone = getLocalTimeZone();

  // Get the current date and time
  const now = new Date();

  const getStartDate = (option: string) => {
    const newDate = new Date(now);
    const timezone = "Asia/Dhaka";

    switch (option) {
      case "daily":
        // Set to the beginning of the current date at 00:00 AM (midnight)
        newDate.setHours(0, 0, 0, 0);
        break;
      case "weekly":
        // Set to the most recent Sunday at 00:00 AM
        const dayOfWeek = newDate.getDay();
        const diffToSunday = dayOfWeek === 0 ? 0 : dayOfWeek; // If it's Sunday (0), no change
        newDate.setDate(newDate.getDate() - diffToSunday);
        newDate.setHours(0, 0, 0, 0);
        break;
      case "fortnightly":
        // Set to the 1st-15th or 16th-end period
        const currentDay = newDate.getDate();
        if (currentDay <= 15) {
          // 1st-15th: start on the 1st of the current month
          newDate.setDate(1);
        } else {
          // 16th-end: start on the 16th of the current month
          newDate.setDate(16);
        }
        newDate.setHours(0, 0, 0, 0);
        break;
      case "hourly":
        // Set to one hour ago, keeping the same minute
        newDate.setHours(newDate.getHours() - 1);
        break;
      case "yearly":
        // Set to the 1st January of the current year at 00:00 AM
        newDate.setMonth(0); // January is month 0
        newDate.setDate(1); // 1st day of the month
        newDate.setHours(0, 0, 0, 0);
        break;
      default: // monthly
        // Set to the 1st day of the current month at 00:00 AM
        newDate.setDate(1);
        newDate.setHours(0, 0, 0, 0);
        break;
    }

    // Convert the new date to the specific timezone and return as ISO string format
    return newDate
      .toLocaleString("sv-SE", { timeZone: timezone, hour12: false })
      .replace(" ", "T");
  };

  // Get the current date and time in the required format
  const currentDateTime = now
    .toLocaleString("sv-SE", { timeZone: "Asia/Dhaka", hour12: false })
    .replace(" ", "T");

  // Set initial state using the calculated start and end times
  const [dateTimeRange, setDateTimeRange] = useState<RangeValue<ZonedDateTime>>(
    {
      start: parseZonedDateTime(
        `${getStartDate(selectedOptionName)}[${timeZone}]`
      ),
      end: parseZonedDateTime(`${currentDateTime}[${timeZone}]`),
    }
  );

  const handleSelectedOption = (value: Selection) => {
    const selectedValue = Array.from(value)[0] as string;
    console.log("selectedValue", selectedValue);
    setSelectedOption(value);
    setSelectedOptionName(selectedValue);
  };

  const handleBookedDateTimeRange = (
    value: RangeValue<ZonedDateTime> | null
  ) => {
    if (value) {
      setDateTimeRange(value);
    }
  };

  const handleDateTimeRange = (
    value: RangeValue<ZonedDateTime> | null,
    field: BPODateRangeField
  ) => {
    if (!value || !value.start || !value.end) return;

    const from = value.start.toString().split("[")[0]; // Extract ISO string
    const to = value.end.toString().split("[")[0];

    setDateTimeRange(value);

    setFilter(field.queryKeyStart, from);
    setFilter(field.queryKeyEnd, to);
  };

  return (
    <div className="flex flex-col ">
      <div className="flex flex-wrap justify-between mb-1">
        <h3 className="text-center text-xl font-semibold text-postDark dark:text-white ml-4 pt-2">
          {headerTitle}
        </h3>
      </div>

      <div className="grid grid-cols-2 ss:grid-cols-2 xxs:grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 2xl:grid-cols-3 gap-2 mt-2 pr-4">
        <Select
          size="md"
          aria-label="Date Selector"
          variant="bordered"
          placeholder="Date Type Range"
          selectedKeys={selectedOption}
          className="mx-2"
          classNames={{
            listbox: "color-postDark",
          }}
          onSelectionChange={(value) => handleSelectedOption(value)}
        >
          {initialDateTimeRangeOptions.map((option) => (
            <SelectItem
              key={option.key}
              classNames={{ base: "text-postDark dark:text-white" }}
            >
              {option.name}
            </SelectItem>
          ))}
        </Select>

        {dateRangeFields &&
          dateRangeFields.map((field: BPODateRangeField) => (
            <DateRangePicker
              key={field.key}
              size="md"
              aria-label="Date Range Selector"
              value={dateTimeRange}
              onChange={(e) => handleDateTimeRange(e, field)}
              hideTimeZone
              variant="bordered"
              visibleMonths={1}
              className="mx-2"
            />
          ))}
      </div>

      <div className="grid grid-cols-2 ss:grid-cols-2 xxs:grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 2xl:grid-cols-3 gap-2 mt-2 pr-4 ">
        {searchFields.map((field) => (
          <Input
            variant="bordered"
            className="mx-2"
            key={field.key}
            isClearable
            size="md"
            placeholder={field.placeholder}
            value={queryParams[field.key]?.toString() || ""}
            onValueChange={(val) => setFilter(field.key, val)}
            onClear={() => setFilter(field.key, "")}
          />
        ))}

        {filters.map((filter) => (
          <Select
            key={filter.key}
            className="mx-2"
            size="md"
            labelPlacement="outside"
            variant="bordered"
            selectedKeys={[queryParams[filter.key]?.toString() || ""]}
            onSelectionChange={(val) => {
              const selected = Array.from(val)[0];
              setFilter(filter.key, selected);
            }}
          >
            {filter.options.map((option) => (
              <SelectItem
                key={option.value}
                classNames={{ base: "text-postDark dark:text-white" }}
              >
                {option.label}
              </SelectItem>
            ))}
          </Select>
        ))}
      </div>

      <div className="w-full my-2 flex justify-between items-center text-default-400 text-small px-4 ">
        <p>
          Total:{numberWithCommas(total || 0)} {headerSubTitle}
        </p>
        <div className="ml-3">
          Per Page:
          <select
            aria-label="Rows Per Page"
            className="bg-transparent outline-none text-default-400 text-small"
            value={queryParams.per_page}
            onChange={(e) => handlePerPageChange(Number(e.target.value))}
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">30</option>
            <option value="100">50</option>
            <option value="100">70</option>
            <option value="100">100</option>
          </select>
        </div>

        {/* <button
                    onClick={() => setIsOpenFilters(!isOpenFilters)}
                    className="cursor-pointer mr-4"
                >
                    {isOpenFilters ? "Hide Filters" : "Show Filters"}
                </button> */}
      </div>

      {/* Table content here  */}
      <div className="w-full overflow-x-auto px-2  shadow-sm ">
        <Table
          isCompact
          removeWrapper
          selectionMode="single"
          className="min-w-[800px] dark:bg-postDarkShadeTwo "
        >
          <TableHeader columns={columns}>
            {(column) => (
              <TableColumn
                className="bg-dgenLight dark:bg-postDarkShadeOne text-postDark dark:text-white font-semibold text-sm"
                key={column.uid}
              >
                {column.name}
              </TableColumn>
            )}
          </TableHeader>

          <TableBody
            items={data}
            isLoading={isLoading}
            loadingContent={<Spinner className="mt-6" />}
          >
            {(item) => (
              <TableRow key={item.id || item.order_id}>
                {(columnKey) => (
                  <TableCell className="text-postDark whitespace-nowrap">
                    {item[columnKey]}
                  </TableCell>
                )}
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {shouldShowPagination && (
        <div className="flex justify-center *:my-6">
          <Pagination
            isCompact
            showControls
            showShadow
            size="sm"
            color="primary"
            page={queryParams.page}
            // total={total ? Math.ceil(total / perPage) : 5}
            total={
              total && queryParams.per_page
                ? Math.ceil(total / queryParams?.per_page)
                : 5
            }
            onChange={handlePageChange}
            className="overflow-x-visible"
          />
        </div>
      )}
    </div>
  );
}

export default BPOTable;
