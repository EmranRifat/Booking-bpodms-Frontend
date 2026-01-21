// "use client";
// import {
//   Input,
//   Pagination,
//   Selection,
//   Select,
//   SelectItem,
//   Table,
//   TableBody,
//   TableCell,
//   TableColumn,
//   TableHeader,
//   TableRow,
//   RangeValue,
//   Spinner,
//   DateRangePicker,
//   Link,
// } from "@heroui/react";

// import React, { useState, useEffect } from "react";
// import {
//   getLocalTimeZone,
//   parseZonedDateTime,
//   ZonedDateTime,
// } from "@internationalized/date";

// import Cookies from "js-cookie";
// import { useDateFormatter } from "@react-aria/i18n";
// import { useAdminOrders } from "@/lib/hooks/admin/useFetchAdminOrders";
// import {
//   AdminOrdersTableData,
//   OrderQueryParams,
// } from "@/lib/store/order/types";
// import { RenderBagCell } from "./render-bag-cell";
// import { CommonLocale } from "@/dictionaries/types";
// import { initialDateTimeRangeOptions } from "@/lib/store/common/types";
// import { IoIosSearch } from "react-icons/io";

// const items = [
//   { key: "letter", label: "Letter" },
//   { key: "parcel", label: "Parcel" },
//   { key: "document", label: "Document" },
//   { key: "speed_post", label: "Speed Post" },
//   { key: "digital_commerce", label: "Digital commerce" },
//   { key: "paper_book", label: "Paper Book" },
//   { key: "ems_dakmashul", label: "ems dakmashul" },
//   { key: "international_air_parcel", label: "international Parcel" },
// ];

// const columns = [
//   { name: "Recipient", uid: "recipient" },
//   { name: "Order ID", uid: "order_id" },
//   { name: "Weight", uid: "weight" },
//   { name: "Service Name", uid: "service_name" },
//   { name: "Cost", uid: "service_cost" },
//   { name: "Status", uid: "status" },
//   { name: "Barcode", uid: "barcode" },
//   { name: "Tracking Number", uid: "tracking_number" },
//   { name: "Created At", uid: "created_at" },
// ];

// const BPOOrderTable = ({ commonLocale }: { commonLocale: CommonLocale }) => {
//   const access = Cookies.get("access") || "";
//   const [isOpenBookingFilters, setIsOpenBookingFilters] = useState(false);
//   const [selectedBagSelections, setSelectedBagSelections] = useState<Selection>(
//     new Set()
//   );
//   let [bagId, setBagId] = useState<string>("");
//   let [bagItemId, setBagItemId] = useState<string>("");
//   const [bagCategory, setBookingStatus] = useState<Selection>(new Set(["All"]));
//   const [bagStatus, setBagStatus] = useState<Selection>(new Set(["All"]));
//   const [bagType, setBagType] = useState<Selection>(new Set(["All"]));
//   const [handlingStatus, setHandlingStatus] = useState<Selection>(
//     new Set(["All"])
//   );
//   const [search, setSearch] = useState<string>("");

//   const [queryParams, setQueryParams] = useState<OrderQueryParams>({
//     service_cost: "0",
//     challan_status: "",
//     payment_status: "",
//     search: "",
//     weight: "0",
//     form_date: "",
//     to_date: "",
//     recipient: "",
//     order_id: "",
//     service_name: "",
//     tracking_number: "",
//     barcode: "",
//     status: "",
//     page: 1,
//     per_page: 5,
//     asc: "",
//     desc: "",
//   });

//   const [selectedOption, setSelectedOption] = useState<Selection>(
//     new Set(["daily"])
//   );
//   let [isCustomDateRange, setIsCustomDateRange] = useState(false);
//   const [selectedOptionName, setSelectedOptionName] = useState<string>("daily");

//   // Get the current time zone
//   const timeZone = getLocalTimeZone();

//   // Get the current date and time
//   const now = new Date();

//   const getStartDate = (option: string) => {
//     const newDate = new Date(now); // Start with the current date
//     const timezone = "Asia/Dhaka"; // Time zone you need

