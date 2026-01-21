"use client"

import { Locale } from "@/dictionaries/dictionaty";
import { AddressLocale, CommonLocale, RecipientLocale, ServiceLocale, ValidationLocale } from "@/dictionaries/types";
import { Accordion, Button, RangeCalendar, RangeValue, TimeInput, useDisclosure, Selection, AccordionItem, TimeInputValue, Autocomplete, InputProps, AutocompleteItem, Avatar } from "@heroui/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useFormik } from "formik";
import { Post, PostType } from "@/lib/store/post/types";
import { motion } from "framer-motion";
import MaterialInput from "../common/MaterialInput";
import MaterialSelect from "../common/MaterialSelect";
import MaterialTextarea from "../common/MaterialTextarea";
import * as Yup from "yup"
import { useDateFormatter } from "@react-aria/i18n";
import { District, PostOffice, PoliceStation, PoliceStationMap, DistrictMap, CountryMap, PostOfficeMap, ZoneMap } from "@/lib/store/address/types";
import { Country, Zone } from "@/lib/store/address/types";
import { AddressType, DateTimeStamp, Person, PersonStoreRequest, PersonType, address_type_to_post_type, post_type_to_address_type } from "@/lib/store/person/types";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import RecipientAddressHistoryModal from "../Modal/RecipientAddressHistoryModal";
import { create_new_person, update_person } from "@/lib/store/person/actions";
import { ToastContainer } from "react-toastify";
import { updatePostPerson } from "@/lib/store/post/actions";
import { CalendarDate, DateValue, Time, ZonedDateTime, getLocalTimeZone, parseAbsoluteToLocal, today } from "@internationalized/date";
import { useDistricts } from "@/lib/http/hooks/useFetchDistricts";
import { usePoliceStation } from "@/lib/http/hooks/useFetchPoliceStations";
import { usePostOffice } from "@/lib/http/hooks/usePostOffice";
import { CountryPhoneCodeMap, get_country_map } from "@/lib/store/address/store";
import MaterialPhoneInput from "../common/MaterialPhoneInput";
import { e_to_b } from "@/lib/utils/EnglishNumberToBengali";



export interface RecipientComponentProps {
  post: Post,
  lang: Locale,
  recipientLocale: RecipientLocale,
  addressLocale: AddressLocale,
  commonLocale: CommonLocale,
  previous_persons: Person[],
  countries: Country[],
  countryMap: CountryMap,
  zones: Zone[],
  validationLocale: ValidationLocale
}


