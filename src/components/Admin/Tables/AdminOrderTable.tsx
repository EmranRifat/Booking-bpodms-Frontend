// "use client";
// import React, { useEffect, useState } from "react";
// import {
//   DateRangePicker,
//   Dropdown,
//   DropdownItem,
//   DropdownMenu,
//   DropdownTrigger,
//   Pagination,
//   Spinner,
// } from "@heroui/react";
// import { Button, Input, Select, SelectItem } from "@heroui/react";
// import {
//   flexRender,
//   getCoreRowModel,
//   getPaginationRowModel,
//   getFilteredRowModel,
//   useReactTable,
// } from "@tanstack/react-table";
// import { IoIosSearch } from "react-icons/io";
// import {
//   AdminOrdersTableData,
//   AdminOrderTableData,
//   OrderQueryParams,
// } from "@/lib/store/order/types";
// import { Locale } from "@/dictionaries/dictionaty";
// import { MdPrint } from "react-icons/md";
// import { e_to_b } from "@/lib/utils/EnglishNumberToBengali";
// import Cookies from "js-cookie";
// import { useAdminOrders } from "@/lib/hooks/admin/useFetchAdminOrders";
// import { parseZonedDateTime } from "@internationalized/date";

// import { DateValue } from "@internationalized/date";

// const statusOptions: { status: string; id: number }[] = [
//   { status: "All", id: 0 },
//   { status: "Pending", id: 1 },
//   { status: "Success", id: 2 },
//   { status: "Failed", id: 3 },
// ];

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

// export default function AdminOrderTable({ lang }: { lang: Locale }) {
//   const [selectName, setSelectName] = useState("");
//   const [rowsPerPage, setRowsPerPage] = useState(20);
//   const [page, setPage] = useState(1);
//   const [token, setToken] = useState("");

//   const [filteredData, setFilteredOrders] = useState<AdminOrdersTableData[]>(
//     []
//   );

//   const [search, setSearch] = useState<string>("");
//   const [payment_status, setPayment_status] = useState<string>("");
//   const [challan_status, setChallan_status] = useState<string>("");

//   const [queryParams, setQueryParams] = useState<OrderQueryParams>({
//     service_cost: 0,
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

//   const [selectedDateRange, setSelectedDateRange] = useState<{
//     start: DateValue;
//     end: DateValue;
//   } | null>(null);

//   console.log("selectedDateRange =====>>>>", selectedDateRange);
//   const [pagination, setPagination] = useState({
//     pageIndex: 1, // initial page index
//     pageSize: 10, // default page size
//   });

//   // ***************calling hook to fetch orders***********************

//   const {
//     isFetched: is_orders_fetched,
//     data: orders_state,
//     error: orders_state_error,
//     isLoading: orders_state_loading,
//     isFetching: orders_state_fetching,
//     refetch: refetch_orders,
//   } = useAdminOrders(
//     token,
//     queryParams
//   );
//   useEffect(() => {
//     const accessToken = Cookies.get("access");
//     // console.log("order state 66666", orders_state);
//     if (accessToken) {
//       setToken(accessToken);
//       // console.log("access token-->>", accessToken);
//     }
//   }, []);

//   const onRowsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     let rowsPerPage = Number(e.target.value);
//     setRowsPerPage(rowsPerPage);
//     setPage(1);
//     refetch_orders();
//   };

//   const columns = [
//     {
//       header: "SL No",
//       accessorFn: (_: AdminOrderTableData, i: number) =>
//         (page - 1) * rowsPerPage + i + 1,
//     },

//     {
//       header: "Recipient",
//       accessorKey: "recipient",
//     },
//     {
//       header: "Order ID",
//       accessorKey: "order_id",
//       accessorFn: (row: any) =>
//         `${lang == "bn" ? e_to_b(`${row.order_id}`) : row.order_id}`,
//     },
//     {
//       header: "Weight",
//       accessorKey: "weight",
//       accessorFn: (row: any) =>
//         `${lang == "bn" ? e_to_b(`${row.weight}`) : row.weight}`,
//     },
//     {
//       header: "Service Name",
//       accessorKey: "service_name",
//       accessorFn: (row: any) =>
//         `${lang == "bn" ? e_to_b(`${row.service_name}`) : row.service_name}`,
//     },

//     {
//       header: "Cost",
//       accessorKey: "cost",
//       accessorFn: (row: any) =>
//         `${lang == "bn" ? e_to_b(`${row.cost}`) : row.cost}`,
//     },

//     {
//       header: "Status",
//       accessorKey: "status",
//       accessorFn: (row: any) =>
//         `${lang == "bn" ? e_to_b(`${row.status}`) : row.status}`,
//     },
//     {
//       header: "Barcode",
//       accessorKey: "barcode",
//     },
//     {
//       header: "Tracking Number",
//       accessorKey: "tracking_number",
//     },

