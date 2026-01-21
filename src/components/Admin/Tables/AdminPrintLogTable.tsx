// "use client";
// import React, { useEffect, useState, useRef } from "react";
// import { Pagination, Spinner } from "@heroui/react";
// import { Button, Input, Select, SelectItem } from "@heroui/react";
// import {
//   flexRender,
//   getCoreRowModel,
//   getPaginationRowModel,
//   getFilteredRowModel,
//   useReactTable,
//   ColumnDef,
// } from "@tanstack/react-table";
// import { IoIosSearch } from "react-icons/io";
// import { AdminLogsData, AdminUserData } from "@/lib/store/admin/types";
// import { Locale } from "@/dictionaries/dictionaty";
// import { MdPrint } from "react-icons/md";
// import Cookies from "js-cookie";
// import { useAdminLogs } from "@/lib/hooks/admin/useFetchAdminPrintLogs";

// const statusOptions: { status: string; id: number }[] = [
//   { status: "All", id: 1 },
//   { status: "Pending", id: 2 },
//   { status: "Success", id: 3 },
//   { status: "Failed", id: 4 },
// ];

// const items = [
//   { key: "letter", label: "Letter" },
//   { key: "parcel", label: "Parcel" },
//   { key: "document", label: "Document" },
//   { key: "speed_post", label: "Speed Post" },
//   { key: "digital_commerce", label: "Digital commerce" },
//   { key: "paper_book", label: "Paper Book" },
//   { key: "ems_dakmashul", label: "ems dakmashul" },
//   { key: "international_air_parcel_postage", label: "international Parcel" },
// ];

// export default function AdminPrintLogTable({ lang }: { lang: Locale }) {
//   const [selectName, setSelectName] = useState("");
//   const [rowsPerPage, setRowsPerPage] = useState(20);
//   const [page, setPage] = useState(1);
//   const [token, setToken] = useState("");

//   const [filteredData, setFilteredLogs] = useState<AdminLogsData[]>([]);

//   const [search, setSearch] = useState<string>("");
//   const [post_status, setPost_status] = useState<string>("");
//   const [challan_status, setChallan_status] = useState<string>("");

//   const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

//   useEffect(() => {
//     setToken(Cookies.get("access") || "");
//   }, []);

//   const {
//     isFetched: is_Logs_fetched,
//     data: logs_data,
//     error: logs_state_error,
//     isLoading: logs_state_loading,
//     isFetching: logs_state_fetching,
//     refetch: refetch_users,
//   } = useAdminLogs(
//     token,
//     rowsPerPage,
//     page,
//     search,
//     post_status,
//     challan_status
//   );

//   console.log("printLog", logs_data);
//   useEffect(() => {
//     if (logs_data) {
//       setFilteredLogs(logs_data.data);
//     }
//   }, [logs_data]);

//   const shouldShowPagination =
//     !logs_state_loading && logs_data?.data && logs_data.data.length > 0;

//   const onRowsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     const rowsPerPage = Number(e.target.value);
//     setRowsPerPage(rowsPerPage);
//     setPage(1);
//     refetch_users();
//   };

//   const columns: ColumnDef<AdminLogsData>[] = [
//     {
//       header: "Log Id",
//       accessorKey: "id",
//     },
//     {
//       header: "Customer Name",
//       accessorKey: "custname",
//     },
//     {
//       header: "Customer Address",
//       accessorKey: "custaddress",
//     },
//     {
//       header: "Phone",
//       accessorKey: "custphone",
//     },
//     {
//       header: "Order Id",
//       accessorKey: "orderid",
//     },
//     {
//       header: "Barcode",
//       accessorKey: "barcode",
//     },
//     {
//       header: "Cash",
//       accessorKey: "cash",
//     },
//     {
//       header: "Mashul",
//       accessorKey: "mashul",
//     },
//     {
//       header: "Created by",
//       accessorKey: "created_by",
//     },
//     {
//       header: "Tracking number",
//       accessorKey: "tracking_number",
//     },
//     {
//       header: "Created At",
//       accessorKey: "created_at",
//     },
//     {
//       header: "Updated At",
//       accessorKey: "updated_at",
//     },
//   ];

//   const setCurrentPage = (page_number: number) => {
//     setPage(page_number);
//     refetch_users();
//   };

//   const table = useReactTable({
//     data: filteredData,
//     columns,
//     getCoreRowModel: getCoreRowModel(),
//     manualPagination: true,
//     getPaginationRowModel: getPaginationRowModel(),
//     getFilteredRowModel: getFilteredRowModel(),
//     state: {
//       pagination: {
//         pageIndex: page - 1,
//         pageSize: rowsPerPage,
//       },
//     },
//   });

//   const handlePrint = () => {
//     window.print();
//   };

//   const convertToReadableDate = (dateString: string): string => {
//     const date = new Date(dateString);
//     const day = date.getDate();
//     const month = date.getMonth() + 1;
//     const year = date.getFullYear();
//     const hours = date.getHours();
//     const minutes = date.getMinutes();
//     const ampm = hours >= 12 ? "PM" : "AM";
//     const formattedHours = hours % 12 || 12;
//     const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;

//     return `${day}/${month}/${year} ${formattedHours}:${formattedMinutes} ${ampm}`;
//   };

//   // Debounced search handler
//   const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const value = e.target.value;
//     setSearch(value);

//     if (debounceTimeout.current) {
//       clearTimeout(debounceTimeout.current);
//     }

