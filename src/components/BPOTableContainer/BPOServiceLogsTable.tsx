"use client";

import React, { useState } from "react";
import BPOTable from "./BPOFormatTable";
import {OrderQueryParams } from "@/lib/store/order/types";
import Cookies from "js-cookie";
import { AdminServiceLogsData } from "@/lib/store/admin/types";
import { useAdminServiceLogs } from "@/lib/hooks/admin/useFetchAdminServiceLogs";

const BPOServiceLogsTableData = () => {

    let access = Cookies.get("access") || "";
    // console.log("access from order ==>>", access);
    
    const [queryParams, setQueryParams] = useState<OrderQueryParams>({
        service_cost: "0",
        weight: "0",
        form_date: "",
        to_date: "",
        recipient: "",
        order_id: "",
        service_name: "",
        tracking_number: "",
        barcode: "",
        status: "",
        page: 1,
        per_page: 20,
        asc: "",
        desc: "",
        challan_status: "",
        payment_status: "",
        search: "",
    });

    const {
        isFetched: is_logs_fetched,
        data: logs_state,
        error: logs_state_error,
        isLoading: logs_state_loading,
        isFetching: logs_state_fetching,
        refetch: refetch_logs,
    } = useAdminServiceLogs(
        access,
        queryParams
    );

        let initial_logs: AdminServiceLogsData[] = [];

        // const logs = logs_state?.data ? logs_state.data : initial_logs;
          console.log("Print logs state ==>>", logs_state);
        const logs = (logs_state?.data || initial_logs).map((item, index) => ({ ...item, sl: (queryParams.page - 1) * queryParams.per_page + index + 1,}));

    const shouldShowPagination = !logs_state_loading &&  Array.isArray(logs_state?.data) &&  logs_state.data.length > 0;

    const total = logs_state?.pagination?.total || 0;
    
    const handlePageChange = (page: number) =>
        setQueryParams((prev) => ({ ...prev, page }));


    const handlePerPageChange = (val: number) =>
        setQueryParams((prev) => ({ ...prev, per_page: val }));


    const setFilter = (key: string, value: string | number) =>
        setQueryParams((prev) => ({ ...prev, [key]: value, page: 1 }));
   
   
    const columns = [
       {
         name: "Log_Id",
         uid: "id",
       },
       {
         name: "Request Data",
         uid: "request_data",
       },
       {
         name: "Response Data ",
         uid: "response_data",
       },

       {
         name: "Date",
         uid: "date",
       },
       {
         name: "Time",
         uid: "time",
       },
       {
         name: "Created by",
         uid: "created_by",
       },
       {
         name: "Tracking Number",
         uid: "tracking_number",
       },
       {
         name: "Created At",
         uid: "created_at",
       },
       {
         name: "Updated At",
         uid: "updated_at",
       },
     ];
   

 
    return (
        
          <BPOTable
              columns={columns}
              headerTitle={"All service Logs "}
              headerSubTitle={"logs"}
              data={logs || []}
              total={total}
              isLoading={logs_state_loading}
              queryParams={queryParams}
              shouldShowPagination={shouldShowPagination}
              handlePageChange={handlePageChange}
              handlePerPageChange={handlePerPageChange}
              setFilter={setFilter}
              dateRangeFields={[
                {
                  key: "created_at",
                  label: "Created At",
                  queryKeyStart: "form_date",
                  queryKeyEnd: "to_date",
                },
              ]}
              searchFields={[
                { key: "recipient", placeholder: "Search Recipient / Order" },
              ]}
              filters={[
                {
                  key: "status",
                  label: "Booking Status",
                  options: [
                    { label: "All", value: "" },
                    { label: "Pending", value: "Pending" },
                    { label: "Booked", value: "Booked" },
                    { label: "Failed", value: "Failed" },
                  ],
                },
                {
                  key: "payment_status",
                  label: "Payment Status",
                  options: [
                    { label: "All", value: "" },
                    { label: "Paid", value: "Paid" },
                    { label: "Unpaid", value: "Unpaid" },
                  ],
                },
              ]}
            />
    );
};

export default BPOServiceLogsTableData;