//     {
//       header: "Created At",
//       accessorKey: "created_at",
//       accessorFn: (row: any) => `${convertToReadableDate(row.created_at)}`,
//     },
//     {
//       header: "Updated At",
//       accessorKey: "updated_at",
//       accessorFn: (row: any) => `${convertToReadableDate(row.updated_at)}`,
//     },
//   ];

//   const setCurrentPage = (page_number: number) => {
//     setPage(page_number);
//     refetch_orders();
//   };

//   const table = useReactTable({
//     data: filteredData || [],
//     columns,
//     getCoreRowModel: getCoreRowModel(),
//     manualPagination: true,
//     getPaginationRowModel: getPaginationRowModel(),
//     getFilteredRowModel: getFilteredRowModel(),
//     onPaginationChange: setPagination,
//     state: {
//       pagination,
//     },
//   });

//   const handlePrint = () => {
//     window.print();
//   };

//   const convertToReadableDate = (dateString: string): string => {
//     const date = new Date(dateString);
//     const day = date.getDate();
//     const month = date.getMonth() + 1; // Months are zero-based
//     const year = date.getFullYear();
//     const hours = date.getHours();
//     const minutes = date.getMinutes();
//     const ampm = hours >= 12 ? "PM" : "AM";
//     const formattedHours = hours % 12 || 12; // Convert to 12-hour format
//     const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;

//     return `${day}/${month}/${year} ${formattedHours}:${formattedMinutes} ${ampm}`;
//   };

//   const shouldShowPagination =
//     !orders_state_loading && orders_state?.data && orders_state.data.length > 0;

//   // search functionality
//   useEffect(() => {
//     if (orders_state?.data) {
//       setFilteredOrders(
//         orders_state?.data?.filter((order) => {
//           const matchesServiceName = selectName
//             ? order.service_name === selectName
//             : true;
//           const matchesSearch = search
//             ? order.recipient.toLowerCase().includes(search.toLowerCase())
//             : true;
//           return matchesServiceName && matchesSearch;
//         })
//       );
//     }
//   }, [orders_state, selectName, search]);

//   if (orders_state_loading || orders_state_fetching) {
//     return (
//       <div className="flex justify-center items-center">
//         <Spinner />
//       </div>
//     );
//   }

//   return (
//     <div className="p-2" style={{ color: "black" }}>
//       {!orders_state_loading && (
//         <>
//           <div className="mt-4">
//             <div>
//               <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 p-4 rounded bg-default-200 dark:bg-gray-100">
//                 {/* Date Range Picker - stacked in mobile, inline in desktop */}

//                 <div className="flex flex-col md:flex-row md:gap-4 gap-2">
//                   <div className=" max-w-xl flex flex-row gap-4">
//                     <DateRangePicker
//                       hideTimeZone
//                       aria-label="Select date range"
//                       // defaultValue={{
//                       //   start: parseZonedDateTime("2024-04-01T00:45[America/Los_Angeles]"),
//                       //   end: parseZonedDateTime("2024-04-08T11:15[America/Los_Angeles]"),
//                       // }}

//                       onChange={(range: any) => {
//                         if (range && range.start && range.end) {
//                           const start = range.start
//                             .toDate()
//                             .toISOString()
//                             .split("T")[0];
//                           const end = range.end
//                             .toDate()
//                             .toISOString()
//                             .split("T")[0];
//                           setSelectedDateRange({ start, end });
//                           // console.log({ start, end });
//                         }
//                       }}
//                     />
//                   </div>

//                   {/* Search Input - always on top in mobile */}
//                   <Input
//                     className="md:w-96 w-full " // or w-full, w-96, etc.
//                     classNames={{
//                       base: "h-10 border-none rounded-lg bg-gray-200 dark:bg-default-600 pl-5rem md:pl-0 hover:outline hover:outline-primary-300",
//                       mainWrapper: "h-full",
//                       input: "text-small",
//                       inputWrapper: "h-full font-normal text-default-500",
//                     }}
//                     placeholder="Type to search..."
//                     size="sm"
//                     startContent={<IoIosSearch size={18} />}
//                     type="search"
//                     aria-label="Search Orders"
//                     value={search}
//                     onChange={(e) => setSearch(e.target.value)}
//                   />
//                 </div>
//                 {/* Filters & Print Button - stacked in mobile, inline in desktop */}
//                 <div className="flex md:flex-row flex-wrap gap-3">
//                   <Select
//                     className=" md:w-36 w-24"
//                     value={selectName}
//                     onChange={(e) => setSelectName(e.target.value)}
//                     placeholder="Sort by key"
//                     aria-label="Filter by Type"
//                   >
//                     {items.map((item) => (
//                       <SelectItem
//                         className="text-postDark bg-white"
//                         key={item.key}
//                       // value={item.key}
//                       >
//                         {item.label}
//                       </SelectItem>
//                     ))}
//                   </Select>

//                   <Select
//                     placeholder="Status"
//                     className="w-24 md:w-28"
//                     aria-label="Filter by Payment Status"
//                   >
//                     {statusOptions.map((status) => (
//                       <SelectItem
//                         className="text-postDark bg-white"
//                         key={status.id}
//                       >
//                         {status.status}
//                       </SelectItem>
//                     ))}
//                   </Select>

