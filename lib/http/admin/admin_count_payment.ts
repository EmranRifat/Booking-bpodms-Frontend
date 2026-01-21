"use server"
import { cookies } from "next/headers"

export default async function fetchCountPayment(): Promise<any> {
    let cookieStore = await cookies()
    try {
        const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/count/payment/`;

        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json'
            },
        });

        // console.log(" payment fetch==>:", response);
        // console.log(" fetch payment status==>>", response.status);

        if (!response.ok) {
            throw new Error(`Failed to count orders: ${response.statusText}`);
        }

        const data = await response.json();
        // console.log("fetchCountPayment", data);
        return data;
    }
    catch (error) {
        console.error("Error fetching payment count:", error);
        throw error; // Re-throw the error after logging it
    }
}
