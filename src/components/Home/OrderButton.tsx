"use client"
import React from 'react';
import { Button } from "@heroui/react";
import { FaList } from "react-icons/fa6";
import { useRouter } from "next/navigation";
import { Locale } from '@/dictionaries/dictionaty';
import { CommonLocale } from '@/dictionaries/types';

export interface OrderButtonProps {
    lang: Locale,
    common: CommonLocale,

}

const OrderButton = ({ lang, common }: OrderButtonProps) => {
    const router = useRouter()


    const HandleOrderHistory = async () => {
        router.push("/my_orders")

    }


    return (
        <Button
            onClick={HandleOrderHistory}
            className="absolute top-0 right-0 m-4 border hover:text-primary  text-postLight dark:text-postDark"
            variant="bordered"
        >
            <FaList />
            {common.order_history}
        </Button>
    );
};

export default OrderButton;