//                   <Select
//                     placeholder="Challan Status"
//                     onChange={(e) => setChallan_status(e.target.value)}
//                     className="w-24 md:w-28"
//                     aria-label="Filter by Challan Status"
//                   >
//                     {statusOptions.map((status) => (
//                       <SelectItem
//                         className="text-postDark bg-white"
//                         key={status.id}
//                       >
//                         {status.status}
//                       </SelectItem>
//                     ))}
//                   </Select>

//                   <Select
//                     onChange={(e) => setPayment_status(e.target.value)}
//                     placeholder="Payment Status"
//                     aria-label="Filter by Payment Status"
//                     className="w-24 md:w-28"
//                   >
//                     {statusOptions.map((status) => (
//                       <SelectItem
//                         className="text-postDark bg-white"
//                         key={status.id}
//                       >
//                         {status.status}
//                       </SelectItem>
//                     ))}
//                   </Select>
//                 </div>
//               </div>

//               <div className="flex justify-between items-center mt-2 flex-wrap text-small text-default-400">
//                 <span className="w-1/2 sm:w-auto">
//                   Total: {orders_state?.pagination?.total} Orders
//                 </span>

//                 <div className="w-1/2 sm:w-auto flex justify-end items-center">
//                   <div
//                     onClick={handlePrint}
//                     role="button"
//                     tabIndex={0}
//                     onKeyDown={(e) => e.key === "Enter" && handlePrint()}
//                     aria-label="Print Orders"
//                     className="w-10 md:w-auto justify-center flex items-center gap-2 px-2 py-1 rounded-md text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800 cursor-pointer"
//                   >
//                     <MdPrint className="text-xl" />
//                   </div>
//                   <label className="flex ">
//                     <span className="hidden md:block">Rows per page:</span>

//                     <select
//                       key={rowsPerPage}
//                       aria-label="Rows per page"
//                       className="md:ml-1 ml- bg-transparent outline-none text-default-400"
//                       onChange={onRowsPerPageChange}
//                       value={rowsPerPage}
//                     >
//                       {[2, 5, 10, 20, 30, 40, 50, 80].map((size) => (
//                         <option key={size} value={size}>
//                           {size}
//                         </option>
//                       ))}
//                     </select>
//                   </label>
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div className="overflow-x-auto mt-4 dark:bg-default-200">
//             <table className="md:w-full w-auto table-auto text-sm">
//               <thead className=" dark:gray-200 border border-gray-300 ">
//                 {table.getHeaderGroups().map((headerGroup) => (
//                   <tr key={headerGroup.id}>
//                     {headerGroup.headers.map((header) => (
//                       <th
//                         key={header.id}
//                         style={{
//                           backgroundColor: "#e0e0e0e1",
//                           border: "1px solid #ccc",
//                           padding: "8px",
//                         }}
//                       >
//                         {flexRender(
//                           header.column.columnDef.header,
//                           header.getContext()
//                         )}
//                       </th>
//                     ))}
//                   </tr>
//                 ))}
//               </thead>

//               <tbody>
//                 {orders_state_loading || orders_state_fetching ? (
//                   <tr>
//                     <td colSpan={columns.length} className="text-center py-8">
//                       <div className="flex justify-center items-center h-32">
//                         <Spinner label="Loading..." color="primary" />
//                       </div>
//                     </td>
//                   </tr>
//                 ) : table.getRowModel().rows.length > 0 ? (
//                   table.getRowModel().rows.map((row) => (
//                     <tr key={row.id}>
//                       {row.getVisibleCells().map((cell) => (
//                         <td
//                           key={cell.id}
//                           className="border border-gray-300 px-2 dark:text-default-500 hover:bg-primary-50 dark:hover:bg-primary-900 transition-colors"
//                         >
//                           {flexRender(
//                             cell.column.columnDef.cell,
//                             cell.getContext()
//                           )}
//                         </td>
//                       ))}
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td
//                       colSpan={columns.length}
//                       className="text-center py-8 text-gray-500 dark:text-default-500"
//                     >
//                       There is no data found
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>

//           {shouldShowPagination && (
//             <div className="py-2 px-2 flex flex-col sm:flex-row justify-center sm:justify-between items-center gap-2 ">
//               <span className="hidden sm:block w-[30%] "></span>

//               <Pagination
//                 isCompact
//                 showControls
//                 showShadow
//                 color="primary"
//                 onChange={(page: number) => setCurrentPage(page)}
//                 page={orders_state?.pagination?.current_page || 1}
//                 total={
//                   orders_state?.pagination?.total
//                     ? Math.ceil(orders_state?.pagination?.total / rowsPerPage)
//                     : 2
//                 }
//                 className="overflow-x-visible "
//                 aria-label="Pagination Navigation"
//               />
//               <div className="hidden sm:flex w-[30%] justify-end gap-2"></div>
//             </div>
//           )}
//         </>
//       )}
//     </div>
//   );
// }
