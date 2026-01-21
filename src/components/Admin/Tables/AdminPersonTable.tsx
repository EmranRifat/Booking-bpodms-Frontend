// "use client";
// import React, { useEffect, useState } from "react";
// import { DateRangePicker, Pagination, Spinner } from "@heroui/react";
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
// import { AdminPersonData } from "@/lib/store/admin/types";
// import { Locale } from "@/dictionaries/dictionaty";
// import { MdPrint } from "react-icons/md";
// import Cookies from "js-cookie";
// import { useAdminPersons } from "@/lib/hooks/admin/useFetchAdminPersons";
// import { DateValue } from "@internationalized/date";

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

// export default function AdminPersonTable({ lang }: { lang: Locale }) {
//   const [selectName, setSelectName] = useState("");
//   const [rowsPerPage, setRowsPerPage] = useState(20);
//   const [page, setPage] = useState(1);
//   const [token, setToken] = useState("");
//   const [filteredData, setFilteredPersons] = useState<AdminPersonData[]>([]);
//   const [search, setSearch] = useState<string>(" ");
//   const [person_status, setPost_status] = useState<string>("");
//   const [challan_status, setChallan_status] = useState<string>("");
//   const [selectedDateRange, setSelectedDateRange] = useState<{
//     start: DateValue;
//     end: DateValue;
//   } | null>(null);

//   console.log("selectedDateRange", selectedDateRange);
//   // console.log("search", search);
//   useEffect(() => {
//     setToken(Cookies.get("access") || "");
//   }, []);

//   const {
//     isFetched: is_person_fetched,
//     data: persons_data,
//     error: person_state_error,
//     isLoading: person_state_loading,
//     isFetching: person_state_fetching,
//     refetch: refetch_persons,
//   } = useAdminPersons(
//     token,
//     rowsPerPage,
//     page,
//     search,
//     person_status,
//     challan_status
//   );

//   useEffect(() => {
//     const accessToken = Cookies.get("access");
//     if (accessToken) {
//       setToken(accessToken);
//       // console.log("access token-->>", accessToken);
//     }
//   }, []);

//   const shouldShowPagination =
//     !person_state_loading && persons_data?.data && persons_data.data.length > 0;

//   const onRowsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     const rowsPerPage = Number(e.target.value);
//     setRowsPerPage(rowsPerPage);
//     setPage(1);
//     refetch_persons();
//   };

//   const columns: ColumnDef<AdminPersonData>[] = [
//     { header: "Person ID", accessorKey: "id" },
//     { header: "Name", accessorKey: "name" },
//     { header: "Title", accessorKey: "title" },
//     { header: "District", accessorKey: "district" },
//     { header: "Address", accessorKey: "address" },
//     { header: "Address type", accessorKey: "address_type" },
//     { header: "Email Address", accessorKey: "email" },
//     { header: "Division", accessorKey: "division" },
//     { header: "Police station", accessorKey: "police_station" },
//     { header: "Post_office", accessorKey: "post_office" },
//     { header: "Country", accessorKey: "country" },
//     { header: "Phone_number", accessorKey: "phone" },
//     { header: "Created At", accessorKey: "created_at" },
//     { header: "Updated At", accessorKey: "updated_at" },
//   ];

//   const setCurrentPage = (page_number: number) => {
//     setPage(page_number);
//     refetch_persons();
//   };

//   const table = useReactTable({
//     data: filteredData || [],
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

//   useEffect(() => {
//     if (persons_data?.data) {
//       setFilteredPersons(
//         persons_data?.data?.filter((person) => {
//           const matchesPersonName = selectName
//             ? person.name === selectName
//             : true;
//           const matchesSearch = search
//             ? person.name.toLowerCase().includes(search.toLowerCase().trim())
//             : true;
//           return matchesPersonName && matchesSearch;
//         })
//       );
//     }
//   }, [persons_data, selectName, search]);

//   if (person_state_loading || person_state_fetching) {
//     return (
//       <div className="flex justify-center items-center">
//         <Spinner />
//       </div>
//     );
//   }

//   return (
//     <div className="p-2" style={{ color: "black" }}>
//       {/* {person_state_loading && (
//         <div className="flex justify-center items-center">
//           <Button color="primary" isLoading>
//             Loading...
//           </Button>
//         </div>
//       )} */}
//       {!person_state_loading && (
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

//                 <div className="flex flex-col md:flex-row gap-3">
//                   <div className=" max-w-xl ">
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

//                   <div className="flex gap-3 btn:sm">
//                     <Select
//                       className="flex md:flex-row flex-wrap gap-3 md:w-36"
//                       value={selectName}
//                       onChange={(e) => setSelectName(e.target.value)}
//                       placeholder="Short by key"
//                       aria-label="Filter by Type"
//                     >
//                       {items.map((item) => (
//                         <SelectItem
//                           className="text-postDark bg-white"
//                           key={item.key}
//                         // value={item.key}
//                         >
//                           {item.label}
//                         </SelectItem>
//                       ))}
//                     </Select>

//                     <div
//                       onClick={handlePrint}
//                       role="button"
//                       tabIndex={0}
//                       onKeyDown={(e) => e.key === "Enter" && handlePrint()}
//                       aria-label="Print Orders"
//                       className="w-10 md:w-auto justify-center flex items-center gap-2 px-2 py-1 rounded-md text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-800 cursor-pointer"
//                     >
//                       <MdPrint className="text-xl" />
//                       {/* <span className="hidden md:inline">Print</span> */}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//               <div className="flex justify-between items-center mt-2 flex-wrap text-small text-default-400">
//                 <span className="w-1/2 sm:w-auto">
//                   Total: {persons_data?.pagination?.total} Customers{" "}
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
//                               backgroundColor: "#e0e0e0e1",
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
//                           className="text-center py-8 text-default-500 dark:text-default-400"
//                         >
//                           There is no data found
//                         </td>
//                       </tr>
//                     )}
//                   </tbody>
//                 </table>
//               </div>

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
//                       persons_data?.pagination?.total
//                         ? Math.ceil(
//                           persons_data?.pagination?.total / rowsPerPage
//                         )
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
