
import { useQuery } from "@tanstack/react-query";
import { WeightUnit } from "../store/service/types";
import { CartTableData, FetchClientCartsResponseWrapper, PaginationData } from "../store/order/types";


const getCarts = async (token: string, per_page: number, page: number, search: string): Promise<FetchClientCartsResponseWrapper> => {
  console.log("calling cart api")
  let url = `${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/cart-list`
  if (per_page) {
    url += `?per_page=${per_page}`
  }
  if (page) {
    url += `&page=${page}`
  }
  if (search) {
    url += `&search=${search}`
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      cache: "no-cache",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });
    const cart = await response.json();
    console.log("carts response cart --->", cart);
    // console.log("response data --->", response.status);
    if (response.status === 401) {
      return {
        status: "failed",
        message: "Carts get failed",
        pagination: null,
        data: []
      }
    }

    if (cart.data.length === 0) {
      return {
        status: "failed",
        message: "Carts get failed",
        pagination: null,
        data: []
      }
    }
    let pagination_data: PaginationData = {
      first_page_url: "",
      last_page_url: cart.pagination.last_page,
      next_page_url: cart.pagination.next_page,
      per_page: cart.pagination.per_page,
      current_page: cart.pagination.current_page,
      prev_page_url: cart.pagination.prev_page,
      total: cart.pagination.total
    }

    const carts = cart.data

    let cartTableData: CartTableData[] = []

    for (let i = 0; i < carts.length; i++) {
      let _cart = carts[i]
      let current_cart_id = _cart.id
      let current_row_color_dark = i % 2 === 0 ? "postDarker" : "postDarkShadeTwo";
      let current_row_color_light = i % 2 === 0 ? "postLight" : "postLighter";
      for (let j = 0; j < _cart.items.length; j++) {

        if (_cart.id != current_cart_id) {
          current_cart_id = _cart.id
          current_row_color_dark = current_row_color_dark === "postDarker" ? "postDarker" : "postDarkShadeTwo";
          current_row_color_light = current_row_color_light === "postLight" ? "postLight" : "postLighter";
        }

        let _post = _cart.items[j].post
        // // console.log("post service", services[_post.service_id])

        let weight_unit: WeightUnit = WeightUnit["KG"]



        let cart_data: CartTableData = {
          post_id: _post.id,
          recipient_id: _post.recipient.id,
          sender_id: _post.sender.id,
          cart_id: _cart.id,
          cart_item_id: _cart.items[j].id,
          weight: _post.weight,
          weight_unit: weight_unit,
          active: (_cart.active == 1 || _cart.active == "1") ? true : false,
          tracking_number: _cart.items[j].tracking_number,
          recipient: _post.recipient.name || "",
          address: _post.recipient.address,
          service: _post.service_name,
          rowColorLight: current_row_color_light,
          rowColorDark: current_row_color_dark,
          service_key: _post.service_name,
          weight_lower: _post.weight_lower,
          weight_upper: _post.weight_upper,
          cost: _post.total_cost,
        }

        cartTableData.push(cart_data)
      }
    }
    console.log("cartTableData", cartTableData)

    return {
      status: "success",
      message: "Carts get success",
      pagination: pagination_data,
      data: cartTableData
    }

  }
  catch (error: any) {
    // console.log("error", error.message);
    // Handle error as needed
    return {
      status: "failed",
      message: "Carts get failed",
      pagination: null,
      data: []
    }
  }

};


export const useCarts = (token: string, per_page: number, page: number, search: string) => {
  return useQuery({
    queryKey: ["carts", per_page, page, search],
    queryFn: () => getCarts(token, per_page, page, search),
  });
};