"use client"

import React, { useEffect, useState } from 'react'
import { Player, Controls } from '@lottiefiles/react-lottie-player';
import { Accordion, AccordionItem, Button, Selection } from '@heroui/react';
import { AddressLocale, CommonLocale, ServiceLocale } from "@/dictionaries/types";
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Locale } from '@/dictionaries/dictionaty';
import { Order } from '@/lib/store/order/types';
import { ServiceState, get_service_name } from '@/lib/store/service/types';
import { AdditionalServiceState } from '@/lib/store/additional_service/types';
import { e_to_b } from '@/lib/utils/EnglishNumberToBengali';
import { PlusIcon } from '../common/icons/PlusIcon';
import { Post } from '@/lib/store/post/types';

export interface OrdersComponentTrack {
    lang: Locale,
    commonLocale: CommonLocale,
    serviceLocale: ServiceLocale,
    addressLocale: AddressLocale,
    services: ServiceState,
    additional_services: AdditionalServiceState,
    order: Order
}


const OrderTrackingComponent = ({ lang, commonLocale, serviceLocale, addressLocale, services, additional_services, order }: OrdersComponentTrack) => {
    const [orderSummaryKeys, setOrderSummaryKeys] = useState<Selection>(new Set("1"));
    const [orderEnvelopeKeys, setOrderEnvelopeKeys] = useState<Selection>(new Set());


    const router = useRouter()
    const handleNewPostClick = () => {
        // dispatch({ type: PostActions.ADD_NEW_POST })
        router.push(`/service`)
    }

    function convertToTitleCase(inputString: string) {
        // Split the input string by underscores
        const words = inputString.split('_');

        // Capitalize the first letter of each word
        const titleCaseWords = words.map(word => {
            return word.charAt(0).toUpperCase() + word.slice(1);
        });

        // Join the words back together with spaces
        const result = titleCaseWords.join(' ');

        return result;
    }

    const calculate_air_surcharge = (weight: number, post: Post): number => {
        let air_surcharge_service = services[10];
        // console.log("weight", weight)
        // console.log("air_surcharge_service", air_surcharge_service, post.zone_id)
        let air_surcharge = 0;
        Object.values(air_surcharge_service.items).map((item) => {
            if (item.zone_id == post.zone_id) {
                // console.log("item.zone_id", item)
                let rate_weight = item.rate_weight;
                let rate_cost = item.rate_cost;

                // if (weight > rate_weight) {
                //     // console.log("weight > rate_weight", weight, rate_weight)
                //     let extra_weight = weight - rate_weight;

                //     air_surcharge += extra_weight * rate_cost;
                // } else if (weight > 0 && weight <= rate_weight) {
                //     // console.log("weight <= rate_weight", weight, rate_weight)
                //     air_surcharge += rate_cost;
                // }
                if (weight <= rate_weight) {
                    // console.log("weight <= rate_weight", weight, rate_weight)
                    air_surcharge += item.rate_cost; // Cost if within fixed weight
                } else {
                    // console.log("weight > rate_weight", weight, rate_weight)
                    let extraWeight = weight - rate_weight;
                    // console.log("extraWeight", extraWeight)
                    let extraUnits = Math.ceil(extraWeight / rate_weight);
                    // console.log("extraUnits", extraUnits)
                    let extraCost = extraUnits * item.rate_cost;
                    // console.log("extraCost", extraCost)
                    air_surcharge += item.rate_cost + extraCost;
                    // console.log("air_surcharge", air_surcharge)
                }

            }

        })
        return air_surcharge
    };

    const handlePreviousClick = () => {
        // dispatch({ type: PostActions.ADD_NEW_POST })
        router.push(`/orders`)
    }

    return (
        <div>
            <div className='flex justify-between items-center'>
                <div className='flex justify-between items-center mt-3 mb-6'>
                    <Button
                        size='sm'
                        color="success"
                        isIconOnly
                        onClick={handlePreviousClick}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                        </svg>

                    </Button>
                    <p className='px-4 text-[24px] font-bold'>{commonLocale.order_track}</p>
                </div>

            </div>
            <motion.div
                className="m-1 w-full"
                key="prebooking"
                // transition={{ ease: "easeInOut" }}
                initial={{ x: -300, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 300, opacity: 0 }}
            >
                <div className='flex flex-col justify-center items-center'>

                    {/* <p className='my-4 text-center text-lg font-bold'>{commonLocale.order_track}</p> */}
                    <div className='w-full flex justify-around'>
                        <div>
                            <Player
                                autoplay
                                loop
                                src="/static/animations/packed.json"
                                style={{ height: '70px', width: '70px' }}
                            />
                            <p className='my-4 text-center text-md font-bold'>{commonLocale.packed}</p>
                        </div>
                        <div>
                            <Player
                                autoplay
                                loop
                                src="/static/animations/delivery-green.json"
                                style={{ height: '70px', width: '70px' }}
                            />
                            <p className='my-4 text-center text-md font-bold'>{commonLocale.ongoing}</p>
                        </div>
                        <div>
                            <Player
                                autoplay
                                loop
                                src="/static/animations/location.json"
                                style={{ height: '70px', width: '70px' }}
                            />
                            <p className='my-4 text-center text-md font-bold'>{commonLocale.delivered}</p>
                        </div>
                    </div>
                    <div className="progress-container w-full flex justify-around ">
                        <div className="circle active">
                            &#10003;

                        </div>
                        <div className="circle">2</div>
                        <div className="circle">3</div>
                    </div>


                </div>
            </motion.div>
            <motion.div
                className="my-4"
                key="order-summary"
                // transition={{ ease: "easeInOut" }}
                initial={{ x: -300, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 300, opacity: 0 }}
                transition={{ duration: 0.1, delay: 0.06 }}
            >
                <Accordion
                    variant="bordered"
                    isCompact
                    className="!rounded-md"
                    selectedKeys={orderSummaryKeys}
                    onSelectionChange={setOrderSummaryKeys}
                    defaultExpandedKeys={["1"]}
                    motionProps={{
                        variants: {
                            enter: {
                                y: 0,
                                opacity: 1,
                                height: "auto",
                                transition: {
                                    height: {
                                        type: "spring",
                                        stiffness: 500,
                                        damping: 30,
                                        duration: 1,
                                    },
                                    opacity: {
                                        easings: "ease",
                                        duration: 1,
                                    },
                                },
                            },
                            exit: {
                                y: -10,
                                opacity: 0,
                                height: 0,
                                transition: {
                                    height: {
                                        easings: "ease",
                                        duration: 0.25,
                                    },
                                    opacity: {
                                        easings: "ease",
                                        duration: 0.3,
                                    },
                                },
                            },
                        },
                    }}
                >
                    <AccordionItem
                        key="1"
                        aria-label="order-summary"
                        title={
                            <div>
                                <p className="text-lg font-bold">
                                    {commonLocale.order} # {lang == "bn" ? e_to_b(`${order.id}`) : order.id}
                                </p>
                            </div>
                        }
                    >


                        <div className="px-3">
                            <div>
                                <p className='text-lg font-bold'>{commonLocale.tracking_number}: {order.tracking_number}</p>
                                {order.posts && order.posts.map(post => (
                                    <div key={post.id}>
                                        <div className='flex justify-between'>
                                            <div>
                                                <p className='text-lg font-bold'>{addressLocale.recipient} </p>
                                                <p>{post.recipient.name} </p>
                                                <p style={{ whiteSpace: "pre-line" }}>
                                                    {post.recipient.address}{" "}
                                                </p>
                                                <p>{post.recipient.post_office}</p>
                                                <p>
                                                    {post.recipient.police_station},{" "}
                                                    {post.recipient.district}
                                                </p>
                                                <p>
                                                    {addressLocale.mobile} :{" "}
                                                    {post.recipient.phone}
                                                </p>
                                            </div>
                                            <div>
                                                <p className='text-lg font-bold '>{addressLocale.sender} </p>
                                                <p >{post.sender.name} </p>
                                                <p style={{ whiteSpace: "pre-line" }}>
                                                    {post.sender.address}{" "}
                                                </p>
                                                <p>{post.sender.post_office}</p>
                                                <p>
                                                    {post.sender.police_station},{" "}
                                                    {post.sender.district}
                                                </p>
                                                <p>
                                                    {addressLocale.mobile} :{" "}
                                                    {post.sender.phone}
                                                </p>
                                            </div>
                                        </div>
                                        <div>
                                            <p className='py-4 text-lg font-bold'>{commonLocale.service} - {get_service_name(post.service_name, serviceLocale)} (
                                                {lang == "bn"
                                                    ? e_to_b(`${post.weight_lower}`)
                                                    : post.weight_lower}{" "}
                                                -{" "}
                                                {lang == "bn"
                                                    ? e_to_b(`${post.weight_upper}`)
                                                    : post.weight_upper}
                                                ){" "}
                                                {services[post.service_id].weight_unit == "G"
                                                    ? lang == "en"
                                                        ? "gm"
                                                        : "গ্রাম"
                                                    : lang == "bn"
                                                        ? "কেজি"
                                                        : "kg"}</p>


                                        </div>
                                        <div className='mb-4'>
                                            <table className="border border-pdfLightHover dark:border-dgenDarkBorder w-full">
                                                <thead>
                                                    <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                                        <th className="border-r border-pdfLightHover dark:border-dgenDarkBorder font-bold">{lang == "bn" ? "সেবা" : "Service"}</th>
                                                        <th className="font-bold">{lang == "bn" ? "মাশুল" : "Cost"}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {post.service_id !== 0 && <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                                        <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? services[post.service_id].label : convertToTitleCase(services[post.service_id].name)}</td>
                                                        <td className="px-8">৳ {lang == "bn" ? e_to_b(`${post.service_cost}`) : post.service_cost}</td>
                                                    </tr>}
                                                    {post.additional_service_items[0].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                                        <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? "রেজিস্ট্রি" : "Registry"}</td>
                                                        <td className="px-8">৳ {lang == "bn" ? e_to_b(`${post.additional_service_items[0].cost}`) : post.additional_service_items[0].cost}</td>
                                                    </tr> : ""}
                                                    {post.additional_service_items[1].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                                        <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? "জিইপি" : "GEP"}</td>
                                                        <td className="px-8">৳ {lang == "bn" ? e_to_b(`${post.additional_service_items[1].cost}`) : post.additional_service_items[1].cost}</td>
                                                    </tr> : ""}
                                                    {post.additional_service_items[2].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                                        <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? "এডি/পিওডি" : "AD/POD"}</td>
                                                        <td className="px-8">৳ {lang == "bn" ? e_to_b(`${post.additional_service_items[2].cost}`) : post.additional_service_items[2].cost}</td>
                                                    </tr> : ""}

                                                    {post.additional_service_items[3].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                                        <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? "ইনস্যুরেন্স" : "Insurance"}</td>
                                                        <td className="px-8">৳ {lang == "bn" ? e_to_b(`${post.additional_service_items[3].cost}`) : post.additional_service_items[3].cost}</td>
                                                    </tr> : ""}



                                                    {(post.service_id && services[post.service_id].key == "11") ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                                        <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? "ভ্যাট (১৫%)" : "VAT (15%)"}</td>
                                                        <td className="px-8 text-right px-2">৳  {lang == "bn" ? e_to_b(`${Math.round(post.service_cost * .15)}`) : Math.round(post.service_cost * .15)}</td>
                                                    </tr> : ""}

                                                    {(post.service_id && (services[post.service_id].key == "7" || services[post.service_id].key == "8" || services[post.service_id].key == "9")) ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                                        <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? "এয়ার সারচার্জ" : "Air Surcharge"}</td>
                                                        <td className="px-8 text-right px-2">৳  {lang == "bn" ? e_to_b(`${calculate_air_surcharge(post.weight, post)}`) : calculate_air_surcharge(post.weight, post)}</td>
                                                    </tr> : ""}

                                                    <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                                        <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? "ইলেকট্রনিক চার্জ" : "Electronic Charge"}</td>
                                                        <td className="px-8 px-2">৳  {lang == "bn" ? e_to_b(`1`) : 1}</td>
                                                    </tr>


                                                    <tr>
                                                        <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? "মোট" : "Total"}</td>
                                                        <td className="px-8">৳ {lang == "bn" ? e_to_b(`${post.total_cost}`) : post.total_cost}</td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                ))}


                            </div>
                        </div>
                    </AccordionItem>
                </Accordion>
            </motion.div>
            <div className='flex justify-center'>
                {/* <Button color='primary' onClick={handleNewPostClick}>{commonLocale.add_new}</Button> */}
                <Button
                    color="success"
                    onClick={handleNewPostClick}
                    className="w-half  text-md"
                    endContent={
                        <span>
                            <PlusIcon width={24} height={24} />
                        </span>
                    }
                >
                    <p>{commonLocale.add_new}</p>
                </Button>
                {/* <Button color='success'>Track Order</Button> */}
            </div>
            {/* <motion.div
                className="mb-2 "
                key="order-envelope"
                // transition={{ ease: "easeInOut" }}
                initial={{ x: -300, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 300, opacity: 0 }}
                transition={{ duration: 0.1, delay: 0.06 }}
            >
                <Accordion
                    variant="bordered"
                    isCompact
                    className="!rounded-md"
                    selectedKeys={orderSummaryKeys}
                    onSelectionChange={setOrderSummaryKeys}
                    defaultExpandedKeys={["1"]}
                    motionProps={{
                        variants: {
                            enter: {
                                y: 0,
                                opacity: 1,
                                height: "auto",
                                transition: {
                                    height: {
                                        type: "spring",
                                        stiffness: 500,
                                        damping: 30,
                                        duration: 1,
                                    },
                                    opacity: {
                                        easings: "ease",
                                        duration: 1,
                                    },
                                },
                            },
                            exit: {
                                y: -10,
                                opacity: 0,
                                height: 0,
                                transition: {
                                    height: {
                                        easings: "ease",
                                        duration: 0.25,
                                    },
                                    opacity: {
                                        easings: "ease",
                                        duration: 0.3,
                                    },
                                },
                            },
                        },
                    }}
                >
                    <AccordionItem
                        key="1"
                        aria-label="order-summary"
                        title={
                            <div>
                                <p className="text-lg  text-postDark dark:text-postLight">
                                    Order #{order.id}
                                </p>
                            </div>
                        }
                    >
                        <div className="post-table ">
                            <div>


                            </div>
                        </div>
                    </AccordionItem>
                </Accordion>
            </motion.div> */}

        </div>


    )
}


export default OrderTrackingComponent