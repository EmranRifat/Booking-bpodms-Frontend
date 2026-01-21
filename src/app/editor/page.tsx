import { Locale, getDictionary } from "@/dictionaries/dictionaty";
import { get_additional_services } from "@/lib/store/additional_service/actions";
import { get_countries_map, get_zones_map } from "@/lib/store/address/actions";
import { envelope_type_state_init } from "@/lib/store/envelope/actions";
import { initialEnvelopeState, initialLabelTypeState } from "@/lib/store/envelope/store";
import { get_order_item, order_state_init } from "@/lib/store/order/actions";
import { initialOrderState } from "@/lib/store/order/store";
import { Order, OrderItem } from "@/lib/store/order/types";
import { get_post } from "@/lib/store/post/actions";
import { initialPost } from "@/lib/store/post/store";
import { Post, PostType } from "@/lib/store/post/types";
import { get_services } from "@/lib/store/service/actions";
import { ServiceState } from "@/lib/store/service/types";
import { get_lang_cookie } from "@/lib/store/user/actions";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import EditorComponent from "@/src/components/Editor/EditorComponent";
import { PageProps } from "@/lib/store/common/types";

export default async function Editor({ searchParams }: PageProps) {
    let lang: Locale = await get_lang_cookie()
    const { login, service, common, validation, address, printing } = await getDictionary(lang)
    const services: ServiceState | null = await get_services()
    const additional_services = await get_additional_services()
    const countries = await get_countries_map()
    const zones = await get_zones_map()
    const envelopeTypes = await envelope_type_state_init()
    const resolvedSearchParams = await searchParams;


    let InitialOrderItem: OrderItem = {
        cart_item_id: 0,
        envelope: initialEnvelopeState,
        id: 0,
        order_id: 0,
        post_id: 0,
        quantity: 1,
        post: initialPost,
        status_active: 1,
        tracking_number: "",
        is_printed: 0,
        is_delete: 0
    }

    let order_item_id_string = resolvedSearchParams?.item
    const order_item_id = Number(order_item_id_string)
    let order_item = InitialOrderItem

    // // console.log("order id", order_id)
    if (!order_item_id) {
        // console.log("no order_id query params")
        order_item = InitialOrderItem
    } else {
        // fetch existing cart by id
        order_item = await get_order_item(order_item_id)
    }



    // console.log("post in service page -> ", post)

    return (
        <div className="w-full">
            {/* {session_state.authenticated &&
                <>
                    <div className='fixed z-10 right-0 top-[25%] translate-y-[-50%] hidden sm:flex'> <FloatingCart lang={lang} /></div>
                    {checkValidNumber(post_id) && <div className='fixed z-10 right-0 top-[45%] translate-y-[-50%] hidden sm:flex'><FloatingCostCart lang={lang} post={post} serviceLocale={service} /></div>}
                </>} */}


            <EditorComponent
                post={initialPost}
                serviceLocale={service}
                lang={lang}
                initialEnvelope={initialEnvelopeState}
                orderItem={order_item}
                addressLocale={address}
                commonLocale={common}
                envelopeTypes={envelopeTypes}
                labelTypes={initialLabelTypeState}
                printingLocale={printing}
            />


        </div>
    );
}
