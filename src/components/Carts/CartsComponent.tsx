
"use client"
import { Button, useDisclosure, Select, SelectItem, Chip, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, Tooltip, Pagination } from '@heroui/react'
import React, { useRef, useState } from 'react'
import { useRouter } from 'next/navigation';
import { Locale } from '@/dictionaries/dictionaty';
import { AddressLocale, CommonLocale, PrintingLocale, ServiceLocale } from '@/dictionaries/types';
import { ServiceState, get_service_name } from '@/lib/store/service/types';
import { AdditionalServiceState } from '@/lib/store/additional_service/types';
import Cookies from 'js-cookie';
import { useCarts } from '@/lib/hooks/useFetchCarts';
import CartsTable from './CartsTable/CartsTable';



export interface CartsComponentProps {
    lang: Locale,
    serviceLocale: ServiceLocale,
    addressLocale: AddressLocale,
    printingLocale: PrintingLocale,
    commonLocale: CommonLocale,
    services: ServiceState,
    additional_services: AdditionalServiceState,
}



export default function CartsComponent({ lang, serviceLocale, printingLocale, addressLocale, commonLocale, services, additional_services }: CartsComponentProps) {



    const router = useRouter()
    const [loading, setLoading] = React.useState(false);


    // const { mutate } = useGenerateBarCode();

    const { isOpen, onOpen, onClose } = useDisclosure();
    // let { isLoading, isFetching, isError, data, error } = useCartShow(Number(user_state.user.id), post_state.post)



    const handleOpen = () => {
        // if (post_state.post.barcode?.length == 0 && cart_state.paid) {
        //     handleBarcodeGeneration()
        // }
        onOpen()

    }




    const handleOrderTrack = (order_id: number) => {
        if (!order_id && order_id <= 0) return
        router.push(`/order_tracking?order=${order_id}`)
    }



    const handleNewPostClick = () => {
        // dispatch({ type: PostActions.ADD_NEW_POST })
        router.push("/service")
    }


    const handlePreviousClick = () => {
        // dispatch({ type: PostActions.ADD_NEW_POST })
        router.push(`/`)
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
                    <p className='px-4 text-[24px] font-bold'>{commonLocale.carts}</p>
                </div>

            </div>
            <CartsTable lang={lang} serviceLocale={serviceLocale} commonLocale={commonLocale} />
        </div>
    )
}

