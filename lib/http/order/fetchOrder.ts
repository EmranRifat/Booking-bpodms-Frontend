"use server"
import { initialEnvelopeState } from "@/lib/store/envelope/store";
import { FetchOrderResponseWrapper, PositionData } from "@/lib/store/order/types"
import { logout_user } from "@/lib/store/user/actions"
import { cookies } from "next/headers"


function parsePositionData(jsonString: string): PositionData {
    const parsedData = JSON.parse(jsonString);

    // Ensure the parsed data matches the PositionData interface
    const positionData: PositionData = {
        recipient: {
            top: parsedData.recipient.top,
            left: parsedData.recipient.left
        },
        sender: {
            top: parsedData.sender.top,
            left: parsedData.sender.left
        },
        barcode: {
            top: parsedData.barcode.top,
            left: parsedData.barcode.left
        }
    };
    // // console.log("positionData", positionData)
    return positionData;
}


export default async function fetchOrder(order_id: number): Promise<FetchOrderResponseWrapper> {
    let cookieStore = await cookies()
    try {
        let url = `${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/order-details/${order_id}`
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
        })
        const order = await response.json()
        // console.log("fetch order response", order.items[0])
        if (response.status == 401) {
            // unauthorized or token expired
            await logout_user()
            return {
                status: "failed",
                message: "Order get failed",
                data: null
            }
        }
        // console.log("Response ------------->", order)
        if (!response.ok) {
            return {
                status: "failed",
                message: "Order get failed",
                data: null
            }
        }

        return {
            status: "success",
            message: "Order get success",
            data: {
                ...order, items: order.items.map((item: any) => {
                    if (item.envelope) {
                        return { ...item, envelope: { ...item.envelope, position: parsePositionData(item.envelope.position) } }
                    } else {
                        return { ...item, envelope: { ...item.envelope, position: initialEnvelopeState.position } }
                    }
                })
            }
        }
    } catch (err) {
        // console.log("err", err)
        return {
            status: "failed",
            message: "Order get failed",
            data: null
        }
    }
}
