"use client";

import React, { useState } from "react";
import { OrderQueryParams } from "@/lib/store/order/types";
import Cookies from "js-cookie";
import { useAdminUsers } from "@/lib/hooks/admin/useFetchAdminUsers";
import { AdminUserData } from "@/lib/store/admin/types";
import BPOTable from "./BPOFormatTable";

const BPOUserTableData = () => {
  let access = Cookies.get("access") || "";
  // console.log("access from user ==>>", access);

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
    isFetched: is_Users_fetched,
    data: users_data,
    error: Users_state_error,
    isLoading: users_state_loading,
    isFetching: user_state_fetching,
    refetch: refetch_users,
  } = useAdminUsers(access, queryParams);

    const shouldShowPagination = !users_state_loading && Array.isArray(users_data?.data) && users_data.data.length > 0;

     console.log("users data ==>>", users_data);
     let initial_User: AdminUserData[] = [];

     // const users = users_data?.data ? users_data.data : initial_User;
        const users = (users_data?.data || initial_User).map((item, index) => ({ ...item, sl: (queryParams.page - 1) * queryParams.per_page + index + 1,}));

    const total = users_data?.pagination?.total || 0;

  const handlePageChange = (page: number) =>
    setQueryParams((prev) => ({ ...prev, page }));

  const handlePerPageChange = (val: number) =>
    setQueryParams((prev) => ({ ...prev, per_page: val }));

  const setFilter = (key: string, value: string | number) =>
    setQueryParams((prev) => ({ ...prev, [key]: value, page: 1 }));

  
    const columns = [
      {
        name: "SL", uid: "sl",
      },
      {
        name: "Name", uid: "name",
      },
  
      {
        name: "Email",  uid: "email",
      },
      {
        name: "Phone", uid: "phone",
      },
      {
        name: "Nid front page",uid: "nid_front_page",
      },
      {
        name: "Nid back page", uid: "nid_back_page",
      },
      {
        name: "User Type", uid: "user_type",
      },
      {
        name: "User Role", uid: "user_role",
      },
  
      {
        name: "Email verified", uid: "email_verified",
      },
      {
        name: "Phone verified", uid: "phone_verified",
      },
      {
        name: "Language", uid: "language",
      },
      {
        name: "Status Active",uid: "status_active",
      },
      {
        name: "IsDelete",uid: "is_delete",
      },
      {
        name: "Created At",uid: "created_at",
      },
      {
        name: "Updated At",uid: "updated_at",
      },
    ];
  

  return (

    <BPOTable
      columns={columns}
      headerTitle={"All Users Data"}
      headerSubTitle={"users"}
      data={users || []}
      total={total}
      isLoading={users_state_loading}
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

export default BPOUserTableData;
