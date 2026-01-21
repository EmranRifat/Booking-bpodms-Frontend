"use client"

import { Locale } from "@/dictionaries/dictionaty";
import { CommonLocale, ServiceLocale } from "@/dictionaries/types";
import FloatingPostCost from "./FloatingPostCost";

import { ServiceState } from "@/lib/store/service/types";
import { AdditionalServiceState } from "@/lib/store/additional_service/types";



export interface PageProps {
    lang: Locale;
    serviceLocale: ServiceLocale,
    commonLocale: CommonLocale,
    services: ServiceState,
    additional_services: AdditionalServiceState
}


export default function FloatingPostCostComponent({ lang, serviceLocale, commonLocale, services, additional_services }: PageProps) {

    return (
        <div>
            <div className='absolute z-10 right-0 top-[45%] translate-y-[-50%] ss:hidden xxs:hidden xs:hidden sm:hidden md:flex lg:flex'><FloatingPostCost additional_services={additional_services} services={services} lang={lang} serviceLocale={serviceLocale} /></div>
        </div>
    );
}
