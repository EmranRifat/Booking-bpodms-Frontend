"use client";

import React, { useState } from "react";
import { OrderQueryParams } from "@/lib/store/order/types";
import Cookies from "js-cookie";
import { useAdminUsers } from "@/lib/hooks/admin/useFetchAdminUsers";
import { AdminPaymentData, AdminUserData } from "@/lib/store/admin/types";
import BPOTable from "./BPOFormatTable";
import { useAdminPayments } from "@/lib/hooks/admin/useFetchAdminPayments";

const BPOPaymentTableData = () => {
  let access = Cookies.get("access") || "";
  console.log("access from payment ==>>", access);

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
    isFetched: is_payment_fetched,
    data: payments_data,
    error: payment_state_error,
    isLoading: payment_state_loading,
    isFetching: payment_state_fetching,
    refetch: refetch_payments,
  } = useAdminPayments(access, queryParams);

  console.log("users data ==>>", payments_data);
  




    const shouldShowPagination = !payment_state_loading && Array.isArray(payments_data?.data) && payments_data.data.length > 0;


  let initial_User: AdminPaymentData[] = [];

     // const users = payments_data?.data ? payments_data.data : initial_User;
     const payments = (payments_data?.data || initial_User).map((item, index) => ({ ...item, sl: (queryParams.page - 1) * queryParams.per_page + index + 1,}));

    const total = payments_data?.pagination?.total || 0;

  const handlePageChange = (page: number) =>
    setQueryParams((prev) => ({ ...prev, page }));

  const handlePerPageChange = (val: number) =>
    setQueryParams((prev) => ({ ...prev, per_page: val }));

  const setFilter = (key: string, value: string | number) =>
    setQueryParams((prev) => ({ ...prev, [key]: value, page: 1 }));

  
    const columns = [
      {
        name : "SL",
        uid: "sl",
      },
       
       {
         name: "User ID",
         uid: "user_id",
         
       },
       {
         name: "User Type",
         uid: "user_type",
         
       },
       {
         name: "Trnx ID",
         uid: "trnx_id",
       },
       {
         name: "Amount",
         uid: "amount",
         
       },
       {
         name: "Status",
         uid: "status",
       },
       {
         name: "Status Active",
         uid: "status_active",
        
       },
       {
         name: "Is Delete",
         uid: "is_delete",
       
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
      headerTitle={"All Payments Data"}
      headerSubTitle={"payments"}
      data={payments || []}
      total={total}
      isLoading={payment_state_loading}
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

export default BPOPaymentTableData;
