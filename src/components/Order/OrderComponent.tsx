"use client";
import {
  Button,
  useDisclosure,
  Select,
  SelectItem,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
} from "@heroui/react";
import React, { use, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { e_to_b } from "@/lib/utils/EnglishNumberToBengali";

import { Order } from "@/lib/store/order/types";
import { Locale } from "@/dictionaries/dictionaty";
import {
  AddressLocale,
  CommonLocale,
  PrintingLocale,
  ServiceLocale,
} from "@/dictionaries/types";
import { ServiceState, get_service_name } from "@/lib/store/service/types";
import { AdditionalServiceState } from "@/lib/store/additional_service/types";
import { PlusIcon } from "../common/icons/PlusIcon";
import PrintEnvelopeModal from "../Modal/PrintEnvelopeModalOne";
import { EnvelopeType, LabelType } from "@/lib/store/envelope/types";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import { BarCodeRequest, Post, PostType } from "@/lib/store/post/types";
import fetchBarCode from "@/lib/http/envelope/fetchBarcode";
import { initialEnvelopeState, initialLabelTypeState } from "@/lib/store/envelope/store";
import { Player } from "@lottiefiles/react-lottie-player";
import { OrderAccordion } from "./OrderAccordion";
import PrintLabelModal from "../Modal/PrintLabelModal";
import { initialPost } from "@/lib/store/post/store";

export interface OrderComponentProps {
  order: Order;
  envelopeTypes: EnvelopeType[];
  labelTypes: LabelType[];
  lang: Locale;
  serviceLocale: ServiceLocale;
  addressLocale: AddressLocale;
  printingLocale: PrintingLocale;
  commonLocale: CommonLocale;
  services: ServiceState;
  additional_services: AdditionalServiceState;
}
export default function OrderComponent({
  order,
  lang,
  serviceLocale,
  printingLocale,
  addressLocale,
  commonLocale,
  services,
  additional_services,
  envelopeTypes,
  labelTypes,
}: OrderComponentProps) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [barcode, setBarcode] = React.useState("");

  const searchParams = useSearchParams()
  // const { mutate } = useGenerateBarCode();
  const modalStates = order.posts?.map(() => useDisclosure());
  const { isOpen: isPrintEnvelopeOpen, onOpen: onPrintEnvelopeOpen, onClose: onPrintEnvelopeClose } = useDisclosure();
  const { isOpen: isPrintLabelOpen, onOpen: onPrintLabelOpen, onClose: onPrintLabelClose } = useDisclosure();
  // let { isLoading, isFetching, isError, data, error } = useCartShow(Number(user_state.user.id), post_state.post)


  useEffect(() => {
    // console.log("order", order)
  }, [])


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



  const handleOrderTrack = () => {
    let order_id = checkValidNumber(searchParams.get("order"))
      ? searchParams.get("order")
      : "new";

    window.location.href = `/order_tracking/?order=${order_id}`
  };

  // const handleBarcodeGeneration = async (post:Post) => {
  //   setLoading(true);

  //   // console.log("generate bar code");

  //   mutate(transformed_values, {
  //       onSuccess: (response: BarCodeResponse) => {
  //           setLoading(false)
  //           // console.log("Form submitted successfully");
  //           // console.log("response", response);
  //           const payload: SetPostBarCodePayload = {
  //               barcode: response.data
  //           }
  //           dispatch({ type: PostActions.SET_POST_BARCODE, payload: payload })
  //       },
  //       onError: (response) => {
  //           setLoading(false)
  //           // console.log("An error occured while submiting the form");
  //           // console.log(response);

  //       }
  //   });
  // };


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

  const envelopes = order.items.map((item) => item.envelope);


  const handleAddNewPost = () => {


    router.push(`/service`);
  }
  // dispatch({ type: PostActions.ADD_NEW_POST })
  // dispatch({ type: CartActions.EMPTY_CART })

  const handleOrderPrint = (order_item_id: number) => {
    router.push(`/editor?item=${order_item_id}`)
  };

  return (
    <div>
      <div className="weight-details">
        {/* <OrderAccordion
          order={order}
          commonLocale={commonLocale}
          serviceLocale={serviceLocale}
          addressLocale={addressLocale}
          lang={lang}
        /> */}
        <div className="w-full">
          <Table
            removeWrapper
            color={"success"}
            selectionMode="none"
            aria-label="Customer Order table"
            topContent={
              <p className="ml-1 text-[24px] font-bold">{commonLocale.order}</p>
            }
            className="overflow-x-auto"
            classNames={{
              th: [
                "bg-transparent",
                "text-default-500",
                "border-b",
                "border-divider",
              ],
            }}
          >
            <TableHeader>
              <TableColumn>
                <p className="text-[18px] text-black dark:text-white dark:font-normal">
                  {addressLocale.recipient}
                </p>
              </TableColumn>
              <TableColumn>
                <p className="text-[18px] text-black dark:text-white dark:font-normal">
                  {serviceLocale.weight}
                </p>
              </TableColumn>
              <TableColumn>
                <p className="text-[18px] text-black dark:text-white dark:font-normal">
                  {serviceLocale.service}
                </p>
              </TableColumn>
              <TableColumn>
                <p className="text-[18px] text-black dark:text-white dark:font-normal">
                  {serviceLocale.cost}
                </p>
              </TableColumn>
              <TableColumn>
                <p className="text-[18px] text-black dark:text-white dark:font-normal">
                  {commonLocale.payment}
                </p>
              </TableColumn>
              <TableColumn>
                <p className="text-[18px] text-black dark:text-white dark:font-normal">
                  {commonLocale.echallan}
                </p>
              </TableColumn>
              {/* <TableColumn>
                <p className="text-[18px] text-black dark:text-white dark:font-normal">
                  {commonLocale.action}
                </p>
              </TableColumn> */}
            </TableHeader>
            <TableBody>
              {order.items ? order.items.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <p className="py-2">{item.post.recipient?.name}</p>
                  </TableCell>
                  <TableCell>
                    <p className="py-2">
                      {lang == "bn" ? e_to_b(`${item.post.weight}`) : item.post.weight}{" "}
                      {serviceLocale.gram}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="py-2">
                      {get_service_name(
                        services[item.post.service_id].name,
                        serviceLocale
                      )}{" "}
                      (
                      {lang == "bn"
                        ? e_to_b(`${item.post.weight_lower}`)
                        : item.post.weight_lower}{" "}
                      -{" "}
                      {lang == "bn"
                        ? e_to_b(`${item.post.weight_upper}`)
                        : item.post.weight_upper}
                      ) {serviceLocale.gram}
                    </p>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-start items-center">
                      <Tooltip
                        className="bg-postLight dark:bg-postGreen"
                        content={
                          <div className="p-2">

                            <table className="border border-pdfLightHover dark:border-dgenDarkBorder">
                              <thead>
                                <tr className="border-b border-pdfLightHover dark:border-dgenDarkBorder text-postDark dark:text-postLight">
                                  <th className="border-r border-pdfLightHover dark:border-dgenDarkBorder">
                                    {serviceLocale.service}
                                  </th>
                                  <th className="">{serviceLocale.cost}</th>
                                </tr>
                              </thead>
                              <tbody className="text-postDark dark:text-postLight">
                                {item.post.service_id !== 0 && <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                  <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{get_service_name(item.post.service_name, serviceLocale)}</td>
                                  <td className="px-8">৳  {lang == "bn" ? e_to_b(`${item.post.service_cost}`) : item.post.service_cost}</td>
                                </tr>}
                                {item.post.additional_service_items[0].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                  <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder"> {serviceLocale.registry}</td>
                                  <td className="px-8">৳ {lang == "bn" ? e_to_b(`${item.post.additional_service_items[0].cost}`) : item.post.additional_service_items[0].cost}</td>
                                </tr> : ''}
                                {item.post.additional_service_items[1].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                  <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">GEP</td>
                                  <td className="px-8">৳ {lang == "bn" ? e_to_b(`${item.post.additional_service_items[1].cost}`) : item.post.additional_service_items[1].cost}</td>
                                </tr> : ''}
                                {item.post.additional_service_items[2].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                  <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{serviceLocale.ad_pod}</td>
                                  <td className="px-8">৳ {lang == "bn" ? e_to_b(`${item.post.additional_service_items[2].cost}`) : item.post.additional_service_items[2].cost}</td>
                                </tr> : ''}

                                {item.post.additional_service_items[3].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                  <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{serviceLocale.insurance}</td>
                                  <td className="px-8">৳  {lang == "bn" ? e_to_b(`${item.post.additional_service_items[3].cost}`) : item.post.additional_service_items[3].cost}</td>
                                </tr> : ''}




                                {(item.post.service_id && services[item.post.service_id].key == "11") ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                  <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? "ভ্যাট (১৫%)" : "VAT (15%)"}</td>
                                  <td className="px-8 text-right px-2">৳  {lang == "bn" ? e_to_b(`${Math.round(item.post.service_cost * .15)}`) : Math.round(item.post.service_cost * .15)}</td>
                                </tr> : ""}

                                {(item.post.service_id && (services[item.post.service_id].key == "7" || services[item.post.service_id].key == "8" || services[item.post.service_id].key == "9")) ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                  <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? "এয়ার সারচার্জ" : "Air Surcharge"}</td>
                                  <td className="px-8 text-right px-2">৳  {lang == "bn" ? e_to_b(`${calculate_air_surcharge(item.post.weight, item.post)}`) : calculate_air_surcharge(item.post.weight, item.post)}</td>
                                </tr> : ""}

                                {<tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                  <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? "ইলেকট্রনিক চার্জ" : "Electronic Charge"}</td>
                                  <td className="px-8 px-2">৳  {lang == "bn" ? e_to_b(`1`) : 1}</td>
                                </tr>}

                                <tr>
                                  <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{serviceLocale.total}</td>

                                  <td className="px-8">৳ {lang == "bn" ? e_to_b(`${item.post.total_cost}`) : item.post.total_cost}</td>
                                </tr>

                              </tbody>
                            </table>
                          </div>
                        }
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1}
                          stroke="currentColor"
                          className="w-4 h-4"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"
                          />
                        </svg>
                      </Tooltip>
                      <p className="px-2 py-2">
                        {lang == "bn"
                          ? e_to_b(`${item.post.total_cost}`)
                          : item.post.total_cost}
                      </p>
                    </div>
                  </TableCell>


                  <TableCell>
                    <div className="relative flex items-center gap-2">
                      {false ? (
                        <Chip size={"sm"} color="success">{commonLocale.paid}</Chip>
                      ) : (
                        <Chip size={"sm"} color="warning">{commonLocale.pending}</Chip>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="relative flex items-center gap-2">
                      {false ? (
                        <Chip size={"sm"} color="success">{commonLocale.paid}</Chip>
                      ) : (
                        <Chip size={"sm"} color="warning">{commonLocale.pending}</Chip>
                      )}
                    </div>
                  </TableCell>
                  {/* <TableCell>
                    <div
                      className="relative flex items-center gap-2"
                    >
                      {item.is_printed == 0 ? <Tooltip color="success" content="Print Envelope">
                        <div
                          className="flex cursor-pointer"
                          onClick={() => handleOrderPrint(item.id || 0)}
                        // onClick={() => modalStates ? modalStates[index].onOpen() : false}
                        >
                          <Image
                            src="/static/images/print.svg"
                            alt="print"
                            width={40}
                            height={40}
                          />


                        </div>

                      </Tooltip> :
                        <Tooltip color="success" content="Envelope Printed">
                          <div className="flex opacity-30">
                            <Image
                              src="/static/images/print.svg"
                              alt="print"
                              width={40}
                              height={40}
                            />


                          </div>

                        </Tooltip>
                      }
                      <Tooltip color="success" content="Make Envelope">
                        <div className="flex cursor-pointer" onClick={() => onPrintEnvelopeOpen()}>
                          <Image
                            src="/static/images/envelope.svg"
                            alt="print"
                            width={40}
                            height={40}
                          />

                        </div>

                      </Tooltip>
                    </div>
                  </TableCell> */}
                </TableRow>
              )) : <></>}
            </TableBody>
          </Table>
          {order.items && order.items.map((item, i) => (
            <PrintEnvelopeModal
              key={item.post.id}
              isOpen={modalStates ? modalStates[i].isOpen : false}
              onClose={modalStates ? modalStates[i].onClose : () => { }}
              post={item.post || initialPost}
              serviceLocale={serviceLocale}
              lang={lang}
              initialEnvelope={item.envelope || initialEnvelopeState}
              orderItem={order.items[i]}
              addressLocale={addressLocale}
              commonLocale={commonLocale}
              envelopeTypes={envelopeTypes}
              printingLocale={printingLocale}
            />
          ))}

        </div>

        <div className="my-3 flex justify-center  gap-3">
          <Button
            color="success"
            onClick={handleAddNewPost}
            className="w-full py-6 text-md"
            endContent={
              <span>
                <PlusIcon width={24} height={24} />
              </span>
            }
          >
            <p>{commonLocale.add_new}</p>
          </Button>

          <Button
            color="success"
            className="w-full py-6 text-md"
            onClick={handleOrderTrack}
            isLoading={loading}
          >
            <p>{commonLocale.order_track}</p>
            <span className="">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 28 28" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
              </svg>

            </span>
          </Button>
        </div>
      </div>

      {/* {<NewAddressModal isOpen={isOpen} onClose={handleClose} personType={personType} />} */}
    </div>
  );
}
