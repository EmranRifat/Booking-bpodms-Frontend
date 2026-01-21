"use server"
import { initialEnvelopeTypeState } from "./store"
import { Envelope, EnvelopeStoreRequest, EnvelopeType } from "./types"
import fetchEnvelopeTypes from "@/lib/http/envelope/fetchEnvelopeTypes"
import { createEnvelopeDB } from "@/lib/http/envelope/createEnvelope"
import { fetchEnvelopeByPostDB } from "@/lib/http/envelope/fetchEnvelopeByPost"
import { fetchEnvelopeByOrderItemDB } from "@/lib/http/envelope/fetchEnvelopeByOrderItem"



export const envelope_type_state_store = async (envelope: EnvelopeStoreRequest): Promise<Envelope | null> => {

    try {
        const envelope_type_create_result = await createEnvelopeDB(envelope)
        // // console.log("envelope_type_create_result", envelope_type_create_result);

        if (envelope_type_create_result.status == "success" && envelope_type_create_result.data) {

            return envelope_type_create_result.data

        } else {
            return null
        }

    }


    catch (err: any) {
        // console.log("error fetching desired envelope_type", err)
        // envelope_types = initialEnvelopeTypeState
        return null
    }
}







export const get_envelope_by_post = async (post_id: number): Promise<Envelope | null> => {

    try {
        const envelope_type_getting_result = await fetchEnvelopeByPostDB(post_id);
        // console.log("envelope_type_create_result", envelope_type_getting_result);

        if (envelope_type_getting_result.status === "success" && envelope_type_getting_result.data) {

            return envelope_type_getting_result.data;

        }
        else {
            return null;
        }
    } catch (err) {
        // console.log("error fetching desired envelope data", err);
        return null;
    }
};



export const get_envelope_by_order_item = async (order_item: number): Promise<Envelope | null> => {

    try {
        const envelope_type_getting_result = await fetchEnvelopeByOrderItemDB(order_item);
        // console.log("envelope_type_create_result", envelope_type_getting_result);

        if (envelope_type_getting_result.status === "success" && envelope_type_getting_result.data) {

            return envelope_type_getting_result.data;

        }
        else {
            return null;
        }
    } catch (err) {
        // console.log("error fetching desired envelope data", err);
        return null;
    }
};



export const envelope_type_state_init = async (): Promise<EnvelopeType[]> => {
    // let envelope_types: EnvelopeType[] = []
    // try {
    //     const envelope_type_fetch_result = await fetchEnvelopeTypes()
    //     envelope_types = envelope_type_fetch_result.data ? envelope_type_fetch_result.data : initialEnvelopeTypeState
    // }


    // catch (err: any) {
    //     // console.log("error fetching desired envelope_type", err)
    //     envelope_types = initialEnvelopeTypeState
    // }

    return initialEnvelopeTypeState
}
