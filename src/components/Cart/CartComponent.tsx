"use client"

import { Locale } from "@/dictionaries/dictionaty";
import { AddressLocale, CommonLocale, PrintingLocale, RecipientLocale, ServiceLocale } from "@/dictionaries/types";
import { Button, Checkbox, Chip, Input, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, Tooltip, useDisclosure } from "@heroui/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import * as CartActions from "@/lib/store/cart/actions";
import { BarCodeRequest, Post, PostType } from "@/lib/store/post/types";
import { motion } from "framer-motion";
import Cookies from "js-cookie";
import { Person, PersonType } from "@/lib/store/person/types";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import AddressHistoryModal from "../Modal/AddressHistoryModal";
import { e_to_b } from "@/lib/utils/EnglishNumberToBengali";
import { get_service_name, PostService, ServiceState } from "@/lib/store/service/types";
import { AdditionalServiceState } from "@/lib/store/additional_service/types";
import { EditIcon } from "../common/icons/EditIcon";
import { DeleteIcon } from "../common/icons/DeleteIcon";
import { DeliveryStoreRequest, DeliveryType, OrderStoreRequest, PaymentType, PGRequest } from "@/lib/store/order/types";
import { Cart } from "@/lib/store/cart/types";
import { PlusIcon } from "../common/icons/PlusIcon";
import CartTable from "./CartTable";
import { add_items_to_order, create_delivery, create_order } from "@/lib/store/order/actions";
import MaterialTextarea from "../common/MaterialTextarea";
import fetchBarCode from "@/lib/http/envelope/fetchBarcode";
import React from "react";
import { usePaymentGateway } from "@/lib/hooks/usePaymentGateway";
import { payEkpay } from "@/lib/http/cart/payEkpay";
import { el } from "@faker-js/faker";
import { useDeleteCartItem } from "@/lib/hooks/useDeleteCartItem";
import ItemDeleteConfirmationModal from "../Modal/ItemDeleteConfirmationModal";
import { initialPost } from "@/lib/store/post/store";


export interface CartComponentProps {
  cart: Cart,
  lang: Locale,
  serviceLocale: ServiceLocale,
  addressLocale: AddressLocale,
  printingLocale: PrintingLocale,
  commonLocale: CommonLocale,
  services: ServiceState,
  additional_services: AdditionalServiceState,

}


