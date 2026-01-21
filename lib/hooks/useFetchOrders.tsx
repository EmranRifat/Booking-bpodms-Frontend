
import { useQuery } from "@tanstack/react-query";
import { FetchClientOrdersResponseWrapper, OrderTableData, PaginationData } from "../store/order/types";
import { WeightUnit } from "../store/service/types";


const getOrders = async (token: string, per_page: number, page: number): Promise<FetchClientOrdersResponseWrapper> => {
  let url = `${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/order-list`
  if (per_page) {
    url += `?per_page=${per_page}`
  }
  if (page) {
    url += `&page=${page}`
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });
    // console.log("response data --->", response.status);
    if (response.status === 401) {
      return {
        status: "failed",
        message: "Orders get failed",
        pagination: null,
        data: []
      }
    }
    const order = await response.json();
    // console.log("orders response order --->", order);
    if (order.data.length === 0) {
      return {
        status: "failed",
        message: "Orders get failed",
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

    const orders = order.data

    let orderTableData: OrderTableData[] = []

    for (let i = 0; i < orders.length; i++) {
      for (let j = 0; j < orders[i].items.length; j++) {
        let _post = orders[i].items[j].post
        // // console.log("post service", services[_post.service_id])

        let weight_unit: WeightUnit = WeightUnit["KG"]



        let order_data: OrderTableData = {
          order_id: orders[i].id,
          order_item_id: orders[i].items[j].id,
          weight: _post.weight,
          weight_unit: weight_unit,
          tracking_number: orders[i].items[j].tracking_number,
          recipient: _post.recipient.name || "",
          address: _post.recipient.address,
          service: _post.service_name,
          service_key: _post.service_name,
          weight_lower: _post.weight_lower,
          weight_upper: _post.weight_upper,
          cost: _post.total_cost,
          payment: orders[i].payment_status || "Pending",
          echallan: orders[i].challan_status || "Pending"
        }

        orderTableData.push(order_data)
      }
    }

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


export const useOrders = (token: string, per_page: number, page: number) => {
  return useQuery({
    queryKey: ["orders", per_page, page],
    queryFn: () => getOrders(token, per_page, page),
  });
};