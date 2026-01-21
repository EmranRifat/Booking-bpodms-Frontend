import {
  AdminServiceLogsData,
  PaginationData,
  ServiceLogsResponseWrapper,
} from "@/lib/store/admin/types";
import { OrderQueryParams } from "@/lib/store/order/types";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

const getAdminServiceLogs = async (
  token: string, queryParams: OrderQueryParams
): Promise<ServiceLogsResponseWrapper> => {
  
  let url = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/logs/calculate-service/`;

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
    console.log("Admin service logs data ==>>", logs);

    if (!logs.data || logs.data.length === 0) {
      return {
        status: "failed",
        message: "Admin logs get failed",
        pagination: null,
        data: [],
      };
    }

    const pagination_data: PaginationData = {
      first_page_url: logs.data.first_page_url,
      last_page_url: logs.data.last_page_url,
      next_page_url: logs.data.next_page_url,
      per_page: logs.data.per_page,
      current_page: logs.data.current_page,
      prev_page_url: logs.data.prev_page_url,
      total: logs.data.total,
    };

  

    const logTableData = logs?.data?.data.map((log: AdminServiceLogsData) => ({
      id: log.id,
      request_data: log.request_data,
      response_data: log.response_data,
      date: format(new Date(log.date), "dd-MM-yyyy"),
      time: log.time,
      tracking_number: log.tracking_number ? log.tracking_number : "N/A",
      created_by: log.created_by ? log.created_by : "N/A",
      created_at: format(new Date(log.created_at), "dd-MM-yyyy HH:mm"),
      updated_at: format(new Date(log.updated_at), "dd-MM-yyyy HH:mm"),

    }));

    console.log("servicelogTableData==>>", logTableData);

    return {
      status: "success",
      message: "service Logs get success",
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

export const useAdminServiceLogs = (token: string, queryParams: OrderQueryParams) => {
  return useQuery({  
   queryKey: ["Logs", queryParams],
    queryFn: () =>getAdminServiceLogs(token, queryParams ),
  });
};
