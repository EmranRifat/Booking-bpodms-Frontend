import { useMutation } from "@tanstack/react-query";

interface ErrorResponse {
  message: string;
}


const deleteCartItem = async ({ token, cart_item_id }: { token: string, cart_item_id: number }): Promise<boolean> => {
  // console.log("getCart called", cart_item_id);
  if (!cart_item_id || cart_item_id == 0) {
    return false
  }
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/cart-item-delete/${cart_item_id}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });
    // console.log("getCart response data --->", response);
    const data = await response.json();
    // console.log("response data --->", data);
    if (response.status === 200) {
      return true
    } else {
      return false
    }
  }
  catch (error: any) {
    // console.log("error", error.message);
    // Handle error as needed
    const errorResponse: ErrorResponse = {
      message: error.message,
    };
    return false
  }

};
export const useDeleteCartItem = () => {
  return useMutation({ mutationFn: deleteCartItem })
}