"use server"
import { CartItemStoreRequest, CartItemStoreResponse, CartItemStoreResponseWrapper, CartStoreResponse } from "@/lib/store/cart/types";
import { logout_user } from "@/lib/store/user/actions";
import { cookies } from "next/headers";

export const createCartItemDB = async (cartItem: CartItemStoreRequest): Promise<CartItemStoreResponseWrapper> => {
    let cookieStore = await cookies()
    console.log("add item to cart db", cartItem)
    try {
        let data = JSON.stringify({
            "data": [cartItem]
        })
        // const formData = new FormData();
        // formData.append('cart_id', `${cartItem.cart_id}`);
        // formData.append('post_id', `${cartItem.post_id}`);
        // formData.append('quantity', `${cartItem.quantity}`);
        console.log("data", data)
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/cart-item-store`, {
            cache: "no-cache",
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: data
        })

        const result_cart_item = await response.json()
        console.log("got cart items create response -> ", result_cart_item)
        if (response.status == 401) {
            // unauthorized or token expired
            await logout_user()
            return {
                status: "failed",
                message: "Unauthorized.",
                data: null
            }
        }
        if (!response.ok) {
            // console.log("response create cart item", response)
            return {
                status: "failed",
                message: result_cart_item.message,
                data: null
            }
        }



        let cartItemStoreResponse: CartItemStoreResponse = {
            id: result_cart_item.data.id,
            post_id: result_cart_item.data.post_id,
            quantity: result_cart_item.data.quantity,
            cart_id: result_cart_item.data.cart_id,
            status_active: result_cart_item.data.status_active,
            is_delete: result_cart_item.data.is_delete,
            created_at: result_cart_item.data.created_at,
            updated_at: result_cart_item.data.updated_at,
        }

        return {
            status: "success",
            message: "Post created successfully",
            data: cartItemStoreResponse
        }
    } catch (err) {
        return {
            status: "failed",
            message: "Post create failed",
            data: null
        }
    }


}