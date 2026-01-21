import { useQuery } from "@tanstack/react-query";
import { AdminPaymentData, FetchAdminPaymentResponseWrapper } from "@/lib/store/admin/types";
import { OrderQueryParams, PaginationData } from "@/lib/store/order/types";



const getAdminPayments = async (token: string, queryParams: OrderQueryParams): Promise<FetchAdminPaymentResponseWrapper> => {



  let url = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/payment/`;
  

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

    // console.log("payment response --->", response);

    if (response.status === 401) {
      return {
        status: "failed",
        message: "Payments get failed",
        pagination: null,
        data: []
      };
    }

    const payments = await response.json();
    console.log("payment res data ==>>", payments);

    if (payments.data.length === 0) {
      return {
        status: "failed",
        message: "Admin payments get failed",
        pagination: null,
        data: []
      };
    }

    let pagination_data: PaginationData = {
      first_page_url: payments.first_page_url,
      last_page_url: payments.last_page_url,
      next_page_url: payments.next_page_url,
      per_page: payments.per_page,
      current_page: payments.current_page,
      prev_page_url: payments.prev_page_url,
      total: payments.total
    }


    const paymentTableData: AdminPaymentData[] = payments.data.map((payment: any) => ({
      id: payment.id,
      order_id: payment.order_id,
      user_id: payment.user_id,
      user_type: payment.user_type,
      trnx_id: payment.trnx_id,
      amount: payment.amount,
      status: payment.status,
      status_active: payment.status_active,
      is_delete: payment.is_delete,
      created_at: payment.created_at,
      updated_at: payment.updated_at,
    }));

    return {
      status: "success",
      message: "Payments get success",
      pagination:pagination_data,
      data: paymentTableData
    };

  } catch (error: any) {
    console.log("error", error.message);
    return {
      status: "failed",
      message: "Payments get failed",
      pagination: null,
      data: []
    };
  }
};


export const useAdminPayments = (token: string, queryParams: OrderQueryParams) => {
  //  console.log(token);
  return useQuery({
    queryKey: ["orders", queryParams],
    queryFn: () => getAdminPayments(token, queryParams)
  });
};