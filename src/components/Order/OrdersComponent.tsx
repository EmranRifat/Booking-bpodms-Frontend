
"use client"
import { Button, useDisclosure, Select, SelectItem, Chip, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, Tooltip, Pagination } from '@heroui/react'
import React, { useRef, useState } from 'react'
import { useRouter } from 'next/navigation';
import { Order, OrderTableData, PaginationData } from '@/lib/store/order/types';
import { Locale } from '@/dictionaries/dictionaty';
import { AddressLocale, CommonLocale, PrintingLocale, ServiceLocale } from '@/dictionaries/types';
import { ServiceState, get_service_name } from '@/lib/store/service/types';
import { AdditionalServiceState } from '@/lib/store/additional_service/types';
import { EnvelopeType } from '@/lib/store/envelope/types';
import OrderTable from './OrderTable/OrderTable';


export interface OrdersComponentProps {
    orders: Order[],
    orderTableData: OrderTableData[];
    envelopeTypes: EnvelopeType[];
    lang: Locale,
    pagination: PaginationData;
    serviceLocale: ServiceLocale,
    addressLocale: AddressLocale,
    printingLocale: PrintingLocale,
    commonLocale: CommonLocale,
    services: ServiceState,
    additional_services: AdditionalServiceState,
}



export default function OrdersComponent({ orders, orderTableData, lang, pagination, serviceLocale, printingLocale, addressLocale, commonLocale, services, additional_services, envelopeTypes }: OrdersComponentProps) {

    const [page, setPage] = React.useState(1);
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


    // const handleBarcodeGeneration = () => {
    //     setLoading(true)

    //     // console.log("generate bar code")
    //     let transformed_values: BarCodeRequest = {
    //         post_id: post_state.post.barcode ? post_state.post.barcode : "",
    //         barcode_type: "DL"
    //     }
    //     mutate(transformed_values, {
    //         onSuccess: (response: BarCodeResponse) => {
    //             setLoading(false)
    //             // console.log("Form submitted successfully");
    //             // console.log("response", response);
    //             const payload: SetPostBarCodePayload = {
    //                 barcode: response.data
    //             }
    //             dispatch({ type: PostActions.SET_POST_BARCODE, payload: payload })
    //         },
    //         onError: (response) => {
    //             setLoading(false)
    //             // console.log("An error occured while submiting the form");
    //             // console.log(response);

    //         }
    //     });
    // }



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
                    <p className='px-4 text-[24px] font-bold'>{commonLocale.orders}</p>
                </div>

            </div>
            <OrderTable orders={orders} lang={lang} serviceLocale={serviceLocale} />
        </div>
    )
}


// <div className='w-full'>
// <Table
//     removeWrapper
//     color={"success"}
//     selectionMode="none"
//     aria-label="Orders table"
//     topContent={
//         <div className='flex justify-between items-center'>
//             <div className='flex justify-between items-center'>
//                 <Button
//                     size='sm'
//                     color="default"
//                     isIconOnly
//                     onClick={handlePreviousClick}
//                 >
//                     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
//                         <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
//                     </svg>

//                 </Button>
//                 <p className='mx-3 text-[24px] font-bold'>{commonLocale.order}</p>
//             </div>
//             <Button
//                 color="success"
//                 onClick={handleNewPostClick}
//                 className="w-half  text-md"
//                 endContent={
//                     <span>
//                         <PlusIcon width={24} height={24} />
//                     </span>
//                 }
//             >
//                 <p>{commonLocale.add_new}</p>
//             </Button>
//         </div>

//     }
//     className="overflow-y-hidden overflow-x-auto w-full"
//     classNames={{
//         th: ["bg-transparent", "text-default-500", "border-b", "border-divider"],
//     }}
//     bottomContent={
//         10 > 0 ? (
//             <div className="flex w-full justify-center">
//                 <Pagination
//                     isCompact
//                     showControls
//                     showShadow
//                     color="primary"
//                     page={1}
//                     total={10}
//                     onChange={(page) => setPage(page)}
//                 />
//             </div>
//         ) : null
//     }