//     switch (option) {
//       case "daily":
//         // Set to the beginning of the current date at 00:00 AM (midnight)
//         newDate.setHours(0, 0, 0, 0);
//         break;
//       case "weekly":
//         // Set to the most recent Sunday at 00:00 AM
//         const dayOfWeek = newDate.getDay();
//         const diffToSunday = dayOfWeek === 0 ? 0 : dayOfWeek; // If it's Sunday (0), no change
//         newDate.setDate(newDate.getDate() - diffToSunday);
//         newDate.setHours(0, 0, 0, 0);
//         break;
//       case "fortnightly":
//         // Set to the 1st-15th or 16th-end period
//         const currentDay = newDate.getDate();
//         if (currentDay <= 15) {
//           // 1st-15th: start on the 1st of the current month
//           newDate.setDate(1);
//         } else {
//           // 16th-end: start on the 16th of the current month
//           newDate.setDate(16);
//         }
//         newDate.setHours(0, 0, 0, 0);
//         break;
//       case "hourly":
//         // Set to one hour ago, keeping the same minute
//         newDate.setHours(newDate.getHours() - 1);
//         break;
//       case "yearly":
//         // Set to the 1st January of the current year at 00:00 AM
//         newDate.setMonth(0); // January is month 0
//         newDate.setDate(1); // 1st day of the month
//         newDate.setHours(0, 0, 0, 0);
//         break;
//       default: // monthly
//         // Set to the 1st day of the current month at 00:00 AM
//         newDate.setDate(1);
//         newDate.setHours(0, 0, 0, 0);
//         break;
//     }

//     // Convert the new date to the specific timezone and return as ISO string format
//     return newDate
//       .toLocaleString("sv-SE", { timeZone: timezone, hour12: false })
//       .replace(" ", "T");
//   };

//   useEffect(() => {
//     const delayDebounceFn = setTimeout(() => {
//       setQueryParams((prev) => ({
//         ...prev,
//         search: search,
//         page: 1, // Reset to first page on new search
//       }));
//     }, 500); // Debounce to avoid excessive API calls

//     return () => clearTimeout(delayDebounceFn);
//   }, [search]);

//   // Get the current date and time in the required format
//   const currentDateTime = now
//     .toLocaleString("sv-SE", { timeZone: "Asia/Dhaka", hour12: false })
//     .replace(" ", "T");

//   // Set initial state using the calculated start and end times
//   const [createdDateTimeRange, setBookedDateTimeRange] = useState<
//     RangeValue<ZonedDateTime>
//   >({
//     start: parseZonedDateTime(
//       `${getStartDate(selectedOptionName)}[${timeZone}]`
//     ),
//     end: parseZonedDateTime(`${currentDateTime}[${timeZone}]`),
//   });

//   // Update the date range based on the selected option
//   useEffect(() => {
//     // console.log("selectedOption", selectedOption);
//     const updatedStart = getStartDate(selectedOptionName);
//     setBookedDateTimeRange({
//       start: parseZonedDateTime(`${updatedStart}[${timeZone}]`),
//       end: parseZonedDateTime(`${currentDateTime}[${timeZone}]`),
//     });
//   }, [selectedOption]);

//   const {
//     isFetched: is_orders_fetched,
//     data: orders_state,
//     error: orders_state_error,
//     isLoading: orders_state_loading,
//     isFetching: orders_state_fetching,
//     refetch: refetch_orders,
//   } = useAdminOrders(access, queryParams);

//   let initial_orders: AdminOrdersTableData[] = [];

//   const orders = orders_state?.data ? orders_state.data : initial_orders;
//   const total = orders_state?.pagination?.total;

//   const handleSelectedBagSelections = (selected: Selection) => {
//     console.log("selected", Array.from(selected));
//     // console.log("brta bookings", bookings)
//     // const selectedBookings = bookings.filter((booking) => Array.from(selected).includes(booking.barcode));
//     // let bagsSelected = bags.filter((bag) => Array.from(selected).includes(bag.Bag_ID));
//     // // copy to clipboard bag.bag_id

//     // console.log("bagsSelected", bagsSelected);
//     // setSelectedBags(bagsSelected);
//     // setSelectedBagSelections(selected);

//     // // Copy selected bag IDs to clipboard
//     // const bagIds = bagsSelected.map((bag) => bag.Bag_ID).join("\n"); // Join with newline for readability
//     // if (bagIds) {
//     //   navigator.clipboard?.writeText(bagIds)
//     //     .then(() => console.log("Copied to clipboard:", bagIds))
//     //     .catch((err) => console.error("Error copying to clipboard:", err));
//     // }
//   };
//   // Formatter to display the date and time

//   const handleSelectedOption = (value: Selection) => {
//     const selectedValue = Array.from(value)[0] as string;
//     console.log("selectedValue", selectedValue);
//     setSelectedOption(value);
//     setSelectedOptionName(selectedValue);
//   };

//   const handleBookedDateTimeRange = (
//     value: RangeValue<ZonedDateTime> | null
//   ) => {
//     if (value) {
//       setBookedDateTimeRange(value);
//     }
//   };

//   const handlePageChange = (page: number) => {
//     setQueryParams({ ...queryParams, page: page });
//   };

//   function numberWithCommas(x: number) {
//     let numStr = x.toString();
//     let lastThree = numStr.substring(numStr.length - 3);
//     let otherNumbers = numStr.substring(0, numStr.length - 3);

