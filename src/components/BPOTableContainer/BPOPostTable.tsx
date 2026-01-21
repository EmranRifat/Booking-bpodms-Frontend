"use client";

import React, { useState } from "react";
import BPOTable from "./BPOFormatTable";
import {
  AdminOrdersTableData,
  OrderQueryParams,
} from "@/lib/store/order/types";
import Cookies from "js-cookie";
import { useAdminPosts } from "@/lib/hooks/admin/useFetchAdminPosts";
import { AdminPostData } from "@/lib/store/admin/types";

const BPOPostTable = () => {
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
    isFetched: is_post_fetched,
    data: post_state,
    error: post_state_error,
    isLoading: post_state_loading,
    isFetching: post_state_fetching,
    refetch: refetch_post,
  } = useAdminPosts(access, queryParams);

  let initial_post: AdminPostData[] = [];

  const shouldShowPagination = !post_state_loading &&  Array.isArray(post_state?.data) &&  post_state.data.length > 0;

  // const orders = orders_state?.data ? orders_state.data : initial_orders;

  const orders = (post_state?.data || initial_post).map((item, index) => ({
    ...item,
    sl: (queryParams.page - 1) * queryParams.per_page + index + 1,
  }));

  const total = post_state?.pagination?.total || 0;

  const handlePageChange = (page: number) =>
    setQueryParams((prev) => ({ ...prev, page }));

  const handlePerPageChange = (val: number) =>
    setQueryParams((prev) => ({ ...prev, per_page: val }));

  const setFilter = (key: string, value: string | number) =>
    setQueryParams((prev) => ({ ...prev, [key]: value, page: 1 }));

  const columns = [
    {
      name: "Post ID",
      uid: "id",
    },
    {
      name: "Weight",
      uid: "weight",
    },

    {
      name: "Additional Service Cost",
      uid: "additional_service_cost",
    },
    {
      name: "Total Cost",
      uid: "total_cost",
    },
    {
      name: "Service Cost",
      uid: "service_cost",
    },
    {
      name: "Sender Name",
      uid: "sender",
    },
    {
      name: "Recipient Name",
      uid: "recipient",
    },
    {
      name: "Country",
      uid: "country",
    },

    {
      name: "Weight upper",
      uid: "weight_upper",
    },
    {
      name: "Weight lower",
      uid: "weight_lower",
    },
    {
      name: "Weight unit",
      uid: "weight_unit",
    },
    {
      name: "Type",
      uid: "type",
    },
    {
      name: "Barcode",
      uid: "barcode",
    },
    {
      name: "Service Name",
      uid: "service_name",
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
      headerTitle={"All Post Data"}
      headerSubTitle={"posts"}
      data={orders || []}
      total={total}
      isLoading={post_state_loading}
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

export default BPOPostTable;
