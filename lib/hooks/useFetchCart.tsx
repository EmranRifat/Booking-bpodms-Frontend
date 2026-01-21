import { useQuery } from "@tanstack/react-query";
import { Cart } from "../store/cart/types";

interface ErrorResponse {
  message: string;
}


const getCart = async (token: string, cart_id: number): Promise<Cart | null> => {
  // console.log("getCart called", cart_id);
  if (!cart_id || cart_id == 0) {
    return null
  }
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/cart-show/${cart_id}`, {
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
      return null
    }

    if (data.length === 0) {
      return null
    }

    const cart = data.data[0];
    // console.log("cart", cart);

    return cart

  }
  catch (error: any) {
    // console.log("error", error.message);
    // Handle error as needed
    const errorResponse: ErrorResponse = {
      message: error.message,
    };
    return null
  }

};

export const useCart = (token: string, cart_id: number) => {
  return useQuery({
    queryKey: ["cart", cart_id],
    queryFn: () => getCart(token, cart_id),
  });
};