"use server"
import { initialCartState } from "@/lib/store/cart/store"
import { Cart } from "@/lib/store/cart/types"
import { cookies } from "next/headers"


export default async function fetchActiveCart(): Promise<Cart> {
    let cookieStore = await cookies()
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/get-active-cart`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json'
            },
        })
        const cartResponse = await response.json()
        console.log("Carts Response ------------->", cartResponse)
        if (response.status == 401) {
            return initialCartState
        }
        // // console.log("Response ------------->", res)
        if (!response.ok) {
            console.log("Failed to get active cart.")
            return initialCartState
        }
        if (cartResponse.data.length == 0) {
            return initialCartState
        }

        return cartResponse.data[0]
    } catch (error) {
        console.error("Failed to get active cart.", error)
        return initialCartState
    }

}
