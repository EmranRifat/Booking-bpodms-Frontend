import {  AdminPrintLogsData, FetchAdminLogsResponseWrapper, PaginationData } from "@/lib/store/admin/types";
import { OrderQueryParams } from "@/lib/store/order/types";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

const getAdminPrintLogs = async ( token: string, queryParams: OrderQueryParams): Promise<FetchAdminLogsResponseWrapper> => {

  let url = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/logs/corporate-print/`;

if (queryParams.per_page) {
    url += `?per_page=${queryParams.per_page}`
  }
  if (queryParams.page) {
    url += `&page=${queryParams.page}`
  }
  if (queryParams.search && queryParams.search.length > 0) {
    url += `&search=${queryParams.search}`
  }
  if (queryParams.payment_status && queryParams.payment_status.length > 0) {
    url += `&payment_status=${queryParams.payment_status}`
  }
  if (queryParams.challan_status && queryParams.challan_status.length > 0) {
    url += `&challan_status=${queryParams.challan_status}`
  }


  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      return {
        status: "failed",
        message: "Logs get failed",
        pagination: null,
        data: [],
      };
    }

    const logs = await response.json();
console.log("logs res data fetch ==>>", logs);
    
    if (!logs.data || logs.data.length === 0) {
      return {
        status: "failed",
        message: "Admin logs get failed",
        pagination: null,
        data: [],
      };
    }

    const pagination_data: PaginationData = {
      first_page_url: logs.first_page_url,
      last_page_url: logs.last_page_url,
      next_page_url: logs.next_page_url,
      per_page: logs.per_page,
      current_page: logs.current_page,
      prev_page_url: logs.prev_page_url,
      total: logs.total,
    };





    const logTableData: AdminPrintLogsData[] = logs?.data.map((log: any) => ({
      id: log.id,
      custname: log.custname,
      custaddress: log.custaddress,
      custphone: log.custphone,
      orderid: log.orderid,
      barcode: log.barcode,
      cash: log.cash,
      mashul: log.mashul,
      merchant_name: log.merchant_name,
      reprint: log.reprint,
      weight: log.weight,
      tracking_number: log.tracking_number,
      created_by: log.created_by ? log.created_by : "N/A",
      created_at: format(new Date(log.created_at), "dd-MM-yyyy HH:mm"),
      updated_at: format(new Date(log.updated_at), "dd-MM-yyyy HH:mm"),
    }));

    return {
      status: "success",
      message: "Logs get success",
      pagination: pagination_data,
      data: logTableData,
    };
  } catch (error: any) {
    console.log("error", error.message);
    return {
      status: "failed",
      message: "Logs get failed",
      pagination: null,
      data: [],
    };
  }
};

export const useAdminLogs = (token: string, queryParams: OrderQueryParams) => {
  return useQuery({
    queryKey: ["Logs", queryParams],
    queryFn: () => getAdminPrintLogs(token, queryParams),
  });
};
