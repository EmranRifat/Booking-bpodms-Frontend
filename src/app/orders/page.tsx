import { getDictionary } from '@/dictionaries/dictionaty';
import { get_additional_services } from '@/lib/store/additional_service/actions';
import { envelope_type_state_init } from '@/lib/store/envelope/actions';
import { get_orders } from '@/lib/store/order/actions';
import { initialPaginationState } from '@/lib/store/order/store';
import { OrderTableData } from '@/lib/store/order/types';
import { get_services } from '@/lib/store/service/actions';
import { WeightUnit } from '@/lib/store/service/types';
import { get_lang_cookie } from '@/lib/store/user/actions';
import { checkValidNumber } from '@/lib/utils/CheckValidNumber';
import OrdersComponent from '@/src/components/Order/OrdersComponent';
import React from 'react';
import { PageProps } from '@/lib/store/common/types';


const Orders = async ({ searchParams }: PageProps) => {


    
    let lang = await get_lang_cookie()
    let resolvedSearchParams = await searchParams
    const { service, address, common, printing } = await getDictionary(lang)
    const envelopeTypes = await envelope_type_state_init()
    const services = await get_services()
    const additional_services = await get_additional_services()

    let per_page = (resolvedSearchParams.per_page && checkValidNumber(resolvedSearchParams.per_page)) ? parseInt(`${resolvedSearchParams.per_page}`) : 5
    let page = (resolvedSearchParams.page && checkValidNumber(resolvedSearchParams.page)) ? parseInt(`${resolvedSearchParams.page}`) : 1

    const orders_data = await get_orders(per_page, page)

    const orders = orders_data.data

    let orderTableData: OrderTableData[] = []

    for (let i = 0; i < orders.length; i++) {
        for (let j = 0; j < orders[i].items.length; j++) {
            let _post = orders[i].items[j].post
            // // console.log("post service", services[_post.service_id])

            let weight_unit: WeightUnit = WeightUnit["KG"]

            if (services && services[_post.service_id].weight_unit.toLowerCase() == "kg") {
                weight_unit = WeightUnit["KG"]
            } else {
                weight_unit = WeightUnit["G"]
            }

            let order_data: OrderTableData = {
                order_id: orders[i].id,
                order_item_id: orders[i].items[j].id,
                weight: _post.weight,
                weight_unit: weight_unit,
                tracking_number: orders[i].items[j].tracking_number,
                recipient: _post.recipient.name || "",
                address: _post.recipient.address,
                service: _post.service_name,
                service_key: services ? services[_post.service_id].name : "",
                weight_lower: _post.weight_lower,
                weight_upper: _post.weight_upper,
                cost: _post.total_cost,
                payment: orders[i].payment_status || "Pending",
                echallan: orders[i].challan_status || "Pending"
            }

            orderTableData.push(order_data)
        }
    }

    return (
        <OrdersComponent
            orders={orders}
            pagination={orders_data.pagination || initialPaginationState}
            orderTableData={orderTableData}
            services={services || {}}
            additional_services={additional_services}
            lang={lang}
            serviceLocale={service}
            addressLocale={address}
            printingLocale={printing}
            commonLocale={common}
            envelopeTypes={envelopeTypes}
        />
    );
};

export default Orders;