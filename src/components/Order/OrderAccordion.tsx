"use client"
import * as React from "react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Order, OrderItem } from "@/lib/store/order/types";
import { AddressLocale, CommonLocale, ServiceLocale } from "@/dictionaries/types";
import { Locale } from "@/dictionaries/dictionaty";
import BookingLabelSVGComponent from "./BookingLabelSVGComponent";

interface AccordionProps {
    i: number;
    expanded: false | number;
    item: OrderItem;
    setExpanded: React.Dispatch<React.SetStateAction<number | false>>;
    commonLocale: CommonLocale
    serviceLocale: ServiceLocale
    addressLocale: AddressLocale
    lang: Locale
}

const Accordion: React.FC<AccordionProps> = ({ i, item, expanded, setExpanded, commonLocale, serviceLocale, addressLocale, lang }) => {
    const isOpen = (i === expanded);

    return (
        <>

            <motion.header
                id="accordion-header"
                className="gap-2"
                initial={false}
                animate={{ backgroundColor: isOpen ? "#e4e4e7" : "rgb(228, 228, 231)" }}
                onClick={() => setExpanded(isOpen ? false : i)}
            >
                <div className="flex w-full h-full justify-around items-center text-postDark">
                    <div className="flex flex-col">

                        <p>{item.post.recipient?.name}</p>

                    </div>
                    <div className="flex flex-col">

                        <p>{item.post.weight}</p>
                    </div>
                    <div className="flex flex-col">

                        <p>{item.post.service_name} {item.post.weight_lower} - {item.post.weight_upper}</p>

                    </div>
                    <div className="flex flex-col">

                        <p>{item.post.total_cost}</p>
                    </div>
                    <div className="flex flex-col">

                        <p>{"Pending"}</p>

                    </div>
                    <div className="flex flex-col">

                        <p>{"Pending"}</p>
                    </div>

                </div>
            </motion.header>
            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.section
                        key="content"
                        initial="collapsed"
                        animate="open"
                        exit="collapsed"
                        variants={{
                            open: { opacity: 1, height: "auto" },
                            collapsed: { opacity: 0, height: 0 }
                        }}
                        transition={{ duration: 0.8, ease: [0.04, 0.62, 0.23, 0.98] }}
                    >
                        <motion.div
                            variants={{ collapsed: { scale: 0.8 }, open: { scale: 1 } }}
                            transition={{ duration: 0.8 }}
                            className="content-placeholder"
                        >

                            <BookingLabelSVGComponent
                                commonLocale={commonLocale}
                                serviceLocale={serviceLocale}
                                addressLocale={addressLocale}
                                lang={lang}
                                item={item}
                            />
                        </motion.div>
                    </motion.section>
                )}
            </AnimatePresence>
        </>
    );
};

interface OrderAccordionProps {
    order: Order,
    commonLocale: CommonLocale
    serviceLocale: ServiceLocale
    addressLocale: AddressLocale
    lang: Locale
}

export const OrderAccordion = ({ order, commonLocale, serviceLocale, addressLocale, lang }: OrderAccordionProps) => {
    const [expanded, setExpanded] = useState<false | number>(order.items.length == 1 ? order.items[0].id : false);

    return <div className="">
        <p className='px-4 text-[24px] font-bold'>{commonLocale.orders}</p>
        <div className="flex justify-around items-center font-bold mt-6 mb-3">
            <div className="flex flex-col">
                <p>Recipient</p>
            </div>
            <div className="flex flex-col">
                <p>Weight</p>
            </div>
            <div className="flex flex-col">
                <p>Service</p>
            </div>
            <div className="flex flex-col">
                <p>Cost</p>
            </div>
            <div className="flex flex-col">
                <p>Payment</p>
            </div>
            <div className="flex flex-col">
                <p>Echallan</p>
            </div>

        </div>
        {
            order.items.map((item) => (
                <div className="my-2">
                    <Accordion key={item.id} i={item.id} item={item} expanded={expanded} setExpanded={setExpanded} commonLocale={commonLocale} serviceLocale={serviceLocale} addressLocale={addressLocale} lang={lang} />
                </div>

            ))
        }
    </div>
};