export default function CartComponent({ cart, lang, serviceLocale, printingLocale, addressLocale, commonLocale, services, additional_services }: CartComponentProps) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const router = useRouter()
  const searchParams = useSearchParams()
  const [barcode, setBarcode] = React.useState("");

  const [postToDelete, setPostToDelete] = useState<Post>(initialPost);
  const [paymentType, setPaymentType] = useState<PaymentType>(PaymentType["COUNTER"]);
  const [deliveryType, setDeliveryType] = useState<DeliveryType>(cart.deliveryType);
  const [deliveryInstruction, setDeliveryInstruction] = useState<string>(cart.deliveryInstruction);
  const [loading, setLoading] = useState(false);
  const [cartPosts, setCartPosts] = useState<Post[]>(cart.posts || []);
  const { mutate: delete_item } = useDeleteCartItem();


  // const { data: url } = usePaymentGateway (session_state , pg_request)





  // // const { mutate: use_gateway } = usePaymentGateway();
  // const { mutate: use_order_store } = useOrderStore();
  // const { mutate: use_order_item_store } = useOrderItemStore();

  // const { mutate: delivery_store } = useDeliveryStore();
  // const { mutate: person_store } = usePersonStore();
  // let { isLoading, isFetching, isError, data, error } = useCartShow(Number(user_state.user.id), post_state.post)


  // const getPostAdditionalServiceNames = (post: Post) => {
  //     let names: string[] = []
  //     let filtered_add_service = post.additional_services.filter(add_service => add_service.selected === true)
  //     // .map(filtered_add_service => `${filtered_add_service.label}, `) || 0
  //     if (filtered_add_service.length) {
  //         for (let i = 0; i < filtered_add_service.length; i++) {
  //             names.push(filtered_add_service[i].label)
  //         }
  //     } else {
  //         names = ['X']
  //     }
  //     return names.join(",")
  // }



  const handlePreviousClick = () => {
    // props.setActiveStep(props.step - 1)
    router.push("/finalization")
  }

  // const getPostAdditionalServiceCost = (post: Post) => {
  //     let total: number = 0
  //     let filtered_add_service = post.additional_services.filter(add_service => add_service.selected === true)
  //     // .map(filtered_add_service => `${filtered_add_service.label}, `) || 0
  //     if (filtered_add_service.length) {
  //         for (let i = 0; i < filtered_add_service.length; i++) {
  //             total += filtered_add_service[i].cost
  //         }
  //     }
  //     return total
  // }

  const calculateCartTotal = () => {
    let total_cost = 0
    for (let i = 0; i < cartPosts?.length; i++) {
      total_cost += cartPosts[i].total_cost
    }
    // // console.log("total_cost", total_cost)
    if (deliveryType === DeliveryType["PICKUP"]) {
      total_cost += 16
    }
    return total_cost
  }

  const calculateBookingCharge = () => {
    let total_cost = 0
    for (let i = 0; i < cartPosts?.length; i++) {
      total_cost += cartPosts[i].total_cost
    }
    return total_cost
  }

  const handleNewPostClick = () => {
    router.push(`/service/?post=new&recipient=new&sender=new&cart=${cart.id}`);
  }



  const generate_id = () => {
    // Generate a random number between 100000 and 999999 (inclusive)
    const random6DigitNumber = Math.floor(Math.random() * (999999 - 100000 + 1)) + 100000;
    return random6DigitNumber;
  }

  const checkBarcodeType = (post: Post) => {
    let barcode_type = "DL"
    if (post.service_name == "letter") {
      barcode_type = "DL"
    } else if (post.service_name == "document") {
      barcode_type = "DD"
    } else if (post.service_name == "parcel") {
      barcode_type = "DP"
    } else if (post.service_name == "speed_post") {
      barcode_type = "DS"
    } else if (post.service_name == "digital_commerce") {
      barcode_type = "DE"
    } else if (post.service_name == "book_packet") {
      barcode_type = "DB"
    }
    return barcode_type
  }


  const handleCheckout = async () => {
    // console.log("cart.posts.length", cart.posts.length);

    // letter : DL
    // document : DD
    // parcel : DP
    // speed_post : DS
    // digital commerce : DE
    // book packet : DB

    for (let i = 0; i < cartPosts.length; i++) {
      let post = cartPosts[i]
      if (!post.barcode || post.barcode?.length == 0) {
        let transformed_values: BarCodeRequest = {
          post_id: post.id,
          barcode_type: checkBarcodeType(post),
        }
        // console.log("barCodeReq", transformed_values);
        let barCodeRes = await fetchBarCode(transformed_values)
        // console.log("barCodeRes", barCodeRes)
        if (barCodeRes.data) {
          setBarcode(barCodeRes.data.data)
        }
      }
    }

    // router.push("/printing")
    setLoading(true)
    const delivery_request: DeliveryStoreRequest = {
      deliveryInstruction: deliveryInstruction,
      deliveryType: deliveryType
    }
    const delivery_id = await create_delivery(delivery_request)
    console.log("delivery_id", delivery_id)
    // let order_id = checkValidNumber(router.query.order) ? router.query.order : 'new'
    // router.push(`/payment?cart=${cart_id}&order=${order_id}`)

    if (checkValidNumber(searchParams.get("order"))) {
      // order exists, update delivery and order, for now proceed to printing
      window.location.href = `/printing?order=${searchParams.get("order")}`

    } else if (checkValidNumber(searchParams.get("cart"))) {
      let cart_id = searchParams.get("cart")
      if (paymentType === PaymentType["ONLINE"]) {
        // let pg_req: PGRequest = {
        //   cart_id: cart_id ? Number(cart_id) : 0,
        //   delivery_id: delivery_id ? Number(delivery_id) : 0
        // }

        // let payment_response = await payEkpay(pg_req)
        // // console.log("payment_response", payment_response)
        // if (payment_response.status === "success" && payment_response.data) {
        //   window.location.href = payment_response.data.url
        // }
      } else {
        // new order create
        const order_store_req: OrderStoreRequest = {
          cart_id: `${cart_id}`,
          delivery_id: `${delivery_id}`,
        }
        console.log("order_store_req", order_store_req)
        const order = await create_order(order_store_req)
        console.log("order comp", order)
        if (order) {
          window.location.href = `/order?cart=${cart_id}&order=${order.id}`
          // for (let i = 0; i < order.items?.length; i++) {
          //   const _item = order.items[i]
          //   const order_item_res = await add_items_to_order(order.id, _item.post_id, _item.id)
          //   // console.log("order_item_res", i, order_item_res)
          // }

        }
      }



    }
  }


  const handleDeliveryTypeSelfChange = (value: boolean) => {
    if (value == true) {
      setDeliveryType(DeliveryType["SELF"])
    } else {
      setDeliveryType(DeliveryType["PICKUP"])
    }
  }



  const handlePaymentTypeOnlineChange = (value: boolean) => {
    if (value == true) {
      setPaymentType(PaymentType["ONLINE"])
    }
    else {
      setPaymentType(PaymentType["COUNTER"])
    }
  }





  const handlePaymentTypeCounterChange = (value: boolean) => {

    if (value == true) {
      setPaymentType(PaymentType["COUNTER"])
    }
    else {
      setPaymentType(PaymentType["COUNTER"])
    }
  }




  const handleDeliveryTypePickupChange = (value: boolean) => {
    if (value == true) {
      setDeliveryType(DeliveryType["PICKUP"])
    } else {
      setDeliveryType(DeliveryType["SELF"])
    }
    // console.log("handleDeliveryTypePickupChange", value)

    // if (value == true) {
    //     let active_person_payload: SetPostActivePersonTypePayload = {
    //         personType: PersonType["PICKUP"]
    //     }
    //     dispatch({ type: PostActions.SET_POST_ACTIVE_PERSON_TYPE, payload: active_person_payload })
    //     let delivery_payload: SetPostDeliveryPayload = {
    //         delivery: {
    //             ...cart_state.delivery,
    //             deliveryType: DeliveryType["PICKUP"]
    //         }
    //     }
    //     dispatch({ type: CartActions.SET_POST_DELIVERY, payload: delivery_payload })

    //     onOpen()

    // } else {
    //     let active_person_payload: SetPostActivePersonTypePayload = {
    //         personType: PersonType["SENDER"]
    //     }
    //     dispatch({ type: PostActions.SET_POST_ACTIVE_PERSON_TYPE, payload: active_person_payload })

    //     let delivery_payload: SetPostDeliveryPayload = {
    //         delivery: {
    //             ...cart_state.delivery,
    //             deliveryType: DeliveryType["SELF"]
    //         }
    //     }
    //     dispatch({ type: CartActions.SET_POST_DELIVERY, payload: delivery_payload })
    // }


  }
  const handleDeliveryinstructionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDeliveryInstruction(e.target.value)
    // // console.log("handleGepChange", value)
    // if (e.target.value.length !== 0) {
    //     let payload: SetPostDeliveryPayload = {
    //         delivery: {
    //             ...cart_state.delivery,
    //             deliveryInstruction: e.target.value
    //         }
    //     }
    //     dispatch({ type: CartActions.SET_POST_DELIVERY, payload: payload })
    // }



  }
  const calculate_total = (post: Post) => {
    let total_value = Number(post.service_cost)
    let ad_service = post.additional_service_items
    ad_service.map(ser => {

      if (ser.selected) {
        total_value += Number(ser.cost)
      }
    });


    return total_value
  }


  const handleClose = (is_set: boolean) => {
    // console.log("is_set", is_set)

    // if (!is_set) {

    //     let delivery_payload: SetPostDeliveryPayload = {
    //         delivery: {
    //             ...cart_state.delivery,
    //             deliveryType: DeliveryType["SELF"]
    //         }
    //     }
    //     dispatch({ type: CartActions.SET_POST_DELIVERY, payload: delivery_payload })
    // }
    // // else {
    // //     let self_pickup_payload: SetPostPickupPayload = {
    // //         pickup: post_state.post.sender
    // //     }
    // //     dispatch({ type: CartActions.SET_POST_PICKUP, payload: self_pickup_payload })
    // // }

    // let active_person_payload: SetPostActivePersonTypePayload = {
    //     personType: PersonType["PICKUP"]
    // }
    // dispatch({ type: PostActions.SET_POST_ACTIVE_PERSON_TYPE, payload: active_person_payload })
    onClose()



  }

  const setPersonType = (person_type: PersonType) => {
    // let active_person_payload: SetPostActivePersonTypePayload = {
    //     personType: person_type
    // }
    // dispatch({ type: PostActions.SET_POST_ACTIVE_PERSON_TYPE, payload: active_person_payload })
  }


  const handleCartPostEdit = (post: Post) => {

    let post_id = post.id
    let recipient_id = post.recipient.id
    let sender_id = post.sender.id
    let cart_id = checkValidNumber(searchParams.get("cart")) ? searchParams.get("cart") : 'new'
    window.location.href = `/service?post=${post_id}&recipient=${recipient_id}&sender=${sender_id}&cart=${cart_id}`
  }



  const handleOpenPaymentSuccess = () => {
    router.push("/payment_success")
  }
  const handleOpenPaymentCancel = () => {
    router.push("/payment_cancel")
  }
  const handleOpenPaymentFailed = () => {
    router.push("/payment_failed")
  }
  const handleConfirmDelete = async () => {
    console.log("cart ", cart)
    console.log("post ", postToDelete)

    // const res = await delete_item(post.id)
    let items = cart.items.filter((item) => item.post.id === postToDelete.id)
    console.log("items", items)
    if (items.length > 0) {
      let token = Cookies.get("access") || ""
      // console.log("token", token)
      // console.log("items[0].id", items[0].id)
      let item_id = items[0].id
      let payload_delete = {
        token: token,
        cart_item_id: item_id,
      }
      delete_item(payload_delete, {
        onSuccess: (data) => {
          console.log("Success! Data:", cartPosts);
          let posts_after_delete = cartPosts.filter((item) => {
            console.log("item", item, postToDelete)
            return item.id !== postToDelete.id
          })
          console.log("posts_after_delete", posts_after_delete)
          setCartPosts(posts_after_delete)
          onClose()

        },
        onError: (error) => {
          console.log("Error:", error);
        },
      });
    }
  }

  const handleCartPostDelete = async (post: Post) => {
    setPostToDelete(post)
    onOpen()
  }

  const handlePickupChange = () => {
    setPersonType(PersonType["PICKUP"])
    onOpen()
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


  return (
    <div>


      <Table
        removeWrapper
        color={"success"}
        selectionMode="none"
        aria-label="Example static collection table"
        topContent={
          <p className='ml-1 text-[24px] font-bold'>{commonLocale.cart}</p>
        }
        className="overflow-x-auto"
        classNames={{
          th: ["bg-transparent", "text-default-500", "border-b", "border-divider"],
        }}

      >
        <TableHeader>
          <TableColumn>
            <p className='text-[18px] text-black dark:text-white dark:font-normal'>{addressLocale.recipient}</p>
          </TableColumn>
          <TableColumn>
            <p className='text-[18px] text-black dark:text-white dark:font-normal'>{serviceLocale.weight}</p>
          </TableColumn>
          <TableColumn>
            <p className='text-[18px] text-black dark:text-white dark:font-normal'>{serviceLocale.service}</p>
          </TableColumn>
          <TableColumn>
            <p className='text-[18px] text-black dark:text-white dark:font-normal'>{serviceLocale.cost}</p>
          </TableColumn>
          <TableColumn>
            <p className='text-[18px] text-black dark:text-white dark:font-normal'>{commonLocale.payment}</p>
          </TableColumn>
          <TableColumn>
            <p className='text-[18px] text-black dark:text-white dark:font-normal'>{commonLocale.action}</p>
          </TableColumn>
        </TableHeader>
        <TableBody>




          {cartPosts?.map(post => (
            <TableRow key={post.id}>

              <TableCell>
                <p className='py-2'>{post.recipient?.name}</p>
              </TableCell>
              <TableCell>
                <p className='py-2'>{lang == "bn" ? e_to_b(`${post.weight}`) : post.weight} {serviceLocale.gram}</p>
              </TableCell>
              <TableCell>
                <p className='py-2'>{get_service_name(services[post.service_id].name, serviceLocale)} ({lang == "bn" ? e_to_b(`${post.weight_lower}`) : post.weight_lower} - {lang == "bn" ? e_to_b(`${post.weight_upper}`) : post.weight_upper}) {serviceLocale.gram} </p>
              </TableCell>
              <TableCell>

                <div className='flex justify-start items-center'>
                  <Tooltip className='bg-postLight dark:bg-postGreen text-postDark dark:text-postLight' content={
                    <div className='p-2'>
                      <label
                        htmlFor=""
                        className="block text-lg text-center font-bold"
                      >
                        ডাক মাশুল
                      </label>

                      <table className="border border-pdfLightHover dark:border-dgenDarkBorder">
                        <thead>
                          <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                            <th className="border-r border-pdfLightHover dark:border-dgenDarkBorder">{serviceLocale.service}</th>
                            <th className="">{serviceLocale.cost}</th>
                          </tr>
                        </thead>



                        <tbody>
                          {post.service_id !== 0 && <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                            <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{get_service_name(post.service_name, serviceLocale)}</td>
                            <td className="px-8">৳  {lang == "bn" ? e_to_b(`${post.service_cost}`) : post.service_cost}</td>
                          </tr>}
                          {post.additional_service_items[0].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                            <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder"> {serviceLocale.registry}</td>
                            <td className="px-8">৳ {lang == "bn" ? e_to_b(`${post.additional_service_items[0].cost}`) : post.additional_service_items[0].cost}</td>
                          </tr> : ''}
                          {post.additional_service_items[1].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                            <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">GEP</td>
                            <td className="px-8">৳ {lang == "bn" ? e_to_b(`${post.additional_service_items[1].cost}`) : post.additional_service_items[1].cost}</td>
                          </tr> : ''}
                          {post.additional_service_items[2].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                            <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{serviceLocale.ad_pod}</td>
                            <td className="px-8">৳ {lang == "bn" ? e_to_b(`${post.additional_service_items[2].cost}`) : post.additional_service_items[2].cost}</td>
                          </tr> : ''}

                          {post.additional_service_items[3].selected ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                            <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{serviceLocale.insurance}</td>
                            <td className="px-8">৳  {lang == "bn" ? e_to_b(`${post.additional_service_items[3].cost}`) : post.additional_service_items[3].cost}</td>
                          </tr> : ''}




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
                            <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{serviceLocale.total}</td>

                            <td className="px-8">৳ {lang == "bn" ? e_to_b(`${post.total_cost}`) : post.total_cost}</td>
                          </tr>



                        </tbody>
                      </table>
                    </div>
                  }>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
                    </svg>
                  </Tooltip>
                  <p className='px-2 py-2'>{lang == "bn" ? e_to_b(`${post.total_cost}`) : post.total_cost}</p>
                </div>

              </TableCell>

              <TableCell>
                <div className="relative flex items-center gap-2">
                  <Chip color="warning">{commonLocale.pending}</Chip>
                </div>
              </TableCell>
              <TableCell>
                <div className="relative flex items-center gap-2">

                  <Tooltip color="success" content="Edit Post">
                    <span className="text-lg text-default-400 cursor-pointer active:opacity-50" onClick={() => handleCartPostEdit(post)}>
                      <EditIcon />
                    </span>
                  </Tooltip>
                  <Tooltip color="danger" content="Delete Post">
                    <span className="text-lg text-danger cursor-pointer active:opacity-50" onClick={() => handleCartPostDelete(post)}>
                      <DeleteIcon />
                    </span>
                  </Tooltip>
                </div>
              </TableCell>
            </TableRow>

          ))}



        </TableBody>
      </Table>

      <div className='flex justify-end py-4 pr-8 w-full botder border-t border-pdfLightHover dark:border-dgenDarkBorder text-lg'>
        <div className='flex flex-col items-end'>

          <p className='mx-2 text-xl'>{serviceLocale.booking_charge} : {lang == "bn" ? `${commonLocale.tk} ${e_to_b(`${calculateBookingCharge()}`)}` : `${calculateBookingCharge()} ${commonLocale.tk}`}</p>
          {deliveryType === DeliveryType["PICKUP"] && <p className='mx-2 text-xl'>{commonLocale.pickup_service} : {lang == "bn" ? `${commonLocale.tk} ${e_to_b(`${16}`)}` : `${16} ${commonLocale.tk}`}</p>}
          <p className='mx-2 text-xl border-t-2 w-[100%] text-end'>{serviceLocale.payable} : {lang == "bn" ? `${commonLocale.tk} ${e_to_b(`${calculateCartTotal()}`)}` : `${calculateCartTotal()} ${commonLocale.tk}`}</p>
        </div>


      </div>

      <motion.div className="mb-3"
        key="envelope 2"
        // transition={{ ease: "easeInOut" }}
        initial={{ x: -300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 300, opacity: 0 }}
        transition={{ duration: .1, delay: .05 }}
      >
        <label
          htmlFor="email"
          className="mb-3 block text-xl font-bold text-dark dark:text-white"
        >
          {printingLocale.submit_type}
        </label>
        <div className="flex gap-3">

          <Checkbox isSelected={deliveryType === DeliveryType["SELF"]} onValueChange={handleDeliveryTypeSelfChange} color={"success"} value="self" classNames={{ label: "text-lg" }}>{printingLocale.self_post}</Checkbox>
          <Checkbox isSelected={deliveryType === DeliveryType["PICKUP"]} onValueChange={handleDeliveryTypePickupChange} color={"success"} value="pickup" classNames={{ label: "text-lg" }}>{printingLocale.pickup_post}</Checkbox>


        </div>
      </motion.div>

      {deliveryType === DeliveryType["PICKUP"] && <div>
        <Input className="mb-3" value={`${cartPosts[0].sender.post_office} ${commonLocale.pickup_service}`} />
      </div>}


      <motion.div className="mb-6"
        key="envelope 3"
        // transition={{ ease: "easeInOut" }}
        initial={{ x: -300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 300, opacity: 0 }}
        transition={{ duration: .1, delay: .05 }}
      >
        <label
          htmlFor="payment_type"
          className="mb-3 block text-xl font-bold text-dark dark:text-white"
        >
          {commonLocale.payment_type}
        </label>



        <div className="flex gap-3">
          {/* 
          <Checkbox onValueChange={handlePaymentTypeOnlineChange} color={"success"} value={paymentType} isSelected={paymentType === PaymentType["ONLINE"]} classNames={{ label: "text-lg" }}>{commonLocale.online}</Checkbox>
          <Checkbox onValueChange={handlePaymentTypeCounterChange} color={"success"} value={paymentType} isSelected={paymentType === PaymentType["COUNTER"]} classNames={{ label: "text-lg" }}>{commonLocale.counter}</Checkbox> */}

          <Checkbox color={"success"} value={paymentType} classNames={{ label: "text-lg" }}>{commonLocale.online}</Checkbox>
          <Checkbox onValueChange={handlePaymentTypeCounterChange} color={"success"} value={paymentType} classNames={{ label: "text-lg" }}>{commonLocale.counter}</Checkbox>


        </div>
      </motion.div>


      <div className='w-full flex justify-between items-center mb-2 gap-3'>

        <Button
          color='success'
          onClick={handleNewPostClick}
          className="w-1/2 py-6 text-md"
          endContent={
            <span>
              <PlusIcon width={24} height={24} />
            </span>
          }
        >
          <p>{commonLocale.add_more}</p>
        </Button>



        <Button
          color='success'
          onClick={handleCheckout}
          className="w-1/2 py-6 text-md"
          isLoading={loading}
          endContent={
            <span>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25" />
              </svg>
            </span>
          }
        >

          {<p>{commonLocale.checkout}</p>}

        </Button>


      </div>
      <ItemDeleteConfirmationModal
        lang={lang}
        isOpenModal={isOpen}
        onClose={onClose}
        handleConfirmDelete={handleConfirmDelete}
        commonLocale={commonLocale}
      />



      {/* <div className='w-full flex justify-center items-center mb-6'>

                <Button color="success" aria-label="add post" className='mx-2' onClick={handleOpenPaymentSuccess}>
                    Payment Success
                </Button>


                <Button color='warning' className='mx-2' onClick={handleOpenPaymentCancel}>
                    Payment Canceled
                </Button>



                <Button color='danger' className='mx-2' onClick={handleOpenPaymentFailed}>
                    Payment Failed
                </Button>


            </div> */}

    </div>

  )
}