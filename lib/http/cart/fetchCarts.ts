"use server"
import { cookies } from "next/headers"


export default async function fetchCarts() {
    let cookieStore = await cookies()
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/cart-show-user`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
            'Accept': 'application/json'
        },
    })
    const cartResponse = await response.json()
    console.log("Carts Response ------------->", cartResponse)
    if (response.status == 401) {
        return "unauthorized"
    }
    // // console.log("Response ------------->", res)
    if (!response.ok) {
        throw new Error("Failed to get carts.")
    }

    return cartResponse
}