// >
//     <TableHeader>
//         <TableColumn>
//             <p className='text-[18px] text-black dark:text-white dark:font-normal'>{addressLocale.recipient}</p>
//         </TableColumn>
//         <TableColumn>
//             <p className='text-[18px] text-black dark:text-white dark:font-normal'>{serviceLocale.weight}</p>
//         </TableColumn>
//         <TableColumn>
//             <p className='text-[18px] text-black dark:text-white dark:font-normal'>{serviceLocale.service}</p>
//         </TableColumn>
//         <TableColumn>
//             <p className='text-[18px] text-black dark:text-white dark:font-normal'>{serviceLocale.cost}</p>
//         </TableColumn>
//         <TableColumn>
//             <p className='text-[18px] text-black dark:text-white dark:font-normal'>{commonLocale.payment}</p>
//         </TableColumn>
//         <TableColumn>
//             <p className='text-[18px] text-black dark:text-white dark:font-normal'>{commonLocale.echallan}</p>
//         </TableColumn>
//         <TableColumn>
//             <p className='text-[18px] text-black dark:text-white dark:font-normal'>{commonLocale.action}</p>
//         </TableColumn>
//     </TableHeader>
//     <TableBody>

//         {posts.length == 0 ? <TableRow key={1}>
//             <TableCell><p></p></TableCell>
//             <TableCell><p></p></TableCell>
//             <TableCell><p></p></TableCell>
//             <TableCell><p></p></TableCell>
//             <TableCell><p></p></TableCell>
//             <TableCell><p></p></TableCell>
//             <TableCell><p></p></TableCell>

//         </TableRow> : posts.map((post, index) => (
//             <TableRow key={index}>

//                 <TableCell>
//                     <p className='py-2'>{post.recipient?.name}</p>
//                 </TableCell>
//                 <TableCell>
//                     <p className='py-2'>{lang == "bn" ? e_to_b(`${post.weight}`) : post.weight} {serviceLocale.gram}</p>
//                 </TableCell>
//                 <TableCell>
//                     <p className='py-2'>{get_service_name(services[post.service_id].name, serviceLocale)} ({lang == "bn" ? e_to_b(`${post.weight_lower}`) : post.weight_lower} - {lang == "bn" ? e_to_b(`${post.weight_upper}`) : post.weight_upper}) {serviceLocale.gram}</p>
//                 </TableCell>
//                 <TableCell>

//                     <div className='flex justify-start items-center'>
//                         <Tooltip className='bg-postLight dark:bg-postGreen' content={
//                             <div className='p-2'>
//                                 {/* <label
//                             htmlFor=""
//                             className="block text-lg text-center font-bold"
//                             >
//                             ডাক মাশুল
//                             </label> */}

//                                 <table className="border border-pdfLightHover dark:border-dgenDarkBorder">
//                                     <thead>
//                                         <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder text-postDark dark:text-postLight'>
//                                             <th className="border-r border-pdfLightHover dark:border-dgenDarkBorder">{serviceLocale.service}</th>
//                                             <th className="">{serviceLocale.cost}</th>
//                                         </tr>
//                                     </thead>
//                                     <tbody className='text-postDark dark:text-postLight'>
//                                         {post.service_id !== 0 && <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
//                                             <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{get_service_name(services[post.service_id].name, serviceLocale)}</td>
//                                             <td className="px-8">{lang == "bn" ? `${commonLocale.tk} ${e_to_b(`${post.service_cost}`)}` : `${post.service_cost} ${commonLocale.tk}`}</td>
//                                         </tr>}
//                                         {post.additional_service_items[0].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
//                                             <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{get_service_name("registry", serviceLocale)}</td>
//                                             <td className="px-8">{lang == "bn" ? `${commonLocale.tk} ${e_to_b(`${post.additional_service_items[0].cost}`)}` : `${post.additional_service_items[0].cost} ${commonLocale.tk}`}</td>
//                                         </tr> : ""}
//                                         {post.additional_service_items[1].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
//                                             <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{get_service_name("gep", serviceLocale)}</td>
//                                             <td className="px-8">{lang == "bn" ? `${commonLocale.tk} ${e_to_b(`${post.additional_service_items[1].cost}`)}` : `${post.additional_service_items[1].cost} ${commonLocale.tk}`}</td>
//                                         </tr> : ""}
//                                         {post.additional_service_items[2].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
//                                             <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{get_service_name("ad_pod", serviceLocale)}</td>
//                                             <td className="px-8">{lang == "bn" ? `${commonLocale.tk} ${e_to_b(`${post.additional_service_items[2].cost}`)}` : `${post.additional_service_items[2].cost} ${commonLocale.tk}`}</td>
//                                         </tr> : ""}