//     if (otherNumbers !== "") {
//       lastThree = "," + lastThree;
//     }

//     return otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;
//   }

//   const handleBagCategoryChange = (value: Selection) => {
//     setBookingStatus(value);
//     setQueryParams({ ...queryParams, service_name: `${Array.from(value)[0]}` });
//   };

//   const handleBagTypeChange = (value: Selection) => {
//     setBagType(value);
//     // setQueryParams({ ...queryParams, bag_type: `${Array.from(value)[0]}` })
//   };

//   const handleHandlingChange = (value: Selection) => {
//     setHandlingStatus(value);
//     // setQueryParams({ ...queryParams, handling: `${Array.from(value)[0]}` })
//   };

//   const handleBagStatusChange = (value: Selection) => {
//     setBagStatus(value);
//     // setQueryParams({ ...queryParams, status: `${Array.from(value)[0]}` })
//   };

//   const handleBagIdOrItemIdChange = (value: string) => {
//     let idType = q(value);
//     console.log("idType", idType);
//     if (idType == "bag_id") {
//       setBagId(value);
//       setBagItemId("");
//     } else if (idType == "item_id") {
//       setBagItemId(value);
//       setBagId("");
//     } else {
//       setBagId(value);
//       setBagItemId("");
//     }
//   };

//   function q(id: string) {
//     if (/^[A-Z]{2}\d+[A-Z]*$/.test(id)) {
//       return "item_id";
//     } else if (/^B\d+$/.test(id)) {
//       return "bag_id";
//     } else {
//       return "unknown_id";
//     }
//   }

//   const topContent = (
//     <div className="flex flex-col gap-4 w-full p-4 bg-white dark:bg-postDarkShadeTwo rounded-md shadow-sm">
//       {/* Search and Filters */}
//       <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
//         {/* Search + Date Range */}
//         <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
//           <Input
//             classNames={{
//               base: "w-full sm:w-64 md:w-96 h-10 border border-postBorderDark dark:border-default-500 rounded-lg bg-gray-200 dark:bg-default-600 hover:outline hover:outline-primary-300",
//               mainWrapper: "h-full",
//               input: "text-small",
//               inputWrapper: "h-full font-normal text-default-500",
//             }}
//             placeholder="Type to search..."
//             size="sm"
//             startContent={<IoIosSearch size={18} />}
//             type="search"
//             aria-label="Search Orders"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//           />
  
//          <DateRangePicker
//             size="md"
//             aria-label="Date Range Selector"
//             value={createdDateTimeRange}
//             onChange={handleBookedDateTimeRange}
//             hideTimeZone
//             variant="bordered"
//             visibleMonths={1}
//             className="w-full sm:w-auto"
//           />
//         </div>
  
  
//         {/* Date Option Selector */}
//         <Select
//           size="md"
//           aria-label="Date Type Range"
//           variant="bordered"
//           placeholder="Date Type Range"
//           selectedKeys={selectedOption}
//           onSelectionChange={handleSelectedOption}
//           className="w-full sm:w-36 text-postDark dark:text-postLight"
//         >
//           {initialDateTimeRangeOptions.map((option) => (
//             <SelectItem key={option.key} className="text-postDark dark:text-postLight">
//               {option.name}
//             </SelectItem>
//           ))}
//         </Select>
//       </div>
  
//       {/* Advanced Filters (Animated Show/Hide) */}
//       <div
//         className={`grid transition-all duration-300 ease-in-out ${
//           isOpenBookingFilters ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 opacity-100 max-h-screen" : "opacity-0 max-h-0 overflow-hidden"
//         }`}
//       >
//         <Input
//           variant="bordered"
//           placeholder="Order ID / Barcode / Tracking / Recipient"
//           isClearable
//           value={bagId || bagItemId}
//           onClear={() => {
//             setQueryParams({ ...queryParams });
//             setBagId("");
//             setBagItemId("");
//           }}
//           onValueChange={handleBagIdOrItemIdChange}
//           className="w-full"
//         />
  
//         <Select
//           aria-label="Category"
//           variant="bordered"
//           selectedKeys={bagCategory}
//           onSelectionChange={handleBagCategoryChange}
//           className="w-full"
//         >
//           {items.map((item) => (
//             <SelectItem key={item.key}>{item.label}</SelectItem>
//           ))}
//         </Select>
  
//         <Select
//           aria-label="Bag Type"
//           variant="bordered"
//           selectedKeys={bagType}
//           onSelectionChange={handleBagTypeChange}
//           className="w-full"
//         >
//           <SelectItem key="All">All Type</SelectItem>
//           <SelectItem key="General">General</SelectItem>
//           <SelectItem key="TB">TB</SelectItem>
//         </Select>
  
