"use client"

import { LoginLocale, CommonLocale } from "@/dictionaries/types"
import OrderTable from "./HomeComponents/OrderTable"
import ServiceCard from "./ServiceCards"
import { Locale } from "@/dictionaries/dictionaty"



export default function HomeIndex({ lang, name, loginLocale, commonLocale }: { lang: Locale, name: string, loginLocale: LoginLocale, commonLocale: CommonLocale }) {
    return (
        <div>

            <OrderTable />
        </div>


    )
}