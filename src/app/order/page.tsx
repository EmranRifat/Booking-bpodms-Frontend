import { Locale, getDictionary } from "@/dictionaries/dictionaty";
import { get_additional_services } from "@/lib/store/additional_service/actions";
import { get_cart } from "@/lib/store/cart/actions";
import { initialCartState } from "@/lib/store/cart/store";
import { Cart } from "@/lib/store/cart/types";
import { envelope_type_state_init, get_envelope_by_order_item } from "@/lib/store/envelope/actions";
import { initialLabelTypeState } from "@/lib/store/envelope/store";
import { LabelType } from "@/lib/store/envelope/types";
import { get_order, order_state_init } from "@/lib/store/order/actions";
import { initialOrderState } from "@/lib/store/order/store";
import { Order } from "@/lib/store/order/types";
import { get_persons } from "@/lib/store/person/actions";
import { get_post } from "@/lib/store/post/actions";
import { Post, PostType } from "@/lib/store/post/types";
import { get_services } from "@/lib/store/service/actions";
import { get_lang_cookie } from "@/lib/store/user/actions";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import OrderComponent from "@/src/components/Order/OrderComponent";
import { PageProps } from "@/lib/store/common/types";


export default async function ({ searchParams }: PageProps) {
    // // console.log("lang", lang)
    let lang = await get_lang_cookie()
    const { service, address, common, printing } = await getDictionary(lang)
    // // console.log("service locale", service)


    const services = await get_services()
    const envelopeTypes = await envelope_type_state_init()
    // console.log("envelopeTypes from server", envelopeTypes)
    const additional_services = await get_additional_services()



    let resolvedSearchParams = await searchParams
    let labeTypes: LabelType[] = initialLabelTypeState
    let order: Order = initialOrderState

    const order_id = resolvedSearchParams?.order
    // // console.log("order id", order_id)
    if (!order_id || order_id == "new") {
        // console.log("no order_id query params")
        order = await order_state_init("new")
    } else {
        // fetch existing cart by id
        let is_array = Array.isArray(order_id)
        if (is_array) {
            order = await order_state_init(order_id[0]);
        } else {
            // console.log("has post id query params layout page", post_id);
            order = await order_state_init(`${order_id}`);
        }
    }

    // // console.log("final order server comp ----> ", order)

    // for (let i = 0; i < order.items.length; i++) {
    //     const item = order.items[i]
    //     console.log(`item - ${i}`, item)
    // }


    return (
        <div>
            <OrderComponent
                order={order}
                services={services || {}}
                additional_services={additional_services}
                lang={lang}
                serviceLocale={service}
                addressLocale={address}
                printingLocale={printing}
                commonLocale={common}
                envelopeTypes={envelopeTypes}
                labelTypes={labeTypes}
            />
        </div>
    );
}
