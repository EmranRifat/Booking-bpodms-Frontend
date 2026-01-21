"use client"

import { Locale } from "@/dictionaries/dictionaty";
import { AddressLocale, CommonLocale, RecipientLocale, ServiceLocale, ValidationLocale } from "@/dictionaries/types";
import { Avatar, Button, useDisclosure } from "@heroui/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useFormik } from "formik";
import { Post, PostType } from "@/lib/store/post/types";
import { motion } from "framer-motion";
import { District, PostOffice, PoliceStation, PostOfficeMap, PoliceStationMap, DistrictMap, CountryMap } from "@/lib/store/address/types";
import { Country, Zone } from "@/lib/store/address/types";
import { Person, PersonStoreRequest, PersonType, PostUpdatePersonRequest } from "@/lib/store/person/types";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import SenderAddressHistoryModal from "../Modal/SenderAddressHistoryModal";
import { e_to_b } from "@/lib/utils/EnglishNumberToBengali";
import { PostService, ServiceState } from "@/lib/store/service/types";
import { AdditionalServiceState } from "@/lib/store/additional_service/types";
import { ServiceCalculationTable } from "../common/ServiceCalculationTable";
import { add_items_to_cart, create_cart } from "@/lib/store/cart/actions";
import { Cart, CartStoreRequest } from "@/lib/store/cart/types";
import { ToastContainer, toast } from 'react-toastify';
import { updatePostPerson } from "@/lib/store/post/actions";
import { useDistricts } from "@/lib/http/hooks/useFetchDistricts";
import { usePoliceStation } from "@/lib/http/hooks/useFetchPoliceStations";
import { usePostOffice } from "@/lib/http/hooks/usePostOffice";

export interface FinalizationComponentProps {
  user_id: number,
  cart: Cart,
  post: Post,
  lang: Locale,
  serviceLocale: ServiceLocale,
  addressLocale: AddressLocale,
  commonLocale: CommonLocale,
  validationLocale: ValidationLocale,
  persons: Person[],
  initial_sender: Person,
  services: ServiceState,
  additional_services: AdditionalServiceState,
  countries: Country[],
  countryMap: CountryMap
}


