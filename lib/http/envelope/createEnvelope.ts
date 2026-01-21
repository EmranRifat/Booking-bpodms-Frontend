"use server"
import { Envelope, EnvelopeStoreRequest, EnvelopeStoreResponseWraper } from "@/lib/store/envelope/types";
import { cookies } from "next/headers";

export const createEnvelopeDB = async (envelope: EnvelopeStoreRequest): Promise<EnvelopeStoreResponseWraper> => {
    // console.log("createEnvelopeDB==>>", envelope);
    let cookieStore = await cookies()
    try {
        const envelope_data = JSON.stringify({
            "envelope_type_id": envelope.envelope_type_id,
            "order_item_id": envelope.order_item_id,
            "post_id": envelope.post_id,
            "name": envelope.name,
            "en_name": envelope.en_name,
            "bn_name": envelope.bn_name,
            "size": envelope.size,
            "color": envelope.color,
            "position": envelope.position,
            "fontSizes": envelope.fontsizes,
        });

        // console.log("result Envelopev req ==>>", envelope_data)

        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/bd-post/envelope`, {
            cache: "no-cache",
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${cookieStore.get("access")?.value}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: envelope_data
        })

        // console.log("result Envelopev res ==>>", response)
        const result_envelope = await response.json()
        // console.log("result Envelope json ==>>", result_envelope)

        if (response.status == 401) {
            // unauthorized or token expired
            // console.log("Unauthorized", response)
            return {
                status: "failed",
                message: "Unauthorized.",
                data: null
            }
        }
        if (!response.ok) {
            // console.log("response create envelope", response)
            return {
                status: "failed",
                message: result_envelope.message,
                data: null
            }
        }

        // console.log("got Envelope create response -> ", result_envelope)



        let envelopeStoreResponse: Envelope = {
            post_id: result_envelope.data.post_id,
            order_item_id: result_envelope.data.order_item_id,
            envelope_type_id: result_envelope.data.envelope_type_id,
            en_name: result_envelope.data.en_name,
            bn_name: result_envelope.data.bn_name,
            size: result_envelope.data.size,
            fontsizes: result_envelope.data.fontSizes,
            position: result_envelope.data.position,
            updated_at: result_envelope.data.updated_at,
            created_at: result_envelope.data.created_at,
            name: result_envelope.data.name,
            color: result_envelope.data.color
        }

        return {
            status: "success",
            message: "Envelope created successfully",
            data: envelopeStoreResponse
        }
    } catch (err) {
        // console.log("Envelope create failed", err)
        return {
            status: "failed",
            message: "Envelope create failed",
            data: null
        }
    }


}