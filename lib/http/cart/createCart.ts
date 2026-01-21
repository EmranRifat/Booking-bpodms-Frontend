"use server"
import { CartStoreRequest, CartStoreResponse, CartStoreResponseWrapper } from "@/lib/store/cart/types";
import { logout_user } from "@/lib/store/user/actions";
import { cookies } from "next/headers";

export const createCartDB = async (cart: CartStoreRequest): Promise<CartStoreResponseWrapper> => {
    let cookieStore = await cookies()
    try {
        const formData = new FormData();
        formData.append('user_id', `${cart.user_id}`);
        formData.append('cartQuantity', "1");
        formData.append('cartDetail', cart.cartDetail);
        formData.append('status_active', `${cart.status_active}`);
        // console.log("##########CART#######CREATE", formData)
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/cart-store`, {
            cache: "no-cache",
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json'
            },
            body: formData
        })

        const result_cart = await response.json()
        // console.log("result cart", result_cart)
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
            // console.log("response create cart", response)
            return {
                status: "failed",
                message: result_cart.message,
                data: null
            }
        }

        // console.log("got cart create response -> ", result_cart)

        let postStoreResponse: CartStoreResponse = {
            id: result_cart.data[0].id,
            user_id: result_cart.data[0].user_id,
            cartQuantity: result_cart.data[0].cartQuantity,
            details: result_cart.data[0].details,
            status_active: result_cart.data[0].status_active,
            is_delete: result_cart.data[0].is_delete,
            created_at: result_cart.data[0].created_at,
            updated_at: result_cart.data[0].updated_at
        }

        return {
            status: "success",
            message: "Post created successfully",
            data: postStoreResponse
        }
    } catch (err) {
        return {
            status: "failed",
            message: "Post create failed",
            data: null
        }
    }


}