export default function FinalizationComponent({ user_id, cart, post, persons, lang, serviceLocale, addressLocale, initial_sender, commonLocale, countries, countryMap, services, validationLocale, additional_services }: FinalizationComponentProps) {

  const [sender, setSender] = useState<Person>(post.sender || initial_sender)
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [initialPersonType, setInitialPersonType] = useState<PersonType>(PersonType["SENDER"])
  const [activePersonType, setActivePersonType] = useState<PersonType>(PersonType["SENDER"])
  const router = useRouter()
  const searchParams = useSearchParams()

  let {
    isLoading: isDistrictLoading,
    isFetching: isDistrictFetching,
    isError: isDistrictError,
    data: districts,
    error: districtError,
  } = useDistricts();
  let {
    isLoading: policeStationLoading,
    isFetching: policeStationFetching,
    isError: isPoliceStationError,
    data: policeStations,
    error: policeStationError,
  } = usePoliceStation(sender.district_id || 0);
  let {
    isLoading: isPostOfficeLoading,
    isFetching: isPostOfficeFetching,
    isError: isPostOfficeError,
    data: postOffices,
    error: postOfficeError,
  } = usePostOffice(sender.police_station_id || 0);

  // // console.log(persons);
  // // console.log("sender", sender);

  useEffect(() => {
    const sender = persons.find(person => person.person_type.toUpperCase() === "SENDER");
    if (sender) {
      setSender(sender);
    }
    console.log("post", post)
  }, []);





  // // console.log("post data==>",post);
  const [loading, setLoading] = useState(false);


  const handlePreviousClick = () => {
    // props.setActiveStep(props.step - 1);

    let post_id = checkValidNumber(searchParams.get("post")) ? searchParams.get("post") : 'new'
    let recipient_id = checkValidNumber(searchParams.get("recipient")) ? searchParams.get("recipient") : 'new'
    let sender_id = checkValidNumber(searchParams.get("sender")) ? searchParams.get("sender") : 'new'
    let cart_id = checkValidNumber(searchParams.get("cart")) ? searchParams.get("cart") : 'new'
    window.location.href = `/recipient?post=${post_id}&recipient=${recipient_id}&sender=${sender_id}&cart=${cart_id}`

  };

  const handleRecipientChange = () => {
    setInitialPersonType(PersonType["RECIPIENT"]);
    onOpen();
  };
  const handleSenderChange = () => {
    setInitialPersonType(PersonType["SENDER"]);
    onOpen();
  };

  const handleClose = (is_set: boolean) => {
    // console.log("is_set", is_set);


    onClose();
  };


  const cartHasPost = () => {
    let hasPost = false;
    cart.posts.map((c_post) => {
      // console.log("post.id", c_post)
      if (c_post.id == post.id) {
        hasPost = true;
      } else {
        hasPost = false;
      }
      // console.log("hasPost", hasPost)
    });

    return hasPost;
  };


  const addToCart = async () => {
    setLoading(true);


    if (checkValidNumber(searchParams.get("post")) && checkValidNumber(searchParams.get("recipient"))) {
      if (checkValidNumber(searchParams.get("sender"))) {
        //  Sender Update to post
        const updated = await updatePostPerson(sender, post)
        // console.log("updated person to post", updated)
      } else {
        //  Sender add to post
        const updated = await updatePostPerson(sender, post)
        // console.log("updated person to post", updated)
      }
      let post_id = Number(searchParams.get("post"))
      let cart: CartStoreRequest = {
        user_id: user_id,
        cartDetail: "new cart",
        cartQuantity: 1,
        is_delete: 0,
        status_active: 1
      };

      let order_id = checkValidNumber(searchParams.get("order")) ? checkValidNumber(searchParams.get("order")) : 'new'

      if (checkValidNumber(searchParams.get("cart"))) {
        //  Param has cart id, dont create cart, check if cart has post
        const cart_id = Number(searchParams.get("cart"))
        if (cartHasPost()) {
          // cart already has this post, go to order page directly
        } else {
          // cart dont have this post, add items to cart

          const item_added = await add_items_to_cart(cart_id, post_id)
          console.log("items added", item_added)
        }

        window.location.href = `/cart?cart=${cart_id}&order=${order_id}`
      } else {
        //  param do not have any cart id or new in param, create new cart and add items
        const cart_id = await create_cart(cart)
        // console.log("cart id", cart_id)
        if (cart_id) {
          const item_added = await add_items_to_cart(cart_id, post_id)
          console.log("items added", item_added)
        }
        window.location.href = `/cart?cart=${cart_id}&order=${order_id}`
      }

    }
    setLoading(false);


  };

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

  const setIncomingSender = (person: Person) => {
    // console.log("set-sender setIncomingSender", person)
    setSender({ ...person, person_type: PersonType["SENDER"] })
  }

  const handleActivePersonType = (person: PersonType) => {
    setActivePersonType(person)
  }

  const calculate_total = () => {
    let total_value = Number(post.service_cost)
    let ad_service = post.additional_service_items
    ad_service.map(ser => {

      if (ser.selected) {
        total_value += Number(ser.cost)
      }
    });

    if (post.type == PostType["INTERNATIONAL"]) {
      // Electronic Charge
      total_value += 1
    }



    return total_value
  }


  const calculate_air_surcharge = (weight: number): number => {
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
      <div className="weight-details">
        <div className="w-full">
          <div>
            <motion.div
              className=""
              key="service"
              // transition={{ ease: "easeInOut" }}
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              transition={{ duration: 0.1, delay: 0 }}
            >
              <div className="flex justify-between items-center border-b border-postLight pb-2">
                <p className="text-xl font-bold text-postDarkest dark:text-postLightest">{serviceLocale.service}</p>
                {/* <div onClick={handleServiceChange} className="cursor-pointer">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth={2}
                                        stroke={"#d4d4d8"}
                                        className="w-6 h-6"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"
                                        />
                                    </svg>
                                </div> */}
              </div>

              <div className="py-2">
                <table className="border border-pdfLightHover dark:border-dgenDarkBorder w-full  text-postDark dark:text-postLight">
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
                      <td className="px-8 px-2">৳  {lang == "bn" ? e_to_b(`${Math.round(post.service_cost * .15)}`) : Math.round(post.service_cost * .15)}</td>
                    </tr> : ""}

                    {(post.service_id && (services[post.service_id].key == "7" || services[post.service_id].key == "8" || services[post.service_id].key == "9")) ? <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                      <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? "এয়ার সারচার্জ" : "Air Surcharge"}</td>
                      <td className="px-8 px-2">৳  {lang == "bn" ? e_to_b(`${calculate_air_surcharge(post.weight)}`) : calculate_air_surcharge(post.weight)}</td>
                    </tr> : ""}

                    {<tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                      <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? "ইলেকট্রনিক চার্জ" : "Electronic Charge"}</td>
                      <td className="px-8 px-2">৳  {lang == "bn" ? e_to_b(`1`) : 1}</td>
                    </tr>}

                    <tr>
                      <td className="px-8 border-r border-pdfLightHover dark:border-dgenDarkBorder">{lang == "bn" ? "মোট" : "Total"}</td>
                      <td className="px-8">৳ {lang == "bn" ? e_to_b(`${post.total_cost}`) : post.total_cost}</td>
                    </tr>


                  </tbody>
                </table>
              </div>
            </motion.div>
            <motion.div
              className="py-4"
              key="recipient"
              // transition={{ ease: "easeInOut" }}
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              transition={{ duration: 0.1, delay: 0.02 }}
            >
              <div className="flex justify-between items-center border-b border-postLight pb-2  text-postDark dark:text-postLight ">
                <p className="text-xl font-bold text-postDarkest dark:text-postLightest">
                  {addressLocale.recipient}
                </p>
                {post.type == "INTERNATIONAL" && <div className="flex">
                  <p className="text-bold text-lg gap-2 pr-3">{lang == 'bn' ? countryMap[`${post.country_id}`].bn_name : countryMap[`${post.country_id}`].name}</p>
                  <Avatar
                    size="md"
                    alt="Country Flag"
                    className="h-6 w-6"
                    src={`https://flagcdn.com/${countryMap[`${post.country_id}`].code.toLowerCase()}.svg`}
                  />

                </div>}
                {/* <div onClick={handleRecipientChange} className="cursor-pointer ">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke={"#d4d4d8"}
                    className="w-6 h-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"
                    />
                  </svg>
                </div> */}
              </div>
              <div className="py-2">

                <div>
                  <p>{post.recipient?.name} </p>
                  <p style={{ whiteSpace: "pre-line" }}>
                    {post.recipient?.address}{" "}
                  </p>
                  {post.type == PostType["DOMESTIC"] && <>
                    <p>{post.recipient?.post_office}</p>
                    <p>
                      {post.recipient?.police_station},{" "}
                      {post.recipient?.district}
                    </p>
                  </>}
                  {post.type == PostType["INTERNATIONAL"] && <>
                    <p>{post.recipient?.zone}</p>
                    <p>
                      {post.recipient?.country}
                    </p>
                  </>}
                  <p>
                    {addressLocale.mobile} :{" "}
                    {post.recipient?.phone}
                  </p>
                </div>

              </div>
            </motion.div>

            <motion.div
              className="py-4"
              key="sender"
              // transition={{ ease: "easeInOut" }}
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              transition={{ duration: 0.1, delay: 0.04 }}
            >
              <div className="flex justify-between items-center border-b border-postLight pb-2">
                <p className="text-xl font-bold ">
                  {addressLocale.sender}
                </p>

                {post.sender?.address.length === 0 && (
                  <div className="">
                    <Button
                      size="sm"
                      color="success"
                      isDisabled={false}
                      // isDisabled={props.step == 0 ? true : false}
                      onClick={handleSenderChange}
                      className="w-full text-md"
                    >
                      <span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                          className="w-6 h-6"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 4.5v15m7.5-7.5h-15"
                          />
                        </svg>
                      </span>
                      <p>{addressLocale.add_sender}</p>
                    </Button>
                  </div>
                )}

                <div onClick={handleSenderChange} className="cursor-pointer">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke={"#d4d4d8"}
                    className="w-6 h-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"
                    />
                  </svg>
                </div>
              </div>
              <div className="py-2">
                {sender?.id != 0 && (
                  <>
                    <p>{sender?.name} </p>
                    <p style={{ whiteSpace: "pre-line" }}>
                      {sender?.address}{" "}
                    </p>
                    <p>{sender?.post_office}</p>
                    <p>
                      {sender?.police_station},{" "}
                      {sender?.district}
                    </p>
                    <p>
                      {addressLocale.mobile} :{" "}
                      {sender?.phone}
                    </p>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        <div className="mb-6 flex gap-3">
          <Button
            color="success"
            isDisabled={false}
            // isDisabled={props.step == 0 ? true : false}
            onClick={handlePreviousClick}
            className="w-full py-6 text-md"
          >
            <span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.75 15.75L3 12m0 0l3.75-3.75M3 12h18"
                />
              </svg>
            </span>
            <p>{commonLocale.previous}</p>
          </Button>



          <Button
            onClick={addToCart}
            color="success"
            className="w-full py-6 text-md flex items-center"
            isLoading={loading}

          >
            {cartHasPost() ? (
              <p>{commonLocale.go_to_cart}</p>
            ) : (
              <p>{commonLocale.add_to_cart}</p>
            )}

            <span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"
                />
              </svg>
            </span>
          </Button>
        </div>
      </div>

      <SenderAddressHistoryModal
        lang={lang}
        validationLocale={validationLocale}
        person_to_set={sender}
        usePersonAddress={setIncomingSender}
        initialPersonType={initialPersonType}
        activePersonType={activePersonType}
        updateActivePersonType={handleActivePersonType}
        districts={districts || []}
        addressLocale={addressLocale}
        commonLocale={commonLocale}
        policeStations={policeStations || []}
        postOffices={postOffices || []}
        post={post}
        isOpen={isOpen}
        onHistoryModalClose={handleClose}
      />
      {/* {<NewAddressModal isOpen={isOpen} onClose={handleClose} personType={personType} />} */}
    </div>
  );
}