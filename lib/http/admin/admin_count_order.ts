"use server"
import { cookies } from "next/headers"

export default async function fetchCountOrders() {
    let cookieStore = await cookies()
    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/admin/count/orders/`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json',

            },
        });


        // console.log("response fetch", response);
        if (!response.ok) {
            throw new Error(`Failed to count orders: ${response.statusText}`);
        }

        const order = await response.json();
        // console.log("fetchCountOrders", order);
        return order;
    }


    catch (error) {
        console.error("Error fetching order count:", error);
        throw error;  // Re-throw the error after logging it
    }
}
