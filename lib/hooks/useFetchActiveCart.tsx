import { useQuery } from "@tanstack/react-query";
import { Cart } from "../store/cart/types";
import { initialCartState } from "../store/cart/store";



const getActiveCart = async (token: string): Promise<Cart> => {
  // console.log("getCart called", cart_id);

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/get-active-cart`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });
    // console.log("getCart response data --->", response);
    const data = await response.json();
    // console.log("response data --->", data);
    if (response.status === 401) {
      return initialCartState
    }

    if (data.length === 0) {
      return initialCartState
    }

    const cart = data.data[0];
    // console.log("cart", cart);

    return cart

  }
  catch (error: any) {
    return initialCartState
  }

};

export const useActiveCart = (token: string) => {
  return useQuery({
    queryKey: ["activeCart"],
    queryFn: () => getActiveCart(token),
  });
};