//     debounceTimeout.current = setTimeout(() => {
//       setPage(1);
//       refetch_users();
//     }, 300); // Adjust the debounce delay as needed
//   };

//   if (logs_state_loading || logs_state_fetching) {
//     return (
//       <div className="flex justify-center items-center">
//         <Spinner />
//       </div>
//     );
//   }

//   return (
//     <div className="p-2" style={{ color: "black" }}>
//       {!logs_state_loading && (
//         <>
//           <div className="py-2">
//             <div>
//               <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 p-4  rounded bg-default-200 dark:bg-gray-100">
//                 <Input
//                   classNames={{
//                     base: "w-full md:w-2/4 h-10 border-none rounded-lg bg-gray-200 dark:bg-default-600 pl-5rem md:pl-0 hover:outline hover:outline-primary-300",
//                     mainWrapper: "h-full",
//                     input: "text-small",
//                     inputWrapper: "h-full font-normal text-default-500",
//                   }}
//                   placeholder="Type to search..."
//                   size="sm"
//                   startContent={<IoIosSearch size={18} />}
//                   type="search"
//                   aria-label="Search Orders"
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                 />

//                 <div className="flex gap-3 btn:sm">
//                   <Select
//                     className="flex md:flex-row flex-wrap gap-3  md:w-36"
//                     value={selectName}
//                     onChange={(e) => setSelectName(e.target.value)}
//                     placeholder="Short by key"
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

//                   <div
//                     onClick={handlePrint}
//                     role="button"
//                     tabIndex={0}
//                     onKeyDown={(e) => e.key === "Enter" && handlePrint()}
//                     aria-label="Print Orders"
//                     className="w-10 md:w-auto justify-center flex items-center gap-2 px-2 py-1 rounded-md text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800 cursor-pointer"
//                   >
//                     <MdPrint className="text-xl" />
//                     {/* <span className="hidden md:inline">Print</span> */}
//                   </div>
//                 </div>
//               </div>

//               <div className="flex justify-between items-center mt-2 flex-wrap text-small text-default-400">
//                 <span className="w-1/2 sm:w-auto">
//                   Total: {logs_data?.pagination?.total} posts{" "}
//                 </span>

//                 <label className="w-1/2 sm:w-auto flex justify-end items-center">
//                   Rows per page:
//                   <select
//                     key={rowsPerPage}
//                     aria-label="Rows per page"
//                     className="ml-1 bg-transparent outline-none text-default-400"
//                     onChange={onRowsPerPageChange}
//                     value={rowsPerPage}
//                   >
//                     {[2, 5, 10, 20, 30, 40, 50, 80].map((size) => (
//                       <option key={size} value={size}>
//                         {size}
//                       </option>
//                     ))}
//                   </select>
//                 </label>
//               </div>

//               <div className="overflow-x-auto mt-4 w-full dark:bg-default-200">
//                 <table className="md:w-full w-auto table-auto text-sm">
//                   <thead className=" dark:gray-200 border border-gray-300 ">
//                     {table.getHeaderGroups().map((headerGroup) => (
//                       <tr key={headerGroup.id}>
//                         {headerGroup.headers.map((header) => (
//                           <th
//                             key={header.id}
//                             style={{
//                               backgroundColor: "#f0f0f0",
//                               border: "1px solid #ccc",
//                               padding: "8px",
//                             }}
//                             className="bg-gray-200 border border-gray-300"
//                           >
//                             {flexRender(
//                               header.column.columnDef.header,
//                               header.getContext()
//                             )}
//                           </th>
//                         ))}
//                       </tr>
//                     ))}
//                   </thead>

//                   {/* Table Body */}
//                   <tbody>
//                     {table.getRowModel().rows.length > 0 ? (
//                       table.getRowModel().rows.map((row) => (
//                         <tr key={row.id}>
//                           {row.getVisibleCells().map((cell) => (
//                             <td
//                               key={cell.id}
//                               className="border border-gray-300 px-2 dark:text-default-500 hover:bg-primary-50 dark:hover:bg-primary-900 transition-colors"
//                             >
//                               {flexRender(
//                                 cell.column.columnDef.cell,
//                                 cell.getContext()
//                               )}
//                             </td>
//                           ))}
//                         </tr>
//                       ))
//                     ) : (
//                       <tr>
//                         <td
//                           colSpan={columns.length}
//                           className="text-center py-8 text-postDark dark:text-white"
//                         >
//                           There is no data found
//                         </td>
//                       </tr>
//                     )}
//                   </tbody>
//                 </table>
//               </div>

//               {/* Pagination */}
//               {shouldShowPagination && (
//                 <div className="py-2 px-2 flex flex-col sm:flex-row justify-center sm:justify-between items-center gap-2 ">
//                   <span className="hidden sm:block w-[30%] "></span>
//                   <Pagination
//                     isCompact
//                     showControls
//                     showShadow
//                     color="primary"
//                     onChange={(page: number) => setCurrentPage(page)}
//                     page={page}
//                     total={
//                       logs_data?.pagination?.total
//                         ? Math.ceil(logs_data?.pagination?.total / rowsPerPage)
//                         : 2
//                     }
//                     className="overflow-x-visible"
//                     aria-label="Pagination Navigation"
//                   />
//                   <div className="hidden sm:flex w-[30%] justify-end gap-2"></div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </>
//       )}
//     </div>
//   );
// }
