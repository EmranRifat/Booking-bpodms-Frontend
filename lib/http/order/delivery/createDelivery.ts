"use server"
import { Delivery, DeliveryStoreRequest, DeliveryStoreResponseWrapper, delivery_type_to_number, number_to_delivery_type } from "@/lib/store/order/types";
import { logout_user } from "@/lib/store/user/actions";
import { cookies } from "next/headers";

export const createDeliveryDB = async (delivery: DeliveryStoreRequest): Promise<DeliveryStoreResponseWrapper> => {
    let cookieStore = await cookies()
    try {
        const formData = new FormData();
        formData.append('deliveryType', `${delivery_type_to_number(delivery.deliveryType)}`);
        formData.append('deliveryInstruction', `${delivery.deliveryInstruction}`);


        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/deliveries-store`, {
            cache: "no-cache",
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json'
            },
            body: formData
        })

        const result_delivery = await response.json()
        // console.log("result_delivery", result_delivery)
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
            // console.log("response result_delivery", response)
            return {
                status: "failed",
                message: result_delivery.message,
                data: null
            }
        }

        // console.log("got Delivery create response -> ", result_delivery)



        let deliveryStoreResponse: Delivery = {
            id: result_delivery.data.id,
            deliveryType: number_to_delivery_type(result_delivery.data.deliveryType),
            deliveryInstruction: result_delivery.data.deliveryInstruction,
            pickUpAddress: result_delivery.data.pickUpAddress,
            created_at: result_delivery.data.created_at,
            updated_at: result_delivery.data.updated_at,
        }

        return {
            status: "success",
            message: "Delivery created successfully",
            data: deliveryStoreResponse
        }
    } catch (err) {
        return {
            status: "failed",
            message: "Delivery create failed",
            data: null
        }
    }


}