export default function RecipientComponent({ post, lang, previous_persons, recipientLocale, addressLocale, validationLocale, commonLocale, countries, countryMap, zones }: RecipientComponentProps) {
  const [recipient, setRecipient] = useState<Person>(post.recipient);
  const [dateRange, setDateRange] = useState<Selection>(new Set());
  const [fromTime, setFromTime] = useState<TimeInputValue>(new Time(post.recipient.start_time?.time?.hours, post.recipient.start_time?.time?.minutes));
  const [toTime, setToTime] = useState<TimeInputValue>(new Time(post.recipient.end_time?.time?.hours, post.recipient.end_time?.time?.minutes));
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [initialPersonType, setInitialPersonType] = useState<PersonType>(PersonType["RECIPIENT"])
  const [activePersonType, setActivePersonType] = useState<PersonType>(PersonType["RECIPIENT"])
  const router = useRouter()
  const searchParams = useSearchParams()
  let [availabilityDate, setAvailabilityDate] = useState<RangeValue<DateValue>>({
    start: post.recipient.start_time?.date?.year ? new CalendarDate(post.recipient.start_time.date?.year, post.recipient.start_time.date?.month, post.recipient.start_time.date?.day) : today(getLocalTimeZone()),
    end: post.recipient.end_time?.date?.year ? new CalendarDate(post.recipient.end_time.date?.year, post.recipient.end_time.date?.month, post.recipient.end_time.date?.day) : today(getLocalTimeZone()).add({ weeks: 1 }),
  });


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
  } = usePoliceStation(recipient.district_id || 0);
  let {
    isLoading: isPostOfficeLoading,
    isFetching: isPostOfficeFetching,
    isError: isPostOfficeError,
    data: postOffices,
    error: postOfficeError,
  } = usePostOffice(recipient.police_station_id || 0);


  const [loading, setLoading] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [addressError, setAddressError] = useState("");
  const [recipientComponentLoading, setRecipientComponentLoading] = useState(false);

  // const { mutate: person_store } = usePersonStore();
  // const { mutate: post_update_person } = usePostUpdatePerson();
  // const { mutate: update_person } = usePersonUpdate();


  let formatter = useDateFormatter({ dateStyle: "short", timeStyle: "long" });

  const formik = useFormik({
    initialValues: {
      name: recipient?.name || "",
      title: recipient?.title || "",
      phone: recipient?.phone || "",
      phone_code: "",
    },
    validationSchema: Yup.object({
      name: Yup.string().matches(/^[A-Za-z\s\u0980-\u09FF]+$/u, validationLocale.only_letter),
      // if post.type == PostType["INTERNATIONAL"]
      phone: Yup.lazy((value) => {
        if (post.type === PostType["INTERNATIONAL"]) {
          return Yup.string()
            .test('phone-length', function (value) {
              if (value && value.length) {
                const countryCode = countryMap[post.country_id].code; // Assume `countryCode` exists in form values
                const params = getPhoneValidationParams(countryCode);

                if (!params) return true; // If no country-specific rules, pass validation

                const { message, phoneLength, min, max, regex } = params;

                // Check dynamic regex
                if (regex && !regex.test(value)) {
                  return this.createError({ message });
                }

                // Check phone length constraints
                if (phoneLength) {
                  if (Array.isArray(phoneLength)) {
                    if (!phoneLength.includes(value.length)) {
                      return this.createError({ message });
                    }
                  } else {
                    if (value.length !== phoneLength) {
                      return this.createError({ message });
                    }
                  }
                } else if (min && max) {
                  if (value.length < min || value.length > max) {
                    return this.createError({ message });
                  }
                }
                return true;
              } else {
                return this.createError({ message: validationLocale.required_field });
              }
            });
        } else if (post.type === PostType["DOMESTIC"]) {
          return Yup.string()
            .length(11, validationLocale.length_eleven_digits)
            .matches(/^(01|০১)/, validationLocale.bd_phone)
            .matches(/^[0-9\u09E6-\u09EF]+$/, validationLocale.bd_phone);
        }
        // Fallback to a simple validation if no type is provided
        return Yup.string().nullable();
      }),
    }),

    onSubmit: async (values) => {
      if (recipient.address.length === 0) {
        setAddressError(validationLocale.required_field);
      } else if (recipient.address.length > 200) {
        setAddressError(validationLocale.max_letter);
      } else {
        let post_id = searchParams.get("post")
        // console.log("post id in search params = ", post_id)
        setLoading(true);

        let valid_post_id = checkValidNumber(searchParams.get("post"));
        if (!valid_post_id) {
          // console.log("not valid post id")
          return
        }

        console.log("valid post id")
        let valid_recipient_id = checkValidNumber(searchParams.get('recipient')) || recipient.id;
        console.log("valid_recipient_id", valid_recipient_id)
        // let start_time: DateTimeStamp = {
        //   date: {
        //     year: availabilityDate.start.year,
        //     month: availabilityDate.start.month,
        //     day: availabilityDate.start.day
        //   },
        //   time: {
        //     hours: fromTime.hour,
        //     minutes: fromTime.minute
        //   }
        // }
        // let end_time: DateTimeStamp = {
        //   date: {
        //     year: availabilityDate.end.year,
        //     month: availabilityDate.end.month,
        //     day: availabilityDate.end.day
        //   },
        //   time: {
        //     hours: toTime.hour,
        //     minutes: toTime.minute
        //   }
        // }
        if (valid_recipient_id) {
          // Update Recipient

          let person_update_request: PersonStoreRequest = {
            id: recipient.id,
            name: recipient.name,
            title: recipient.title,
            email: recipient.email,
            division: recipient.division,
            division_id: recipient.division_id,
            district: recipient.district,
            district_id: recipient.district_id,
            police_station: recipient.police_station,
            police_station_id: recipient.police_station_id,
            post_office: recipient.post_office,
            post_office_id: recipient.post_office_id,
            country: post.country,
            country_id: post.country_id,
            zone: post.zone,
            zone_id: post.zone_id,
            user_id: `${post.created_by}`,
            address: recipient.address,
            address_type: post_type_to_address_type(post.type),
            // start_time: start_time,
            // end_time: end_time,
            phone: recipient.phone,
            person_type: PersonType["RECIPIENT"],
          };

          const result_person = await update_person(person_update_request)
          // console.log("result person", result_person)
          if (result_person !== null) {
            const result_person_post_update = await updatePostPerson(result_person, post)
            console.log("result_person_post_update", result_person_post_update)

            setLoading(false)
            // props.setActiveStep(props.step + 1);
            let post_id = checkValidNumber(searchParams.get("post"))
              ? searchParams.get("post")
              : "new";
            let recipient_id = result_person.id;
            let sender_id = checkValidNumber(searchParams.get("sender"))
              ? searchParams.get("sender")
              : "new";
            let cart_id = checkValidNumber(searchParams.get("cart"))
              ? searchParams.get("cart")
              : "new";
            let url = `/finalization?post=${post_id}&recipient=${recipient_id}&sender=${sender_id}&cart=${cart_id}`
            // console.log("url", url)
            window.location.href = url;
          }


        } else {
          // Create Recipient and update Post
          let person_request: PersonStoreRequest = {
            name: recipient.name,
            title: recipient.title,
            email: recipient.email,
            division: recipient.division,
            division_id: recipient.division_id,
            district: recipient.district,
            district_id: recipient.district_id,
            police_station: recipient.police_station,
            police_station_id: recipient.police_station_id,
            post_office: recipient.post_office,
            post_office_id: recipient.post_office_id,
            country: post.country,
            country_id: post.country_id,
            zone: post.zone,
            zone_id: post.zone_id,
            user_id: `${post.created_by}`,
            address: recipient.address,
            address_type: post_type_to_address_type(post.type),
            // start_time: start_time,
            // end_time: end_time,
            phone: recipient.phone,
            person_type: recipient.person_type,
          };

          console.log("person_request", person_request)
          const result_person = await create_new_person(person_request)
          if (result_person !== null) {
            console.log("result person", result_person?.id)
            const result_person_post_update = await updatePostPerson(result_person, post)
            console.log("result_person_post_update", result_person_post_update)
            setLoading(false)
            // props.setActiveStep(props.step + 1);
            let post_id = checkValidNumber(searchParams.get("post"))
              ? searchParams.get("post")
              : "new";
            let recipient_id = result_person?.id;
            let sender_id = checkValidNumber(searchParams.get("sender"))
              ? searchParams.get("sender")
              : "new";
            let cart_id = checkValidNumber(searchParams.get("cart"))
              ? searchParams.get("cart")
              : "new";

            window.location.href = `/finalization?post=${post_id}&recipient=${recipient_id}&sender=${sender_id}&cart=${cart_id}`

          }


        }
      }
    },
  });
  const countryPhoneCodeMap: CountryPhoneCodeMap = get_country_map();


  const getPhoneValidationParams = (countryCode: string) => {
    const country = countryPhoneCodeMap[countryCode];
    if (!country) return null;

    let message: string = '';
    if (country.phoneLength && Array.isArray(country.phoneLength)) {
      console.log("country.phoneLength is array", country.phoneLength)
      message = `${validationLocale.must_be} `
      for (let i = 0; i < country.phoneLength.length; i++) {
        message += `${printNumber(lang, country.phoneLength[i])}`
        if (i < country.phoneLength.length - 1) {
          message += `, `
        }
      }
      message += ` ${validationLocale.letters_long}`
    }
    else if (country.phoneLength && !isNaN(country.phoneLength)) {
      console.log("country.phoneLength is number", country.phoneLength)
      message = `${validationLocale.must_be} ${printNumber(lang, country.phoneLength)} ${validationLocale.letters_long}`
    } else if (country.min && country.max) {
      message = `${validationLocale.must_be} ${printNumber(lang, country.min)} ${validationLocale.from} ${printNumber(lang, country.max)} ${validationLocale.letters_long}`
    }

    return {
      message: message,
      phoneLength: country.phoneLength ? country.phoneLength : 0,
      min: country.min ? country.min : 0,
      max: country.max ? country.max : 0,
      regex: new RegExp(`^[0-9]+$`), // Dynamic pattern based on country code prefix
    };
  };

  const printNumber = (lang: Locale, number: number) => {
    if (lang == "bn") {
      return e_to_b(`${number}`);
    } else {
      return number;
    }
  }


  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    formik.handleChange(e);
    setRecipient({
      ...recipient,
      name: e.target.value,
    })
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    formik.handleChange(e);
    setRecipient({
      ...recipient,
      title: e.target.value,
    })

  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    formik.handleChange(e);
    setRecipient({
      ...recipient,
      phone: e.target.value,
    })

  };

  const handleInternationalPhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    formik.handleChange(e);
    setRecipient({
      ...recipient,
      phone: e.target.value,
    })


  };
  const handleAddressChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setAddressError("");
    setRecipient({
      ...recipient,
      address: e.target.value,
    })

  };

  const handlePreviousClick = () => {
    // props.setActiveStep(props.step - 1);
    let post_id = checkValidNumber(searchParams.get('post'))
      ? searchParams.get('post')
      : "new";
    let recipient_id = checkValidNumber(searchParams.get('recipient'))
      ? searchParams.get('recipient')
      : "new";
    let sender_id = checkValidNumber(searchParams.get('sender'))
      ? searchParams.get('sender')
      : "new";
    let cart_id = checkValidNumber(searchParams.get('cart'))
      ? searchParams.get('cart')
      : "new";

    window.location.href = `/service?post=${post_id}&recipient=${recipient_id}&sender=${sender_id}&cart=${cart_id}`

  };

  const handleCountrySelectionChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    return false;
  };

  const handleZoneSelectionChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    return false;
  };

  const handleDistrictSelectionChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    if (e.target.value && districts && policeStations) {
      let selected_district = districts.filter(
        (district) => district.en_name == e.target.value
      )[0];
      // let police_stations = Object.values(policeStations).filter((police_station: PoliceStation) => police_station.en_name == selected_district.en_name)
      // // console.log("selected districts", selected_district)
      setRecipient({
        ...recipient,
        district: e.target.value,
        district_id: Number(selected_district.id),
      })

    }
  };

  const handlePoliceStationSelectionChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    // console.log("e.target.value", e.target.value);
    if (e.target.value && policeStations) {
      setRecipient({
        ...recipient,
        police_station: e.target.value,
        police_station_id: Number(
          policeStations.filter(
            (police_station) => police_station.en_name == e.target.value
          )[0].id
        ),
      })

    }
  };

  const handlePostOfficeSelectionChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    // console.log("e.target.value", e.target.value);
    if (e.target.value && postOffices) {
      setRecipient({
        ...recipient,
        post_office: e.target.value,
        post_office_id: Number(
          postOffices.filter(
            (office: PostOffice) => office.en_name == e.target.value.split("-")[0].trim()
          )[0].id
        ),
      })

    }
  };
  const handleActivePersonType = (person: PersonType) => {
    setActivePersonType(person)
  }

  const handleAddressModalOpen = () => {
    setAddressError("");
    onOpen();
  };
  const handleClose = (is_set: boolean, person: Person | null) => {
    // console.log("is_set", is_set);
    // console.log("person from modal", person);
    if (person) {
      setRecipient(person)
    }
    onClose()

    // let active_person_payload: SetPostActivePersonTypePayload = {
    //     personType: PersonType["RECIPIENT"],
    // };
    // dispatch({
    //     type: PostActions.SET_POST_ACTIVE_PERSON_TYPE,
    //     payload: active_person_payload,
    // });
    // onClose();
  };
  function convertDateString(dateString: string): string {
    // Split the input string by '-'
    const [year, month, day] = dateString.split('-');

    // Return the formatted date string
    return `${day}/${month}/${year}`;
  }
  function convertTimeString(timeString: string): string {
    // Split the input string by ':'
    let [hour, minute, second] = timeString.split(':').map(Number);

    // Determine AM or PM suffix
    const suffix = hour >= 12 ? 'PM' : 'AM';

    // Convert hour from 24-hour format to 12-hour format
    hour = hour % 12 || 12; // Convert 0 to 12 for midnight

    // Return the formatted time string
    return `${hour}:${minute.toString().padStart(2, '0')} ${suffix}`;
  }
  return (
    <div className="min-w-[25vw] max-w-[90vw] ">
      {post.type == PostType["INTERNATIONAL"] && (
        <motion.div
          className="pb-4 flex gap-2 justify-center items-center"
          key="country"
          // transition={{ ease: "easeInOut" }}
          initial={{ x: -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 300, opacity: 0 }}
          transition={{ duration: 0.1, delay: 0.04 }}
        >
          <div className="p-2 border-medium rounded-md w-full flex justify-between items-center border-postLight dark:border-postBorderDark">
            <p className="text-lg text-postDark">{`${addressLocale.recipient_country}`}</p>
            <div className="flex items-center">
              <p className="text-bold text-lg gap-2 pr-3">{lang == 'bn' ? countryMap[post.country_id].bn_name : countryMap[post.country_id].name}</p>
              <Avatar
                size="md"
                alt="Country Flag"
                className="h-6 w-6"
                src={`https://flagcdn.com/${countryMap[post.country_id].code.toLowerCase()}.svg`}
              />
            </div>
          </div>
        </motion.div>
      )}
      <div className="weight-details">
        {/* <p className="py-4">post type - {post.type}</p> */}
        <form onSubmit={formik.handleSubmit}>
          <motion.div
            className="pb-2"
            key="name"
            // transition={{ ease: "easeInOut" }}
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ duration: 0.1, delay: 0 }}
          >
            <MaterialInput
              id="name"
              name="name"
              isRequired={true}
              whenChange={handleNameChange}
              whenBlur={formik.handleBlur}
              value={recipient.name || ""}
              error={formik.errors.name || ""}
              type="text"
              label={`${recipientLocale.recipient_name} `}
            />
          </motion.div>

          <motion.div
            className="pb-2"
            key="title"
            // transition={{ ease: "easeInOut" }}
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ duration: 0.1, delay: 0 }}
          >
            <MaterialInput
              id="title"
              name="title"
              whenChange={handleTitleChange}
              whenBlur={formik.handleBlur}
              value={recipient.title || ""}
              error={formik.errors.title || ""}
              type="text"
              label={recipientLocale.recipient_title}
            />
          </motion.div>
          {post.type == "DOMESTIC" && (
            <>
              <motion.div
                className="pb-4"
                key="district"
                // transition={{ ease: "easeInOut" }}
                initial={{ x: -300, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 300, opacity: 0 }}
                transition={{ duration: 0.1, delay: 0.02 }}
              >
                <MaterialSelect
                  lang={lang}
                  label={`${recipientLocale.recipient_district}`}
                  id="district"
                  name="district"
                  isDisabled={false}
                  isRequired={true}
                  whenChange={handleDistrictSelectionChange}
                  items={districts}

                  value={
                    recipient.district?.length !== 0
                      ? `${recipient.district}`
                      : ""
                  }
                />
              </motion.div>
              <motion.div
                className="pb-4"
                key="police_station"
                // transition={{ ease: "easeInOut" }}
                initial={{ x: -300, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 300, opacity: 0 }}
                transition={{ duration: 0.1, delay: 0.04 }}
              >
                <MaterialSelect
                  lang={lang}
                  label={recipientLocale.recipient_Upazila_Thana}
                  id="policeStation"
                  name="policeStation"
                  isDisabled={recipient.district?.length == 0}
                  isRequired={true}
                  whenChange={handlePoliceStationSelectionChange}
                  items={
                    policeStations
                  }
                  value={
                    recipient.police_station?.length !== 0
                      ? `${recipient.police_station}`
                      : ""
                  }
                />
              </motion.div>
              <motion.div
                className="pb-4 "
                key="post_office"
                // transition={{ ease: "easeInOut" }}
                initial={{ x: -300, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 300, opacity: 0 }}
                transition={{ duration: 0.1, delay: 0.04 }}
              >
                <MaterialSelect
                  lang={lang}
                  label={addressLocale.recipient_postoffice}
                  id="post_office"
                  name="post_office"
                  isDisabled={recipient.police_station?.length == 0}
                  isRequired={true}
                  whenChange={handlePostOfficeSelectionChange}
                  items={
                    postOffices
                  }
                  value={
                    recipient.post_office?.length !== 0
                      ? `${recipient.post_office}`
                      : ""
                  }
                />
              </motion.div>
            </>
          )}
          {/* {post.type == PostType["INTERNATIONAL"] &&
                        (post.service_id == 7 ||
                            post.service_id == 8 ||
                            post.service_id == 9 ||
                            post.service_id == 10) && (
                            <motion.div
                                className="pb-4"
                                key="zone"
                                // transition={{ ease: "easeInOut" }}
                                initial={{ x: -300, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: 300, opacity: 0 }}
                                transition={{ duration: 0.1, delay: 0.02 }}
                            >
                                <MaterialSelect
                                    lang={lang}
                                    label={recipientLocale.recipient_zone}
                                    id="zone"
                                    name="zone"
                                    isDisabled={false}
                                    isRequired={false}
                                    whenChange={handleZoneSelectionChange}
                                    items={zones}
                                    value={
                                        post.zone.length !== 0
                                            ? `${post.zone}`
                                            : ""
                                    }
                                />
                            </motion.div>
                        )} */}


          <motion.div
            className="pb-1"
            key="address"
            // transition={{ ease: "easeInOut" }}
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ duration: 0.1, delay: 0.06 }}
          >

            <MaterialTextarea
              id="recipient-address"
              error=""
              isRequired={true}
              maxLength={200}
              rows={3}
              label={recipientLocale.recipient_address}
              name="address"
              value={recipient.address || ""}
              whenChange={handleAddressChange}
            />
          </motion.div>

          <motion.div
            className=""
            key="number"
            // transition={{ ease: "easeInOut" }}
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ duration: 0.1, delay: 0.08 }}
          >
            {post.type == "INTERNATIONAL" ?
              <div className="flex w-full justify-between">
                <div className="w-[11%]">
                  <MaterialInput
                    id="phone_code"
                    name="phone_code"
                    whenChange={() => { }}
                    whenBlur={() => { }}
                    value={`+${countryPhoneCodeMap[countryMap[post.country_id].code].phone_code} `}
                    error={""}
                    type="text"
                    label={addressLocale.phone_code}
                  />
                </div>

                <div className="w-[88%]">
                  <MaterialPhoneInput
                    id="phone"
                    name="phone"
                    whenChange={handleInternationalPhoneChange}
                    whenBlur={formik.handleBlur}
                    value={recipient.phone || ""}
                    error={formik.errors.phone || ""}
                    type="text"
                    label={recipientLocale.recipient_mobile}
                  />
                </div>


              </div>
              :
              <>
                {/* <MaterialInput
                  id="phone"
                  name="phone"
                  whenChange={handlePhoneChange}
                  whenBlur={formik.handleBlur}
                  value={recipient.phone || ""}
                  error={formik.errors.phone || ""}
                  type="number"
                  isRequired={true}
                  label={recipientLocale.recipient_mobile}
                /> */}

                <MaterialPhoneInput
                  id="phone"
                  name="phone"
                  whenChange={handlePhoneChange}
                  whenBlur={formik.handleBlur}
                  value={recipient.phone || ""}
                  error={formik.errors.phone || ""}
                  type="text"
                  isRequired={true}
                  label={recipientLocale.recipient_mobile}
                />

              </>}

          </motion.div>
          <p className="text-sm text-postRed mb-3">{phoneError}</p>






          <div className="my-4">
            <div
              className="w-full flex py-4 cursor-pointer"
              onClick={handleAddressModalOpen}
            >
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
                  d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                />
              </svg>
              <p className="pl-2 inline text-lg">
                {recipientLocale.recipient_prev_address}
              </p>
            </div>
          </div>

          <div className="mb-6 flex gap-3">
            <Button
              color="success"
              isDisabled={false}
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
              type="submit"
              color="success"
              className="w-full py-6 text-md"
              isLoading={loading}
            >
              <p>{commonLocale.next}</p>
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
        </form>

      </div>
      <ToastContainer />
      <RecipientAddressHistoryModal
        lang={lang}
        usePersonAddress={setRecipient}
        person_to_set={recipient}
        countries={countries}
        countryMap={countryMap}
        initialPersonType={PersonType["RECIPIENT"]}
        activePersonType={activePersonType}
        updateActivePersonType={handleActivePersonType}
        addressLocale={addressLocale}
        commonLocale={commonLocale}
        validationLocale={validationLocale}
        districts={districts || []}
        policeStations={policeStations || []}
        postOffices={postOffices || []}
        post={post}
        isOpen={isOpen}
        onHistoryModalClose={handleClose}
      />
    </div>
  );

}