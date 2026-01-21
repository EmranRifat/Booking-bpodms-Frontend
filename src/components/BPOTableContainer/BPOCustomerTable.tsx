"use client";

import React, { useState } from "react";
import BPOTable from "./BPOFormatTable";
import { AdminOrdersTableData, OrderQueryParams } from "@/lib/store/order/types";
import { useAdminOrders } from "@/lib/hooks/admin/useFetchAdminOrders";
import Cookies from "js-cookie";
import { useAdminPersons } from "@/lib/hooks/admin/useFetchAdminPersons";
import { AdminPersonData } from "@/lib/store/admin/types";

const BPOCustomerTableData = () => {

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
        isFetched: is_customers_fetched,
        data: customers_state,
        error: customers_state_error,
        isLoading: customers_state_loading,
        isFetching: customers_state_fetching,
        refetch: refetch_customers,
    } = useAdminPersons(
        access,
        queryParams
    );

    let initial_customers: AdminPersonData[] = [];




        const shouldShowPagination = !customers_state_loading && Array.isArray(customers_state?.data) && customers_state.data.length > 0;


    
        // const customers = customers_state?.data ? customers_state.data : initial_customers;

        const customers = (customers_state?.data || initial_customers).map((item, index) => ({ ...item, sl: (queryParams.page - 1) * queryParams.per_page + index + 1,}));


    const total = customers_state?.pagination?.total || 0;
    
    const handlePageChange = (page: number) =>
        setQueryParams((prev) => ({ ...prev, page }));


    const handlePerPageChange = (val: number) =>
        setQueryParams((prev) => ({ ...prev, per_page: val }));


    const setFilter = (key: string, value: string | number) =>
        setQueryParams((prev) => ({ ...prev, [key]: value, page: 1 }));

    
   const columns = [
    //  {name: "SL", uid: "sl"},
     { name: "ID", uid: "id" },
     { name: "Name", uid: "name" },
     { name: "Title", uid: "title" },
     { name: "District", uid: "district" },
     { name: "Address", uid: "address" },
     { name: "Address Type", uid: "address_type" },
     { name: "Email Address", uid: "email" },
     { name: "Division", uid: "division" },
     { name: "Police Station", uid: "police_station" },
     { name: "Post Office", uid: "post_office" },
     { name: "Country", uid: "country" },
     { name: "Phone Number", uid: "phone" },
     { name: "Created At", uid: "created_at" },
     { name: "Updated At", uid: "updated_at" },
   ];


    return (
        
        <BPOTable
            columns={columns}
            headerTitle={"All Customers Data"}
            headerSubTitle={"customers"}
            data={customers || []}
            total={total}
            isLoading={customers_state_loading}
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

export default BPOCustomerTableData;
