"use server"
import { cookies } from "next/headers"

export default async function fetchOrderItems(id: number) {
    let cookieStore = await cookies()
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/cart-item-list/${id}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
            'Accept': 'application/json'
        },
    })
    if (response.status == 401) {
        return "unauthorized"
    }
    // // console.log("Response ------------->", res)
    if (!response.ok) {
        throw new Error("Failed to get cart.")
    }
    const post = await response.json()
    return post
}
