
import { Locale, getDictionary } from '@/dictionaries/dictionaty';
import { get_additional_services } from '@/lib/store/additional_service/actions';
import { order_state_init } from '@/lib/store/order/actions';
import { initialOrderState } from '@/lib/store/order/store';
import { Order } from '@/lib/store/order/types';
import { get_services } from '@/lib/store/service/actions';
import { ServiceState } from '@/lib/store/service/types';
import { verify_jwt } from '@/lib/utils/jwtVerify';
import OrderTrackingComponent from '@/src/components/Order/OrderTracking';
import { cookies } from 'next/headers';
import React from 'react';
import { PageProps } from '@/lib/store/common/types';
import { get_lang_cookie } from '@/lib/store/user/actions';

const Order_Tracking_page = async ({ searchParams }: PageProps) => {
    let cookieStore = await cookies()
    let lang = await get_lang_cookie()
    const access = cookieStore.get("access")?.value
    let verified = false
    if (access) {
        let result = await verify_jwt(access)
        if (result) {
            // console.log("JWT verification success", verified)
            verified = true
        } else {
            // console.log("JWT verification failed")
            verified = false
        }
    }

    const { common, service, address } = await getDictionary(lang)
    const services: ServiceState | null = await get_services()
    const additional_services = await get_additional_services()

    let order: Order = initialOrderState

    const resolvedSearchParams = await searchParams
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

    // console.log("order", order)


    return (

        <OrderTrackingComponent
            commonLocale={common}
            serviceLocale={service}
            addressLocale={address}
            services={services || {}}
            additional_services={additional_services}
            lang={lang}
            order={order}
        />
    );
};

export default Order_Tracking_page;