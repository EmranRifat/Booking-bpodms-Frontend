"use client"

import { Locale } from "@/dictionaries/dictionaty";
import { CommonLocale, ServiceLocale } from "@/dictionaries/types";
import FloatingCart from "./FloatingCart";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/lib/hooks/useFetchCart";
import { initialCartState } from "@/lib/store/cart/store";
import Cookies from "js-cookie";
import { useActiveCart } from "@/lib/hooks/useFetchActiveCart";


export interface PageProps {
    lang: Locale;
    serviceLocale: ServiceLocale,
    commonLocale: CommonLocale,
}


export default function FloatingCartComponent({ lang, serviceLocale, commonLocale }: PageProps) {
    let access = Cookies.get('access') || ""
    const searchParams = useSearchParams();

    const cart = (searchParams.get('cart') && searchParams.get('cart') !== "new") ? searchParams.get('cart') : "0";

    let has_cart = false;


    if (cart && cart !== "0" && cart !== "new") {
        has_cart = true;

    }

    const { data: cart_state, error: cart_state_error, isLoading: cart_state_loading, } = useActiveCart(access);



    return (
        <div className='absolute z-10 right-0 top-[25%] translate-y-[-50%] ss:hidden xxs:hidden xs:hidden sm:hidden md:flex lg:flex'> <FloatingCart lang={lang} cart={cart_state ? cart_state : initialCartState} commonLocale={commonLocale} /></div>
    );
}
