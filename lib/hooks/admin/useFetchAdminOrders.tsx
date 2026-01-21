
import { useQuery } from "@tanstack/react-query";
import { AdminOrdersTableData, FetchAdminOrdersResponseWrapper, OrderQueryParams, PaginationData } from "../../store/order/types";


const getAdminOrders = async (token: string, queryParams: OrderQueryParams): Promise<FetchAdminOrdersResponseWrapper> => {
  // console.log("token_fetch ==>>", token);

  let url = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/orders/`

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
    // console.log(url);
    const response = await fetch(url, {

      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },


    });
    // console.log("response data --->", response.status)

    if (response.status === 401) {
      return {
        status: "failed",
        message: "Orders get failed",
        pagination: null,
        data: []
      }
    }

    const order = await response.json();
    console.log("Admin order res data ==>>", order);

    if (order.data.length === 0) {
      return {
        status: "failed",
        message: "Admin rders get failed",
        pagination: null,
        data: []
      }
    }


    let pagination_data: PaginationData = {
      first_page_url: order.first_page_url,
      last_page_url: order.last_page_url,
      next_page_url: order.next_page_url,
      per_page: order.per_page,
      current_page: order.current_page,
      prev_page_url: order.prev_page_url,
      total: order.total
    }

    const orders = order?.data
    console.log("orders data-->>", orders);

    let orderTableData: AdminOrdersTableData[] = []

    for (let i = 0; i < orders.length; i++) {
      for (let j = 0; j < orders[i].items.length; j++) {
        let order = orders[i].items[j].post
        let status = orders[i].status
        if (status == 1) {
          status = "Pending"
        } else if (status == 2) {
          status = "Delivered"
        } else if (status == 3) {
          status = "Failed"
        } else if (status == 4) {
          status = "Delivery Pending"
        } else if (status == 5) {
          status = "UnDelivered"
        } else if (status == 6) {
          status = "No Request found"
        }

      let _date = new Date().toLocaleDateString("en-BD", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Asia/Dhaka",
        });

        let admin_order_data: AdminOrdersTableData = {
          id: orders[i].id,
          order_id: orders[i].order_id,
          recipient: order.recipient.name,
          weight: order.weight,
          service_name: order.service_name,
          service_cost: order.total_cost,
          barcode: order.barcode || "DS034588934BD",
          created_at: _date,
          tracking_number: orders[i].tracking_number,
          payment_status: orders[i].payment_status,
          challan_status: orders[i].challan_status,
          status: status

        }

        orderTableData.push(admin_order_data)
      }
    }
    console.log("order table data", orderTableData);

    return {
      status: "success",
      message: "Orders get success",
      pagination: pagination_data,
      data: orderTableData
    }

  }

  catch (error: any) {
    // console.log("error", error.message);
    // Handle error as needed

    return {
      status: "failed",
      message: "Orders get failed",
      pagination: null,
      data: []
    }
  }

};



export const useAdminOrders = (token: string, queryParams: OrderQueryParams) => {
  //  console.log(token);
  return useQuery({
    queryKey: ["orders", queryParams],
    queryFn: () => getAdminOrders(token, queryParams)
  });
};