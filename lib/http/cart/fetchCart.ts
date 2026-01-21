"use server"
import { FetchCartResponseWrapper } from "@/lib/store/cart/types"
import { logout_user } from "@/lib/store/user/actions"
import { cookies } from "next/headers"

export default async function fetchCart(cart_id: number): Promise<FetchCartResponseWrapper> {
    let cookieStore = await cookies()
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/cart-show/${cart_id}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json'
            },
        })
        const cart = await response.json()
        console.log("fetch cart response", cart)
        if (response.status == 401) {
            // unauthorized or token expired
            await logout_user()
            return {
                status: "failed",
                message: "Cart get failed",
                data: null
            }
        }
        // // console.log("Response ------------->", res)
        if (!response.ok) {
            return {
                status: "failed",
                message: "Cart get failed",
                data: null
            }
        }

        return {
            status: "success",
            message: "Cart get success",
            data: cart.data[0]
        }
    } catch (err) {
        // console.log("err", err)
        return {
            status: "failed",
            message: "Cart get failed",
            data: null
        }
    }


}