//         <Select
//           aria-label="Handling"
//           variant="bordered"
//           selectedKeys={handlingStatus}
//           onSelectionChange={handleHandlingChange}
//           className="w-full"
//         >
//           <SelectItem key="All">All Handling</SelectItem>
//           <SelectItem key="Forward">Forward</SelectItem>
//           <SelectItem key="RMS Sorting">RMS Sorting</SelectItem>
//         </Select>
  
//         <Select
//           aria-label="Status"
//           variant="bordered"
//           selectedKeys={bagStatus}
//           onSelectionChange={handleBagStatusChange}
//           className="w-full"
//         >
//           <SelectItem key="All">All Status</SelectItem>
//           <SelectItem key="Created">Created</SelectItem>
//           <SelectItem key="Landed">Landed</SelectItem>
//           <SelectItem key="Open">Open</SelectItem>
//           <SelectItem key="Forwarded">Forwarded</SelectItem>
//         </Select>
//       </div>
  
//       {/* Pagination and Filter Toggle */}
//       <div className="flex flex-col sm:flex-row justify-between items-center w-full text-sm text-default-400 gap-2">
//         <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 w-full sm:w-auto justify-between sm:justify-start">
//           <div className="flex items-center ">
//             <span>Per Page:</span>
//             <select
//               aria-label="Rows Per Page"
//               className="bg-transparent outline-none text-sm"
//               value={queryParams.per_page}
//               onChange={(e) =>
//                 setQueryParams({
//                   ...queryParams,
//                   per_page: Number(e.target.value),
//                 })
//               }
//             >
//               <option value="5">5</option>
//               <option value="10">10</option>
//               <option value="20">20</option>
//               <option value="30">30</option>
//             </select>
//           </div>
//           {/* <p className="text-sm text-default-500">Total: {numberWithCommas(total || 0)} Orders</p> */}
//         </div>
  
//         <div className="flex justify-end w-full sm:w-auto">
//           <button
//             onClick={() => setIsOpenBookingFilters(!isOpenBookingFilters)}
//             className="text-primary hover:underline text-sm"
//           >
//             {isOpenBookingFilters ? "Hide Filters" : "Show Filters"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
  
//   return (
//     <div className="w-full flex flex-col">
//       <div className="w-full flex flex-col">
//         <div className="flex flex-wrap justify-between mb-1">
//           <h3 className="text-center text-2xl font-semibold text-postDark dark:text-white ml-4 pt-2">
//             {commonLocale.orders}
//           </h3>
//           <Link color="primary" className="cursor-pointer mr-4 pt-2">
//             <p className="text-2xl">{commonLocale.reporting}</p>
//           </Link>
//         </div>
//         <Table
//           className="mx-2"
//           aria-label="Example table with custom cells 2"
//           isCompact
//           removeWrapper
//           topContent={topContent}
//           selectedKeys={selectedBagSelections}
//           selectionMode="single"
//           onSelectionChange={(selected) =>
//             handleSelectedBagSelections(selected)
//           }
//         >
//           <TableHeader columns={columns}>
//             {(column) => (
//               <TableColumn key={column.uid}>{column.name}</TableColumn>
//             )}
//           </TableHeader>

//           <TableBody
//             items={orders.length > 0 ? orders : []}
//             isLoading={!orders_state_loading ? false : true}
//             loadingContent={<Spinner className="mt-6" />}
//           >
//             {(item: AdminOrdersTableData) => (
//               <TableRow key={item.order_id ?? `temp-${Math.random()}`}>
//                 {(columnKey) => (
//                   <TableCell>
//                     {RenderBagCell({
//                       log: item,
//                       columnKey: columnKey,
//                     })}
//                   </TableCell>
//                 )}
//               </TableRow>
//             )}
//           </TableBody>
//         </Table>

//         {/* footer part */}
//         <div className="flex justify-center">
//           <Pagination
//             isCompact
//             showControls
//             showShadow
//             size="sm"
//             color="primary"
//             page={queryParams.page}
//             // total={total ? Math.ceil(total / perPage) : 5}
//             total={
//               total && queryParams.per_page
//                 ? Math.ceil(total / queryParams?.per_page)
//                 : 5
//             }
//             onChange={handlePageChange}
//             className="overflow-x-visible"
//           />
//         </div>
//       </div>
//       <div className="flex justify-between items-center w-full text-sm text-default-400 px-4 py-2">
//         <p className="my-2 sm:my-0 text-xs ">
//           Total: {numberWithCommas(total || 0)} Orders
//         </p>
//       </div>
//     </div>
//   );
// };

// export default BPOOrderTable;