//                                         {post.additional_service_items[3].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
//                                             <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{get_service_name("insurance", serviceLocale)}</td>
//                                             <td className="px-8">{lang == "bn" ? `${commonLocale.tk} ${e_to_b(`${post.additional_service_items[3].cost}`)}` : `${post.additional_service_items[3].cost} ${commonLocale.tk}`}</td>
//                                         </tr> : ""}

//                                         <tr>
//                                             <td className="px-8  border-r border-pdfLightHover dark:border-dgenDarkBorder">{get_service_name("total", serviceLocale)}</td>
//                                             <td className="px-8">{lang == "bn" ? `${commonLocale.tk} ${e_to_b(`${post.total_cost}`)}` : `${post.total_cost} ${commonLocale.tk}`}</td>
//                                         </tr>


//                                     </tbody>
//                                 </table>
//                             </div>
//                         }>
//                             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-4 h-4">
//                                 <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
//                             </svg>
//                         </Tooltip>
//                         <p className='px-2 py-2'>{lang == "bn" ? e_to_b(`${post.total_cost}`) : post.total_cost}</p>
//                     </div>

//                 </TableCell>

//                 <TableCell>
//                     <div className="relative flex items-center gap-2">
//                         {false ? <Chip color="success">{commonLocale.paid}</Chip> : <Chip color="warning">{commonLocale.pending}</Chip>}
//                     </div>
//                 </TableCell>
//                 <TableCell>
//                     <div className="relative flex items-center gap-2">
//                         {false ? <Chip color="success">{commonLocale.paid}</Chip> : <Chip color="warning">{commonLocale.pending}</Chip>}
//                     </div>
//                 </TableCell>
//                 <TableCell>
// <div className='flex gap-2'>
//     <div className="relative flex items-center gap-2" onClick={handleOpen}>
//         <Tooltip color="success" content="Envelope">
//             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
//                 <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5Zm-3 0h.008v.008H15V10.5Z" />
//             </svg>
//         </Tooltip>
//     </div>
//     <div onClick={() => handleOrderTrack(post.order_id || 0)}>
//         <Tooltip color="success" content="Track">
//             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
//                 <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
//                 <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
//             </svg>
//         </Tooltip>
//     </div>
// </div>

//                 </TableCell>
//             </TableRow>


//         ))}




//     </TableBody>
// </Table>
// <p className='flex justify-center items-center'>{!posts.length && commonLocale.no_order_data}</p>
// {orders.map((order, orderIndex) => (
//     order.items.map((item, itemIndex) => {
//         const { post } = item;
//         return (
//             <PrintEnvelopeModal
//                 session_state={session_state}
//                 isOpen={isOpen}
//                 onClose={onClose}
//                 post={post}
//                 order={order}
//                 addressLocale={addressLocale}
//                 commonLocale={commonLocale}
//                 envelopeTypes={envelopeTypes}
//                 printingLocale={printingLocale}
//             />
//         );
//     })
// ))}



// </div>