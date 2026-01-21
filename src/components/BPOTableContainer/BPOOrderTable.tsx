"use client";

import React, { useState } from "react";
import BPOTable from "./BPOFormatTable";
import { AdminOrdersTableData, OrderQueryParams } from "@/lib/store/order/types";
import { useAdminOrders } from "@/lib/hooks/admin/useFetchAdminOrders";
import Cookies from "js-cookie";

const BPOOrderTableData = () => {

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
        isFetched: is_orders_fetched,
        data: orders_state,
        error: orders_state_error,
        isLoading: orders_state_loading,
        isFetching: orders_state_fetching,
        refetch: refetch_orders,
    } = useAdminOrders(
        access,
        queryParams
    );



    // console.log("Print orders state ==>>", orders_state?.data.length);



    const shouldShowPagination = !orders_state_loading && Array.isArray(orders_state?.data) && orders_state.data.length > 0;

    let initial_orders: AdminOrdersTableData[] = [];

        // const orders = orders_state?.data ? orders_state.data : initial_orders;

    const orders = (orders_state?.data || initial_orders).map((item, index) => ({ ...item, sl: (queryParams.page - 1) * queryParams.per_page + index + 1,}));


    const total = orders_state?.pagination?.total || 0;
    
    const handlePageChange = (page: number) =>
        setQueryParams((prev) => ({ ...prev, page }));


    const handlePerPageChange = (val: number) =>
        setQueryParams((prev) => ({ ...prev, per_page: val }));


    const setFilter = (key: string, value: string | number) =>
        setQueryParams((prev) => ({ ...prev, [key]: value, page: 1 }));

    
    const columns = [
        {name: "SL", uid: "sl"},
        { name: "Recipient", uid: "recipient" },
        { name: "Order ID", uid: "order_id" },
        { name: "Weight", uid: "weight" },
        { name: "Service Name", uid: "service_name" },
        { name: "Cost", uid: "service_cost" },
        { name: "Status", uid: "status" },
        { name: "Barcode", uid: "barcode" },
        { name: "Tracking Number", uid: "tracking_number" },
        { name: "Created At", uid: "created_at" },
    ];


    return (
        
        <BPOTable
            columns={columns}
            headerTitle={"All Orders Data"}
            headerSubTitle={"orders"}
            data={orders || []}
            total={total}
            isLoading={orders_state_loading}
            shouldShowPagination={shouldShowPagination}
            queryParams={queryParams}
            handlePageChange={handlePageChange}
            handlePerPageChange={handlePerPageChange}
            setFilter={setFilter}
            dateRangeFields={[
                {
                    key: "created_at",
                    label: "Created At",
                    queryKeyStart: "form_date",
                    queryKeyEnd: "to_date",
                }]}
         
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
                }
            ]}
        />
    );
};

export default BPOOrderTableData;
