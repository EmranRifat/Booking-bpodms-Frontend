"use client";

import {
  AdditionalServiceItem,
  AdditionalServiceItemStoreRequest,
  Post,
  PostStoreRequest,
  PostType,
  PostUpdateRequest,
  number_to_post_type,
} from "@/lib/store/post/types";
import { Key } from '@react-types/shared';
import { e_to_b } from "@/lib/utils/EnglishNumberToBengali";
import {
  Accordion,
  AccordionItem,
  Button,
  Checkbox,
  Input,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
  useDisclosure,
  Selection,
  Tabs,
  Tab,
  Autocomplete,
  InputProps,
  AutocompleteItem,
  Avatar,
  MenuTriggerAction,
} from "@heroui/react";
import { useFormik } from "formik";
import { motion } from "framer-motion";
import React, { ChangeEvent, useEffect, useState } from "react";
import * as Yup from "yup";
import MaterialInput from "../common/MaterialInput";
import MaterialSelect from "../common/MaterialSelect";
import MaterialTextarea from "../common/MaterialTextarea";
import { Locale } from "@/dictionaries/dictionaty";
import { useFilter } from "@react-aria/i18n";

import {
  CommonLocale,
  LoginLocale,
  ServiceLocale,
  ValidationLocale,
} from "@/dictionaries/types";
import {
  PostService,
  ServiceItem,
  ServiceItemMap,
  ServiceState,
  WeightRange,
  WeightRangeUnit,
  WeightUnit,
} from "@/lib/store/service/types";
import { create_new_post, update_post } from "@/lib/store/post/actions";
import { AdditionalServiceState, PostAdditionalService } from "@/lib/store/additional_service/types";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import { useRouter, useSearchParams } from "next/navigation";
import { Country, CountryMap, Zone, ZoneMap } from "@/lib/store/address/types";
import LoginModal from "../Modal/LoginModal";
import useDeviceDetect from "@/lib/hooks/custom/useDeviceDetect";
import SearchCountryComponent from "../Search/SearchCountryComponent";

export interface ServiceComponentProps {
  post_prop: Post;
  lang: Locale;
  serviceLocale: ServiceLocale;
  commonLocale: CommonLocale;
  loginLocale: LoginLocale;
  services_prop: ServiceState;
  additional_services: AdditionalServiceState;
  countries: Country[];
  countryMap: CountryMap;
  zones: Zone[];
  validationLocale: ValidationLocale;
}


export type FieldState = {
  selectedKey: Key | null;
  inputValue: string;
  items: Country[];
};


export default function ServiceComponent({
  post_prop,
  lang,
  serviceLocale,
  validationLocale,
  commonLocale,
  services_prop,
  additional_services,
  countries,
  countryMap,
  zones,
}: ServiceComponentProps) {
  const [totalCost, setTotalCost] = useState<number>(Number(post_prop.total_cost) || 0);
  const [emsVat, setEmsVat] = useState<number>(Number(post_prop.additional_service_items[6].cost) || 0);
  const [airSurcharge, setAirSurcharge] = useState<number>(Number(post_prop.additional_service_items[8].cost) || 0);
  const [wtUnit, setWtUnit] = useState<WeightUnit>(WeightUnit["KG"]);
  const { isMobile } = useDeviceDetect();
  const [services, set_services] = useState<ServiceState>(services_prop);
  const [post, set_post] = useState<Post>(post_prop);
  const [loading, setLoading] = useState(false);
  const [serviceError, setServiceError] = useState("");
  const [countryError, setCountryError] = useState("");
  const [serviceKeys, setServiceKeys] = useState<Selection>(new Set());
  const [addServiceKeys, setAddServiceKeys] = useState<Selection>();
  const [summaryKeys, setSummaryKeys] = useState<Selection>(new Set());
  const [insuranceError, setInsuranceError] = useState("");
  const {
    isOpen: isloginOpen,
    onOpen: onloginOpen,
    onClose: onloginClose,
  } = useDisclosure();


  const router = useRouter();
  const searchParams = useSearchParams();

  // useEffect(() => {
  //   console.log("post", post)
  // }, [post]);

  const formik = useFormik({
    validateOnChange: true,
    initialValues: {
      weight: post.weight || "",
    },
    validationSchema: Yup.object({
      weight: Yup.number()
        .typeError(validationLocale.required_field)
        .max(
          post.type == "INTERNATIONAL" ? 20000 : 30000,
          `ওজন ${post.type == "INTERNATIONAL" ? "20 kg" : "30 kg"}${validationLocale.max_weight
          }`
        )
        .moreThan(0, validationLocale.min_weight)
        .required({}),
    }),
    onSubmit: async (values) => {
      console.log("submit", post.country_id);
      if (!post.country_id && post.type == "INTERNATIONAL") {
        setCountryError(validationLocale.mandatory_selection);
        setLoading(false);
        return;
      }
      console.log("post", post.service_id);
      if (!post.service_id) {
        setServiceError(validationLocale.mandatory_selection);
        setLoading(false);
        return;
      }
      setLoading(true);
      let add_service_items: AdditionalServiceItem[]
      if (
        post.additional_service_items[3].selectable &&
        post.additional_service_items[3].selected &&
        post.additional_service_items[3].value == null
      ) {
        setInsuranceError(validationLocale.mandatory_selection);
        setLoading(false);
      } else {
        const total = calculate_total();
        // dispatch({ type: PostActions.SET_POST_TOTAL_COST, payload: { cost: total } })
        setInsuranceError("");
        // let active_person_payload: SetPostActivePersonTypePayload = {
        //     personType: PersonType["RECIPIENT"]
        // }
        // dispatch({ type: PostActions.SET_POST_ACTIVE_PERSON_TYPE, payload: active_person_payload })
        // props.setActiveStep(props.step + 1)


        // EMS. Add 15% vat to service cost
        // for (let i = 0; i < post.additional_service_items.length; i++) {
        //   if (post && post.service_id && services[post.service_id].key == "11") {
        //     if (post.additional_service_items[i].additional_service_id == 7) {
        //       post.additional_service_items[i].cost = emsVat.toString();
        //       post.additional_service_items[i].selected = true;
        //     }
        //   }
        //   if (post && post.service_id && services[post.service_id].key == "7" || services[post.service_id].key == "8" || services[post.service_id].key == "9") {
        //     // Add Air surcharge to total cost
        //     if (post.additional_service_items[i].additional_service_id == 9) {
        //       post.additional_service_items[i].cost = airSurcharge.toString();
        //       post.additional_service_items[i].selected = true;
        //     }
        //   }
        //   if (post.additional_service_items[i].additional_service_id == 6) {
        //     // add electronic charge
        //     post.additional_service_items[i].cost = "1";
        //     post.additional_service_items[i].selected = true;
        //   }
        // }



        let calculated_add_ser_cost = calculate_additional_service_total();
        // console.log("calculated_add_ser_cost", calculated_add_ser_cost)

        if (post.id == 0) {
          // Create Post
          let post_request: PostStoreRequest = {
            step: post.step,
            weight: post.weight,
            type: post.type,
            service_id: post.service_id,
            service_cost: post.service_cost,
            total_cost: total,
            additional_service_cost: calculated_add_ser_cost,
            weight_upper: post.weight_upper,
            weight_lower: post.weight_lower,
            description: post.description || "",
            service_name: services[post.service_id].name,
            service_bn_name: services[post.service_id].label,
            service_item_id: post.service_item_id,
            country: post.country,
            country_id: post.country_id,
            zone: post.zone,
            zone_id: post.zone_id,
          };

          // console.log("post req", post_request);
          // create new post
          const post_id = await create_new_post(
            post_request,
            post.additional_service_items
          );
          // console.log("post res", post_id);

          let recipient_id = checkValidNumber(searchParams.get("recipient"))
            ? searchParams.get("recipient")
            : "new";
          let sender_id = checkValidNumber(searchParams.get("sender"))
            ? searchParams.get("sender")
            : "new";
          let cart_id = checkValidNumber(searchParams.get("cart"))
            ? searchParams.get("cart")
            : "new";
          let route_recipient = `/recipient?post=${post_id}&recipient=${recipient_id}&sender=${sender_id}&cart=${cart_id}`;

          // console.log("route recipient", route_recipient)
          window.location.href = route_recipient;


        } else if (checkValidNumber(post.id)) {
          // Update Post
          let post_request: PostUpdateRequest = {
            id: post.id,
            step: post.step,
            weight: post.weight,
            type: post.type,
            service_id: post.service_id,
            service_cost: post.service_cost,
            total_cost: total,
            additional_service_cost: calculated_add_ser_cost,
            weight_upper: post.weight_upper,
            weight_lower: post.weight_lower,
            description: post.description || "",
            service_name: services[post.service_id].name,
            service_bn_name: services[post.service_id].label,
            service_item_id: post.service_item_id,
            country: post.country,
            country_id: post.country_id,
            zone: post.zone,
            zone_id: post.zone_id,
          };

          // console.log("post update req", post_request);
          // create new post
          const post_res = await update_post(
            post_request,
            post.additional_service_items
          );
          if (post_res) {
            // console.log("post res", post_res);

            let recipient_id = checkValidNumber(searchParams.get("recipient"))
              ? searchParams.get("recipient")
              : "new";
            let sender_id = checkValidNumber(searchParams.get("sender"))
              ? searchParams.get("sender")
              : "new";
            let cart_id = checkValidNumber(searchParams.get("cart"))
              ? searchParams.get("cart")
              : "new";
            let route_recipient = `/recipient?post=${post_res.id}&recipient=${recipient_id}&sender=${sender_id}&cart=${cart_id}`;
            // // console.log("route recipient", route_recipient)

            window.location.href = route_recipient;
          }
        }
      }
    },
  });

  const [fieldState, setFieldState] = useState<FieldState>({
    selectedKey: "",
    inputValue: "",
    items: countries,
  });

  const { startsWith } = useFilter({ sensitivity: "base" });

  const onCountrySelectionChange = (key: Key | null) => {
    console.log("onCountrySelectionChange", key)
    if (key) {
      setFieldState((prevState) => {
        let selectedItem = prevState.items.find((option) => option.name.toLowerCase() == key.toString().toLowerCase());

        return {
          inputValue: selectedItem?.name || "",
          selectedKey: key,
          items: countries.filter((item) => startsWith(item.name.toLowerCase(), selectedItem?.name.toLowerCase() || "")),
        };
      });
      let selected_country = countries.filter(
        (country) => country.name == key
      )[0];
      // // console.log("selected country", selected_country.name)

      let service_to_select = calculate_and_set_international_services(
        services,
        post.weight,
        selected_country.id,
        selected_country.zone_id
      );

      // // console.log("calculate_and_set_international_services result->", result)
      // if (service_to_select.service_id && services[service_to_select.service_id].key == "11") { // EMS Selected. Add vat 15%
      //   setEmsVat(Math.round(service_to_select.service_cost * .15))
      // }
      // if (service_to_select && (services[service_to_select.service_id].key == "7" || services[service_to_select.service_id].key == "8" || services[service_to_select.service_id].key == "9")) { // Need to calculate air surcharge
      //   let surcharge = calculate_air_surcharge_by_zone(post.weight, selected_country.zone_id)
      //   setAirSurcharge(surcharge)
      // }

      if (service_to_select.available_service_ids.length && (post.service_id && service_to_select.available_service_ids.includes(post.service_id))) {
        let service_range = calculate_new_service_range(
          services[service_to_select.service_id],
          post.weight
        );
        setWtUnit(service_range.unit)

        if (services && service_to_select && service_to_select.service_id && services[service_to_select.service_id].key == "11") { // EMS Selected. Add vat 15%
          let vat = Math.round(service_to_select.service_cost * .15)
          setEmsVat(vat)
          set_post({
            ...post,
            country: selected_country.name,
            country_id: selected_country.id,
            zone_id: selected_country.zone_id,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: service_to_select.service_id,
            service_cost: service_to_select.service_cost,
            total_cost: vat + service_to_select.service_cost + 1, // EMS vat, and electronic charge
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 7) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${vat}`
                }
              } else if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }

              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });
        }
        else if (services && service_to_select && service_to_select.service_id && (services[service_to_select.service_id].key == "7" || services[service_to_select.service_id].key == "8" || services[service_to_select.service_id].key == "9")) { // Need to calculate air surcharge
          let surcharge = calculate_air_surcharge_by_zone(post.weight, selected_country.zone_id)
          setAirSurcharge(surcharge)
          set_post({
            ...post,
            country: selected_country.name,
            country_id: selected_country.id,
            zone_id: selected_country.zone_id,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: service_to_select.service_id,
            service_cost: service_to_select.service_cost,
            total_cost: surcharge + service_to_select.service_cost + 1, // air surcharge, and electronic charge
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 9) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${surcharge}`
                }
              }
              else if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }
              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });

        }
        else if (services && service_to_select && service_to_select.service_id && services[service_to_select.service_id].key == "12" || services[service_to_select.service_id].key == "13") { // International Letter Selected.
          setAddServiceKeys(new Set());
          set_post({
            ...post,
            country: selected_country.name,
            country_id: selected_country.id,
            zone_id: selected_country.zone_id,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: service_to_select.service_id,
            service_cost: service_to_select.service_cost,
            total_cost: service_to_select.service_cost + 1, // electronic charge
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }
              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });
        }
        else {
          setAddServiceKeys(new Set(["2"]));
          set_post({
            ...post,
            country: selected_country.name,
            country_id: selected_country.id,
            zone_id: selected_country.zone_id,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: service_to_select.service_id,
            service_cost: service_to_select.service_cost,
            total_cost: service_to_select.service_cost + 1, // electronic charge
            additional_service_items: post.additional_service_items.map(add_item => add_item)
          });
        }

        // set_post({
        //   ...post,
        //   country: selected_country.name,
        //   country_id: selected_country.id,
        //   zone_id: selected_country.zone_id,
        //   // service_id: result.service_id,
        //   service_cost: service_to_select.service_cost,
        //   weight_lower: service_range.lower,
        //   weight_upper: service_range.upper,
        // });
      } else {
        set_post({
          ...post,
          service_id: 0,
          country: selected_country.name,
          country_id: selected_country.id,
          zone_id: selected_country.zone_id,
          service_cost: service_to_select.service_cost,
          // service_id: result.service_id,
          // service_cost: result.service_cost
        });
      }

    } else {
      setFieldState((prevState) => {
        let selectedItem = prevState.items[0];

        return {
          inputValue: "",
          selectedKey: selectedItem.name,
          items: countries,
        };
      });
    }

  };

  const onInputChange = (value: string) => {
    setFieldState((prevState) => ({
      inputValue: value,
      selectedKey: prevState.selectedKey,
      items: countries.filter((item) => startsWith(item.name.toLowerCase(), value.toLowerCase())),
    }));
  };

  // const onOpenChange = (isOpen: boolean, menuTrigger: MenuTriggerAction) => {
  //   if (menuTrigger === "manual" && isOpen) {
  //     setFieldState((prevState) => ({
  //       inputValue: prevState.inputValue,
  //       selectedKey: prevState.selectedKey,
  //       items: countries,
  //     }));
  //   }
  // };

  const handleOnCloseCountry = () => {
    console.log("handleOnCloseCountry")
  };

  const additional_service_set = (): Set<string> => {
    let selected = false;
    if (post && post.additional_service_items.length == 0) {
      post.additional_service_items.forEach((service) => {
        if (service.selected) {
          selected = true;
        }
      });
    }
    if (selected) {
      return new Set(["2"]);
    }
    else {
      return new Set();
    }
  }

  const handlePostTypeChange = (e: React.Key) => {
    console.log("post type", e)
    let _type = e == 'INTERNATIONAL' ? PostType["INTERNATIONAL"] : PostType["DOMESTIC"];
    set_post({
      ...post,
      type: _type,
    });
    if (_type == PostType["DOMESTIC"]) {
      setInternalSelectableServices(post.weight);
    } else if (_type == PostType["INTERNATIONAL"]) {
      setAddServiceKeys(new Set([""]));
      setInternationalSelectableServices(services, post.weight);
    }
  };

  const calculate_total = () => {

    let total_cost = 0;
    if (post.type == "DOMESTIC" && post.weight > 0 && post.weight <= 30000) {
      total_cost += Number(post.service_cost);
      let ad_services = post.additional_service_items;
      ad_services.map((service) => {
        if (service.selected) {
          total_cost += Number(service.cost);
        }
      });

    } else if (post.type == "INTERNATIONAL" && post.weight > 0 && post.weight <= 20000) {
      total_cost += Number(post.service_cost);
      let ad_services = post.additional_service_items;
      ad_services.map((service) => {
        if (service.selected) {
          total_cost += Number(service.cost);
        }
      });

    } else {
      total_cost
    }


    // if (post.service_id && services[post.service_id].key == "11") { // EMS. Add 15% vat to service cost
    //   total_cost += (Math.round(post.service_cost * .15))
    // }
    // if (post.service_id && (services[post.service_id].key == "7" || services[post.service_id].key == "8" || services[post.service_id].key == "9")) { // Surface parcel. Add Air surcharge to total cost
    //   total_cost += calculate_air_surcharge(post.weight)
    // }
    // // electronic charge
    // total_cost += 1

    return total_cost;
  };


  const inputProps: Pick<InputProps, "labelPlacement" | "classNames"> = {
    labelPlacement: "inside",
    classNames: {
      label:
        "text-small font-medium text-default-700 group-data-[filled-within=true]:text-default-700",
    },
  };


  const calculate_additional_service_total = () => {
    let total_value = 0;
    let ad_services = post.additional_service_items;

    ad_services.map((service) => {
      if (service.selected) {
        total_value += Number(service.cost);
      }
    });

    return total_value;
  };

  const calculate_new_service_range = (
    service: PostService,
    providedWeight: number | string,
  ): WeightRangeUnit => {
    let wt_range: WeightRangeUnit = {
      lower: 0,
      upper: 0,
      unit: service.weight_unit
    };

    // if (service.type === "1") {
    //     // // console.log("Service must be international");
    //     return wt_range; // Assuming type "1" is for internal services, and international services have a different type
    // }

    let weight = Number(providedWeight);

    if (!weight) {
      // // console.log("Weight should be present and under 20kg");
      return wt_range;
    }

    if (!service) {
      // // console.log("Service should be present and available");
      return wt_range;
    }

    if (!service.items || Object.keys(service.items).length === 0) {
      // // console.log("Service items should be present");
      return wt_range; // Early return if no items in service
    }



    let item = Object.values(service.items)[0]

    let weightLimitInGram = item.weight_unit === WeightUnit["KG"] ? item.weight_limit * 1000 : item.weight_limit;
    if (weight > weightLimitInGram) {
      wt_range.lower = 0.1;
      wt_range.upper = item.weight_limit;
      wt_range.unit = item.weight_unit
      return wt_range
    }

    // // console.log("item", item)
    let itemFixedWeightInGram =
      item.weight_unit === WeightUnit["KG"]
        ? item.fixed_weight * 1000
        : item.fixed_weight;
    // // console.log("itemFixedWeightInGram", itemFixedWeightInGram, weight)
    if (weight <= itemFixedWeightInGram) {
      let lower = 0.1;
      let upper = item.fixed_weight;
      // // console.log("service.type", service.type)
      if (service && service.type == "1") {
        // // console.log("domestic service", service.name)
        if (item.weight_unit == WeightUnit["KG"] && weight < 1000) {
          // // console.log("item.weight_unit kg", item.weight_unit)
          wt_range.lower = lower;
          wt_range.upper = upper * 1000;
          wt_range.unit = WeightUnit["G"]
          return wt_range;

        } else if (item.weight_unit == WeightUnit["G"] && weight > 1000) {
          // // console.log("item.weight_unit g", item.weight_unit)
          wt_range.lower = lower / 1000;
          wt_range.upper = upper / 1000;
          wt_range.unit = WeightUnit["KG"]
          return wt_range;
        }
        else {
          // // console.log("item.weight_unit g", item.weight_unit)
          wt_range.lower = lower;
          wt_range.upper = upper;
          wt_range.unit = item.weight_unit
          return wt_range;
        }
      } else {
        // // console.log("international service", service.name)
        if (item.weight_unit == WeightUnit["G"] && weight > 1000) {
          // // console.log("item.weight_unit kg", item.weight_unit)
          wt_range.lower = lower / 1000;
          wt_range.upper = upper / 1000;
          wt_range.unit = WeightUnit["KG"]
          return wt_range;

        } else {
          // // console.log("item.weight_unit kg", item.weight_unit)
          wt_range.lower = lower;
          wt_range.upper = upper;
          wt_range.unit = item.weight_unit
          return wt_range;
        }
      }

    } else {
      let extraWeight = weight - itemFixedWeightInGram;
      let rateWeightInGram =
        item.weight_unit === WeightUnit["KG"]
          ? item.rate_weight * 1000
          : item.rate_weight;
      let extraUnits = Math.ceil(extraWeight / rateWeightInGram);
      let lower = (extraUnits - 1) * rateWeightInGram + itemFixedWeightInGram;
      let upper = extraUnits * rateWeightInGram + itemFixedWeightInGram;

      if (service && service.type == "1") {
        if (item.weight_unit == WeightUnit["G"] && weight > 1000) {
          // // console.log("item.weight_unit g", item.weight_unit)
          wt_range.lower = lower / 1000;
          wt_range.upper = upper / 1000;
          wt_range.unit = WeightUnit["KG"]
          return wt_range;

        }
        else if (item.weight_unit == WeightUnit["KG"] && weight > 1000) {
          // // console.log("item.weight_unit kg", item.weight_unit)
          wt_range.lower = lower / 1000;
          wt_range.upper = upper / 1000;
          wt_range.unit = WeightUnit["KG"]
          return wt_range;
        }
        else {
          // // console.log("item.weight_unit kg", item.weight_unit)
          wt_range.lower = lower;
          wt_range.upper = upper;
          wt_range.unit = WeightUnit["G"]
          return wt_range;
        }
      } else {
        if (item.weight_unit == WeightUnit["G"] && weight > 1000) {
          // // console.log("item.weight_unit g", item.weight_unit)
          wt_range.lower = lower / 1000;
          wt_range.upper = upper / 1000;
          wt_range.unit = WeightUnit["KG"]
          return wt_range;

        }
        else {
          // // console.log("item.weight_unit kg", item.weight_unit)
          wt_range.lower = lower;
          wt_range.upper = upper;
          wt_range.unit = WeightUnit["G"]
          return wt_range;
        }
      }

    }

    // // console.log("Total cost:", totalCost);

  };


  const countryItems = countries
    .filter(country => country.name !== 'Bangladesh')
    .sort((a, b) => lang === "bn" ? a.bn_name.localeCompare(b.bn_name, 'bn') : 0);



  const handleWeightChange = (e: any) => {
    // console.log("handleWeightChange", e.target.value)
    if (e.target.value) {
      formik.handleChange(e);

      setServiceKeys(new Set(["1"]));
      setAddServiceKeys(new Set(["2"]));

      if (post.type && post.type == "DOMESTIC" && Number(e.target.value) <= 30000 && Number(e.target.value) >= 1) {
        setInternalSelectableServices(e.target.value);
      }
      else if (post.type == "INTERNATIONAL" && Number(e.target.value) <= 20000 && Number(e.target.value) >= 1) {
        // // console.log("international weight within range", e.target.value)
        // // console.log("services in weight change", services)
        let service_calculation_result: ServiceCalculationResult;
        if (post.country_id != 0) {

          // has country id
          // console.log("calculate_and_set_international_services");
          service_calculation_result = calculate_and_set_international_services(
            services,
            e.target.value,
            post.country_id,
            post.zone_id
          );

          // if (service_calculation_result && (services[service_calculation_result.service_id].key == "7" || services[service_calculation_result.service_id].key == "8" || services[service_calculation_result.service_id].key == "9")) { // Need to calculate air surcharge
          //   let surcharge = calculate_air_surcharge(e.target.value)
          //   setAirSurcharge(surcharge)
          // }

          // console.log("service to select country true", service_calculation_result);
        } else {
          // // console.log("setInternationalSelectableServices")
          service_calculation_result = setInternationalSelectableServices(
            services,
            e.target.value
          );
          // console.log("service to select country false", service_calculation_result);
        }
        // console.log("service_calculation_result", service_calculation_result);
        selectInternationalServiceToPost(
          service_calculation_result,
          Number(e.target.value)
        );
      }
      else if (
        post.type == "INTERNATIONAL" &&
        Number(e.target.value) > 20000
      ) {
        disableInternationalServices(services);
      }
    } else {
      set_post({ ...post, weight: 0, service_cost: 0, total_cost: 0 });
    }


  };

  const setInternalSelectableServices = (weight: number) => {
    // console.log("setting internal selactable services", weight)
    let selectableServiceId: number = 0;
    let serviceItemId: number = 0;
    let deselect_service_ids: number[] = []

    Object.entries(services).forEach(([key, value]) => {
      // // console.log("service", key, value)
      const isAvailable = Object.values(value.items).some((item) => {
        // // console.log("service Item", item)
        if (value.type == "1") {
          // Assuming "1" signifies an international service
          // // console.log("internal service", value.type)
          const weightLimit =
            item.weight_unit === WeightUnit.KG
              ? item.weight_limit * 1000
              : item.weight_limit;
          // // console.log("weightLimit", weightLimit)
          if (weight <= weightLimit) {
            // // console.log("selectable", weight <= weightLimit)
            if (selectableServiceId === 0) selectableServiceId = value.id; // Update selectable service ID if not set
            serviceItemId = item.id;
            return true; // This item makes the service selectable
          } else {
            // // console.log("selectable", weight <= weightLimit)
            deselect_service_ids.push(value.id)
            return false;
          }
        } else {
          return false;
        }
      });

      // Update the service's selectable property based on the availability
      services[key] = { ...value, selectable: isAvailable };
    });

    // console.log("deselect_service_ids", deselect_service_ids, select_service_id)
    // Dispatch an action to update the services in the Redux store
    set_services(services);

    // Dispatch the action to update the active service based on the first selectable service found
    let select_service_id = selectableServiceId;
    if (!deselect_service_ids.includes(post.service_id)) {
      select_service_id = post.service_id
    }

    let new_service = services[select_service_id];

    let service_cost = calculate_internal_service_cost(new_service, weight);

    let service_range = calculate_new_service_range(new_service, weight);
    // console."service_range in setInternalSelectableServices",service_range);
    setWtUnit(service_range.unit)
    // console.log("weight DOMESTIC", weight);

    set_post({
      ...post,
      weight: weight,
      service_id: select_service_id,
      service_item_id: serviceItemId,
      service_cost: service_cost,
      total_cost: service_cost + 1, // electronic charge
      weight_lower: service_range.lower,
      weight_upper: service_range.upper,
      type: PostType["DOMESTIC"],
    });
  };
  const selectInternationalServiceToPost = (
    serviceCalculationResult: ServiceCalculationResult,
    weight: number
  ) => {
    let result_service = services[serviceCalculationResult.service_id];
    let service_cost: number = serviceCalculationResult.service_cost;
    let service_range = calculate_service_range(result_service, weight);

    if (post.type == "DOMESTIC") {
      service_cost = calculate_internal_service_cost(result_service, weight);
      set_post({
        ...post,
        weight: weight,
        service_id: serviceCalculationResult.service_id,
        service_item_id: serviceCalculationResult.service_item_id,
        service_cost: service_cost,
        total_cost: service_cost + 1, // electronic charge
        weight_lower: service_range.lower,
        weight_upper: service_range.upper,
        additional_service_items: post.additional_service_items.map(add_item => {
          if (add_item.additional_service_id == 6) {
            return {
              ...add_item,
              selected: true,
              cost: `${1}`
            }
          } else {
            return add_item
          }
        })
      });
    } else if (post.country_id != 0 && post.type == "INTERNATIONAL") {
      // console.log("services", services);
      console.log("result_service", serviceCalculationResult.service_id, result_service);
      if (services && result_service && serviceCalculationResult.service_id && serviceCalculationResult.service_id != 0) {
        if (services[serviceCalculationResult.service_id].key == "11") { // EMS Selected. Add vat 15%
          // console.log("emsVat", emsVat);
          let vat = Math.round(service_cost * .15)
          setEmsVat(vat)
          // console.log("vat + service_cost + 1", vat + post.service_cost + 1);
          // let result_service_cost = calculate_international_service_cost_country_wise(services[post.service_id], weight, post.country_id, post.zone_id);
          set_post({
            ...post,
            weight: weight,
            total_cost: vat + serviceCalculationResult.service_cost + 1, // EMS vat, and electronic charge
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: serviceCalculationResult.service_id,
            service_cost: service_cost,
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 7) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${vat}`
                }
              } else if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }

              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });
        }
        else if ((services[serviceCalculationResult.service_id].key == "7" || services[serviceCalculationResult.service_id].key == "8" || services[serviceCalculationResult.service_id].key == "9")) { // Need to calculate air surcharge

          let surcharge = calculate_air_surcharge(weight)
          setAirSurcharge(surcharge)
          set_post({
            ...post,
            weight: weight,
            total_cost: surcharge + service_cost + 1,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: serviceCalculationResult.service_id,
            service_cost: service_cost,
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 9) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${surcharge}`
                }
              }
              else if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }
              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });

        }
        else if (services[serviceCalculationResult.service_id].key == "12" || services[serviceCalculationResult.service_id].key == "13") { // International Letter Selected.
          setAddServiceKeys(new Set());
          set_post({
            ...post,
            weight: weight,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: serviceCalculationResult.service_id,
            service_cost: service_cost,
            total_cost: service_cost + 1, // electronic charge
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }
              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });
        }
        else {
          setAddServiceKeys(new Set(["2"]));
          set_post({
            ...post,
            weight: weight,
            total_cost: service_cost + 1, // electronic charge
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: serviceCalculationResult.service_id,
            service_cost: service_cost,
            additional_service_items: post.additional_service_items.map(add_item => add_item)
          });
        }
      }

    }
    else {
      set_post({
        ...post,
        weight: weight,
        additional_service_items: post.additional_service_items.map(add_item => {
          if (add_item.additional_service_id == 6) {
            return {
              ...add_item,
              selected: true,
              cost: `${1}`
            }
          } else {
            return add_item
          }
        })
      });
    }


    // console.log("service_range in setInternalSelectableServices",service_range);


  };

  const setInternationalSelectableServices = (
    services: ServiceState,
    weight: number
  ): ServiceCalculationResult => {
    let updated_services = { ...services }
    let selectableServiceId: number = 0;
    let selectableServiceItemId: number = 0;
    let deselect_service_ids: number[] = []
    let available_service_ids: number[] = [];
    // // console.log("services in int selactable ", services)
    Object.entries(services).forEach(([serviceId, service]) => {
      // // console.log("service", service)
      let item = Object.values(service.items)[0]
      if (service.type == "2" && service.name !== "air_surcharge") {
        // Assuming "2" signifies an international service
        const weightLimit =
          item.weight_unit === WeightUnit["KG"]
            ? item.weight_limit * 1000
            : item.weight_limit;

        if (weight <= weightLimit) {
          if (selectableServiceId === 0) selectableServiceId = service.id; // Update selectable service ID if not set
          if (selectableServiceItemId === 0) selectableServiceItemId = item.id; // Update selectable service item ID if not set
          updated_services[service.id] = { ...services[serviceId], selectable: true };
          if (!available_service_ids.includes(service.id)) available_service_ids.push(service.id)
        } else {
          deselect_service_ids.push(service.id)
          updated_services[service.id] = { ...services[serviceId], selectable: false };
        }

      } else {
        updated_services[service.id] = { ...services[serviceId], selectable: false };
      }

    });

    // console.log("deselect_service_ids", deselect_service_ids, selectableServiceId)

    // let select_service_id = selectableServiceId;
    // if (!deselect_service_ids.includes(post.service_id)) {
    //   select_service_id = post.service_id
    // }


    // update the services in the state
    set_services(updated_services);
    return {
      service_item_id: selectableServiceItemId,
      service_cost: 0,
      service_id: selectableServiceId,
      deselect_service_ids: deselect_service_ids,
      available_service_ids: available_service_ids
    };
  };

  const disableInternationalServices = (services: ServiceState) => {
    Object.entries(services).forEach(([serviceId, service]) => {
      // // console.log("service", service)
      const isAvailable = Object.values(service.items).some((item) => {
        if (service.type == "2") {
          // Assuming "1" signifies an international service

          return false;
        } else {
          return false;
        }
      });

      // Update the service's selectable property based on the availability
      services[serviceId] = {
        ...service,
        selectable: isAvailable,
        selected: false,
      };
    });

    // update the services in the state
    set_services(services);
  };

  function is_within_item_weight_limit(weight: number, service: PostService): boolean {
    let is_within = true;
    Object.values(service.items).forEach((item) => {
      let weightLimit = item.weight_unit === WeightUnit["KG"] ? item.weight_limit * 1000 : item.weight_limit;
      is_within = weight <= weightLimit;

    })
    return is_within;
  }

  function is_service_available_in_country(service: PostService, country_id: number): boolean {
    let is_available = false;
    if (country_id != 0) {
      Object.values(service.items).forEach((item) => {
        if (item.country_id == country_id) {
          is_available = true;
        }
      })
    }
    return is_available;
  }

  const getDisabledServices = () => {
    let disabledKeys: string[] = [];
    // Use Object.entries to iterate over the ServiceState
    Object.entries(services).forEach(([key, service]) => {
      // Check if the service is not selectable
      // || !is_service_available_in_country(service, post.country_id)
      if (!service.selectable || !is_within_item_weight_limit(post.weight, service)) {
        // Add the key to the disabledKeys array
        disabledKeys.push(key);
      }
    });
    // Uncomment to log the disabled keys
    // // console.log("Disabled keys", disabledKeys);
    return disabledKeys;
  };



  const handleRegistryChange = (value: boolean) => {
    // console.log("handleRegistryChange", value);

    let _additional_service_item_cost = 0

    if (value == true && !post.additional_service_items[1].selected) {
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          if (additional_services[add_item.additional_service_id].name == "registry") {


            _additional_service_item_cost = parseFloat(`${additional_services[add_item.additional_service_id].cost}`)


            return {
              ...add_item,
              selected: true,
              cost: `${additional_services[add_item.additional_service_id].cost
                }`,
            };
          } else if (
            additional_services[add_item.additional_service_id].name == "gep"
          ) {
            return {
              ...add_item,
              selected: false,
            };
          } else if (
            additional_services[add_item.additional_service_id].name ==
            "ad_pod"
          ) {
            return {
              ...add_item,
              selectable: true,
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )

      set_post({
        ...post,
        // total_cost: post.total_cost + _additional_service_item_cost,
        additional_service_items: _additional_service_items
      });


    } else if (value == true && post.additional_service_items[1].selected) {
      let _gep_cost = 0
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          if (additional_services[add_item.additional_service_id].name == "registry") {

            _additional_service_item_cost = parseFloat(`${additional_services[add_item.additional_service_id].cost}`)

            return {
              ...add_item,
              selected: true,
              cost: `${additional_services[add_item.additional_service_id].cost
                }`,
            };
          } else if (
            additional_services[add_item.additional_service_id].name == "gep"
          ) {
            _gep_cost = parseFloat(`${additional_services[add_item.additional_service_id].cost}`)
            return {
              ...add_item,
              selected: false,
            };
          } else if (
            additional_services[add_item.additional_service_id].name ==
            "ad_pod"
          ) {
            return {
              ...add_item,
              selectable: true,
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )

      set_post({
        ...post,
        // total_cost: post.total_cost + _additional_service_item_cost - _gep_cost,
        additional_service_items: _additional_service_items
      });


    }

    else {
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          if (additional_services[add_item.additional_service_id].name == "registry") {


            _additional_service_item_cost = parseFloat(`${additional_services[add_item.additional_service_id].cost}`)


            return {
              ...add_item,
              selected: false,
            };
          } else if (
            additional_services[add_item.additional_service_id].name == "gep"
          ) {
            return {
              ...add_item,
              selected: false,
            };
          } else if (
            additional_services[add_item.additional_service_id].name ==
            "ad_pod"
          ) {
            return {
              ...add_item,
              selectable: false,
              selected: false,
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )

      set_post({
        ...post,
        // total_cost: post.total_cost - _additional_service_item_cost,
        additional_service_items: _additional_service_items
      });


    }

  };

  const handleInternationalRegistryChange = (value: boolean) => {
    // console.log("handleInternationalRegistryChange", value);
    let _additional_service_item_cost: number = 0
    if (value == true) {
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          if (
            additional_services[add_item.additional_service_id].name ==
            "international_registry"
          ) {
            if (post.additional_service_items[7].selected) {
              // selected. no need to add to total cost
              _additional_service_item_cost = 0
            } else {
              // not selected. add to total cost
              _additional_service_item_cost = parseFloat(`${additional_services[add_item.additional_service_id].cost}`)
            }
            return {
              ...add_item,
              selected: true,
              cost: `${additional_services[add_item.additional_service_id].fixed_cost}`,
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )
      set_post({
        ...post,
        total_cost: post.total_cost + _additional_service_item_cost,
        additional_service_items: _additional_service_items
      });
    } else {
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          if (
            additional_services[add_item.additional_service_id].name ==
            "international_registry"
          ) {
            if (post.additional_service_items[7].selected) {
              // selected. no need to add to total cost
              _additional_service_item_cost = 0
            } else {
              // not selected. add to total cost
              _additional_service_item_cost = parseFloat(`${additional_services[add_item.additional_service_id].cost}`)
            }

            return {
              ...add_item,
              selected: false,
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )
      set_post({
        ...post,
        total_cost: post.total_cost - _additional_service_item_cost,
        additional_service_items: _additional_service_items,
      });
    }

  };

  const handleDescriptionChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    // // console.log("handleDescriptionChange", e.target.value)
    set_post({
      ...post,
      description: e.target.value,
    });
  };

  const handleGepChange = (value: boolean) => {
    // console.log("handleGepChange", value);
    let _additional_service_item_cost: number = 0

    if (value == true && !post.additional_service_items[0].selected) {
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          // console.log("add_item", add_item);
          if (
            additional_services[add_item.additional_service_id].name ==
            "registry"
          ) {
            return {
              ...add_item,
              selected: false,
            };
          } else if (additional_services[add_item.additional_service_id].name == "gep") {
            // console.log("enter gep");
            _additional_service_item_cost = parseFloat(`${additional_services[add_item.additional_service_id].cost}`)

            return {
              ...add_item,
              selected: true,
              cost: `${additional_services[add_item.additional_service_id].cost
                }`,
            };
          } else if (
            additional_services[add_item.additional_service_id].name ==
            "ad_pod"
          ) {
            return {
              ...add_item,
              selectable: true,
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )
      set_post({
        ...post,
        // total_cost: post.total_cost + _additional_service_item_cost, // add GEP cost
        additional_service_items: _additional_service_items,
      });
    }
    else if (value == true && post.additional_service_items[0].selected) {
      let _registry_cost = 0
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          // console.log("add_item", add_item);
          if (
            additional_services[add_item.additional_service_id].name ==
            "registry"
          ) {
            _registry_cost = parseFloat(`${additional_services[add_item.additional_service_id].cost}`)
            return {
              ...add_item,
              selected: false,
            };
          } else if (additional_services[add_item.additional_service_id].name == "gep") {
            // console.log("enter gep");
            _additional_service_item_cost = parseFloat(`${additional_services[add_item.additional_service_id].cost}`)
            return {
              ...add_item,
              selected: true,
              cost: `${additional_services[add_item.additional_service_id].cost
                }`,
            };
          } else if (
            additional_services[add_item.additional_service_id].name ==
            "ad_pod"
          ) {
            return {
              ...add_item,
              selectable: true,
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )
      set_post({
        ...post,
        // total_cost: post.total_cost + _additional_service_item_cost - _registry_cost, // add GEP cost
        additional_service_items: _additional_service_items,
      });
    }

    else {
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          if (
            additional_services[add_item.additional_service_id].name ==
            "registry"
          ) {
            return {
              ...add_item,
              selected: false,
            };
          } else if (
            additional_services[add_item.additional_service_id].name == "gep"
          ) {
            _additional_service_item_cost = parseFloat(`${additional_services[add_item.additional_service_id].cost}`)
            return {
              ...add_item,
              selected: false,
            };
          } else if (
            additional_services[add_item.additional_service_id].name ==
            "ad_pod"
          ) {
            return {
              ...add_item,
              selectable: false,
              selected: false,
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )
      set_post({
        ...post,
        // total_cost: post.total_cost - _additional_service_item_cost, // subtract GEP cost
        additional_service_items: _additional_service_items,
      });
    }
  };

  const handleAdChange = (value: boolean) => {
    // // console.log("handleAdChange", value)
    let _additional_service_item_cost: number = 0
    if (value === true) {
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          if (
            additional_services[add_item.additional_service_id].name ==
            "ad_pod"
          ) {
            _additional_service_item_cost = parseFloat(`${additional_services[add_item.additional_service_id].cost}`)
            return {
              ...add_item,
              selected: true,
              cost: `${additional_services[add_item.additional_service_id].cost
                }`,
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )
      set_post({
        ...post,
        // total_cost: post.total_cost + _additional_service_item_cost, // add ad_pod cost
        additional_service_items: _additional_service_items,
      });
    } else {
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          if (
            additional_services[add_item.additional_service_id].name ==
            "ad_pod"
          ) {
            _additional_service_item_cost = parseFloat(`${additional_services[add_item.additional_service_id].cost}`)
            return {
              ...add_item,
              selected: false,
              cost: `0`,
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )
      set_post({
        ...post,
        // total_cost: post.total_cost - _additional_service_item_cost, // subtract ad_pod cost
        additional_service_items: _additional_service_items,
      });
    }
  };

  const handleInsuranceCheckboxChange = (value: boolean) => {
    // console.log("handleInsuranceCheckboxChange", post.additional_service_items[3].cost)
    setInsuranceError("");

    let _additional_service_item_cost: number = 0
    if (value === true) {
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          if (
            additional_services[add_item.additional_service_id].name ==
            "insurance"
          ) {
            _additional_service_item_cost = parseFloat(post.additional_service_items[3].cost)
            return {
              ...add_item,
              selected: true,
              cost: `${post.additional_service_items[3].cost}`,
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )
      set_post({
        ...post,
        // total_cost: post.total_cost + _additional_service_item_cost, // add insurance cost
        additional_service_items: _additional_service_items,
      });
    } else {
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          if (
            additional_services[add_item.additional_service_id].name ==
            "insurance"
          ) {
            _additional_service_item_cost = parseFloat(post.additional_service_items[3].cost)
            return {
              ...add_item,
              selected: false,
              cost: `0`,
              value: "",
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )
      set_post({
        ...post,
        // total_cost: post.total_cost - _additional_service_item_cost, // subtract insurance cost
        additional_service_items: _additional_service_items,
      });
    }
  };


  const handleInternationalInsuranceCheckboxChange = (value: boolean) => {
    let _additional_service_item_cost: number = 0
    setInsuranceError("");
    if (value === true) {
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          if (
            additional_services[add_item.additional_service_id].name ==
            "international_insurance"
          ) {
            if (post.additional_service_items[4].selected) {
              // selected. no need to add to total cost
              _additional_service_item_cost = 0
            } else {
              // not selected. add to total cost
              _additional_service_item_cost = parseFloat(`${additional_services[add_item.additional_service_id].fixed_cost}`)
            }

            return {
              ...add_item,
              selected: true,
              cost: `${post.additional_service_items[4].cost
                }`,
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )
      set_post({
        ...post,
        // total_cost: post.total_cost + _additional_service_item_cost,
        additional_service_items: _additional_service_items,
      });
    } else {
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          if (
            additional_services[add_item.additional_service_id].name ==
            "international_insurance"
          ) {
            _additional_service_item_cost = parseFloat(post.additional_service_items[4].cost)
            return {
              ...add_item,
              selected: false,
              value: "",
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )
      set_post({
        ...post,
        // total_cost: post.total_cost - _additional_service_item_cost,
        additional_service_items: _additional_service_items,
      });
    }

  };

  const getSelectedServices = () => {
    // // console.log("post.service_id", post.service_id)
    if (post.service_id === null) {
      // // console.log("post_state.activeServiceIndex", post_state.activeServiceIndex)
      return [];
    } else {
      // // console.log("post_state.activeServiceIndex", post_state.activeServiceIndex)
      return [`${post.service_id}`];
    }
  };

  const calculate_internal_service_cost = (
    service: PostService,
    providedWeight: number | string
  ): number => {
    let weight = Number(providedWeight);

    // Validation checks
    if (
      !weight ||
      weight > 30000 ||
      !service ||
      !service.selectable ||
      service.type === "2"
    ) {
      return 0;
    }

    let totalCost = 0;
    // // console.log("service", service)
    // Iterate through the service items to calculate the total cost
    Object.entries(service.items).forEach(([serviceItemId, item]) => {
      let _weight_limit_gram = item.weight_unit == WeightUnit.KG ? item.weight_limit * 1000 : item.weight_limit;
      let _fixed_wt_gram =
        item.weight_unit == WeightUnit.KG
          ? item.fixed_weight * 1000
          : item.fixed_weight;

      if (weight <= _fixed_wt_gram) {
        totalCost += item.fixed_cost; // Cost if within fixed weight
      } else if (weight <= _weight_limit_gram) {
        let extraWeight = weight - _fixed_wt_gram;
        let rateWeightUnit =
          item.weight_unit === WeightUnit.KG
            ? item.rate_weight * 1000
            : item.rate_weight;
        let extraUnits = Math.ceil(extraWeight / rateWeightUnit);
        let extraCost = extraUnits * item.rate_cost;
        totalCost += item.fixed_cost + extraCost; // Adding extra cost for weight overage
      } else {

        totalCost = 0
      }
      // console.log("weight", weight)
      // console.log(`${service.name} - ${item.id} - ${_weight_limit_gram} - gram`,)

    });
    // console.log("calculated_internal_service_cost", totalCost)
    return totalCost;
  };

  const calculate_international_service_cost = (
    service: PostService,
    providedWeight: number | string
  ): number => {
    if (!service) {
      // // console.log("Service should be present and available");
      return 0;
    }

    if (service.type === "1") {
      // // console.log("Service must be international");
      return 0; // Assuming type "1" is for internal services, and international services have a different type
    }

    let weight = Number(providedWeight);

    if (!weight || weight > 20000) {
      // // console.log("Weight should be present and under 20kg");
      return 0;
    }


    if (!service.items || Object.keys(service.items).length === 0) {
      // // console.log("Service items should be present");
      return 0; // Early return if no items in service
    }
    function check_service(
      item: ServiceItem,
      country_id: number,
      zone_id: number
    ): boolean {
      if (service.key == "7" || service.key == "8" || service.key == "9") {
        return item.zone_id === zone_id;
      } else if (
        service.key == "11" ||
        service.key == "12" ||
        service.key == "13"
      ) {
        return item.country_id === country_id;
      } else {
        return false;
      }
    }
    let totalCost = 0;
    Object.values(service.items).forEach((item) => {
      let itemWeightLimit =
        item.weight_unit === WeightUnit.KG
          ? item.fixed_weight * 1000
          : item.fixed_weight;

      if (weight <= itemWeightLimit) {
        totalCost += item.fixed_cost; // Cost if within fixed weight
      } else {
        let extraWeight = weight - itemWeightLimit;
        let rateWeightUnit =
          item.weight_unit === WeightUnit.KG
            ? item.rate_weight * 1000
            : item.rate_weight;
        let extraUnits = Math.ceil(extraWeight / rateWeightUnit);
        let extraCost = extraUnits * item.rate_cost;
        totalCost += item.fixed_cost + extraCost; // Adding extra cost for weight overage
      }
    });

    // // console.log("Total cost::::::: ->", totalCost);
    return totalCost;
  };

  const calculate_international_service_cost_country_wise = (
    service: PostService,
    providedWeight: number | string,
    country_id: number,
    zone_id: number
  ): number => {
    if (!service) {
      // // console.log("Service should be present and available");
      return 0;
    }

    if (service.type === "1") {
      // // console.log("Service must be international");
      return 0; // Assuming type "1" is for internal services, and international services have a different type
    }

    let weight = Number(providedWeight);

    if (!weight) {
      // // console.log("Weight should be present and under 20kg");
      return 0;
    }


    if (!service.items || Object.keys(service.items).length === 0) {
      // // console.log("Service items should be present");
      return 0; // Early return if no items in service
    }

    let totalCost = 0;

    // // console.log("country ID:", country_id);

    // Filter items by country_id and then iterate
    Object.values(service.items)
      .filter((item) => check_int_service(service, item, country_id, zone_id))
      .forEach((item) => {
        // // console.log("item", item)
        let weight_limit_gram = item.weight_unit == WeightUnit.KG ? item.weight_limit * 1000 : item.weight_limit;
        let fixed_weight_gram =
          item.weight_unit === WeightUnit.KG
            ? item.fixed_weight * 1000
            : item.fixed_weight;

        if (weight <= fixed_weight_gram) {
          totalCost += item.fixed_cost; // Cost if within fixed weight
        }
        else if (weight <= weight_limit_gram) {
          let extraWeight = weight - fixed_weight_gram;
          let rateWeightUnit =
            item.weight_unit === WeightUnit.KG
              ? item.rate_weight * 1000
              : item.rate_weight;
          let extraUnits = Math.ceil(extraWeight / rateWeightUnit);
          let extraCost = extraUnits * item.rate_cost;
          totalCost += item.fixed_cost + extraCost;
        }
        else {
          totalCost = 0
        }
      });

    // // console.log("Total cost:", totalCost);
    return totalCost;
  };

  const calculate_service_range = (service: PostService, weight: number) => {
    let wt_range: WeightRange = {
      lower: 0,
      upper: 0,
    };

    if (!service) return wt_range;

    if (service.type == "1" && weight > 30000) {
      return wt_range;
    }
    if (service.type == "2" && weight > 20000) {
      return wt_range;
    }
    if (weight == 0) {
      return wt_range;
    }

    Object.entries(service.items).forEach(([serviceItemId, item]) => {
      // // console.log("item", item)
      if (item.weight_unit == WeightUnit["KG"]) {
        // // console.log("service in KG", service.name)
        const fixed_weight = item.fixed_weight * 1000;
        const rate_weight = item.rate_weight * 1000;
        wt_range = get_weight_range(weight, fixed_weight, rate_weight);
      } else {
        // // console.log("service in GM", service.name)
        wt_range = get_weight_range(
          weight,
          item.fixed_weight,
          item.rate_weight
        );
      }
    });

    return wt_range;
  };

  const get_weight_range = (
    weight: number,
    fixed_weight: number,
    rate_weight: number
  ) => {
    let wt_range: WeightRange = {
      lower: 0,
      upper: 0,
    };
    if (weight < fixed_weight) {
      // // console.log("provided weight is lower than fixed wt")
      wt_range.lower = 0.1;
      wt_range.upper = fixed_weight;
    } else if (weight > fixed_weight) {
      // // console.log("provided weight is higher than fixed", fixed_weight)
      let remainder = weight - fixed_weight;
      // // console.log("remainder", remainder, rate_weight)
      let remainder_weight = Math.ceil(remainder / rate_weight);
      // // console.log("remainder weight", remainder_weight)
      wt_range.lower = (remainder_weight - 1) * rate_weight + fixed_weight;
      wt_range.upper = remainder_weight * rate_weight + fixed_weight;
    } else {
      wt_range.lower = 0.1;
      wt_range.upper = fixed_weight;
    }
    return wt_range;
  };

  // const handleZoneSelectionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
  //     if (e.target.value) {
  //         // console.log("zone -> ", e.target.value)
  //         let selected_zone = zones.filter(zone => zone.name == e.target.value)[0]
  //         // console.log("selected zone", selected_zone)

  //         let service_cost = calculate_international_service_cost(services[post.service_id], post.weight)

  //         let service_range = calculate_service_range(services[post.service_id], post.weight)

  //         set_post({
  //             ...post,
  //             zone: selected_zone.name,
  //             zone_id: selected_zone.id,
  //             service_cost: service_cost,
  //             weight_lower: service_range.lower,
  //             weight_upper: service_range.upper,
  //         })
  //     }

  // };


  function check_int_service(
    service: PostService,
    item: ServiceItem,
    country_id: number,
    zone_id: number
  ): boolean {
    if (service.key == "7" || service.key == "8" || service.key == "9") {
      return item.zone_id === zone_id;
    } else if (
      service.key == "11" ||
      service.key == "12" ||
      service.key == "13"
    ) {
      return item.country_id === country_id;
    } else {
      return false;
    }
  }

  const selectedCountry = countries.filter(country => country.id === post.country_id)[0];
  const selectedZone = zones.filter(zone => zone.id === post.zone_id)[0];

  const handleCountryChange = (country: Country) => {
    if (country) {
      setServiceKeys(new Set(["1"]));
      setCountryError("");
      // // console.log("country -> ", e.target.value)
      let selected_country = country
      // // console.log("selected country", selected_country.name)

      let service_to_select = calculate_and_set_international_services(
        services,
        post.weight,
        selected_country.id,
        selected_country.zone_id
      );

      // // console.log("calculate_and_set_international_services result->", result)
      // if (service_to_select.service_id && services[service_to_select.service_id].key == "11") { // EMS Selected. Add vat 15%
      //   setEmsVat(Math.round(service_to_select.service_cost * .15))
      // }
      // if (service_to_select && (services[service_to_select.service_id].key == "7" || services[service_to_select.service_id].key == "8" || services[service_to_select.service_id].key == "9")) { // Need to calculate air surcharge
      //   let surcharge = calculate_air_surcharge_by_zone(post.weight, selected_country.zone_id)
      //   setAirSurcharge(surcharge)
      // }

      if (service_to_select.available_service_ids.length && (post.service_id && service_to_select.available_service_ids.includes(post.service_id))) {
        let service_range = calculate_new_service_range(
          services[service_to_select.service_id],
          post.weight
        );
        setWtUnit(service_range.unit)

        if (services && service_to_select && service_to_select.service_id && services[service_to_select.service_id].key == "11") { // EMS Selected. Add vat 15%
          let vat = Math.round(service_to_select.service_cost * .15)
          setEmsVat(vat)
          set_post({
            ...post,
            country: selected_country.name,
            country_id: selected_country.id,
            zone_id: selected_country.zone_id,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: service_to_select.service_id,
            service_cost: service_to_select.service_cost,
            total_cost: vat + service_to_select.service_cost + 1, // EMS vat, and electronic charge
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 7) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${vat}`
                }
              } else if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }

              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });
        }
        else if (services && service_to_select && service_to_select.service_id && (services[service_to_select.service_id].key == "7" || services[service_to_select.service_id].key == "8" || services[service_to_select.service_id].key == "9")) { // Need to calculate air surcharge
          let surcharge = calculate_air_surcharge_by_zone(post.weight, selected_country.zone_id)
          setAirSurcharge(surcharge)
          set_post({
            ...post,
            country: selected_country.name,
            country_id: selected_country.id,
            zone_id: selected_country.zone_id,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: service_to_select.service_id,
            service_cost: service_to_select.service_cost,
            total_cost: surcharge + service_to_select.service_cost + 1, // air surcharge, and electronic charge
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 9) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${surcharge}`
                }
              }
              else if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }
              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });

        }
        else if (services && service_to_select && service_to_select.service_id && services[service_to_select.service_id].key == "12" || services[service_to_select.service_id].key == "13") { // International Letter Selected.
          setAddServiceKeys(new Set());
          set_post({
            ...post,
            country: selected_country.name,
            country_id: selected_country.id,
            zone_id: selected_country.zone_id,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: service_to_select.service_id,
            service_cost: service_to_select.service_cost,
            total_cost: service_to_select.service_cost + 1, // electronic charge
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }
              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });
        }
        else {
          setAddServiceKeys(new Set(["2"]));
          set_post({
            ...post,
            country: selected_country.name,
            country_id: selected_country.id,
            zone_id: selected_country.zone_id,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: service_to_select.service_id,
            service_cost: service_to_select.service_cost,
            total_cost: service_to_select.service_cost + 1, // electronic charge
            additional_service_items: post.additional_service_items.map(add_item => add_item)
          });
        }

        // set_post({
        //   ...post,
        //   country: selected_country.name,
        //   country_id: selected_country.id,
        //   zone_id: selected_country.zone_id,
        //   // service_id: result.service_id,
        //   service_cost: service_to_select.service_cost,
        //   weight_lower: service_range.lower,
        //   weight_upper: service_range.upper,SearchCountryComponent
        // });
      } else {
        set_post({
          ...post,
          service_id: 0,
          country: selected_country.name,
          country_id: selected_country.id,
          zone_id: selected_country.zone_id,
          service_cost: service_to_select.service_cost,
          // service_id: result.service_id,
          // service_cost: result.service_cost
        });
      }

    }
  }
  const handleCountrySelectionChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    if (e.target.value) {
      // // console.log("country -> ", e.target.value)
      let selected_country = countries.filter(
        (country) => country.name == e.target.value
      )[0];
      // // console.log("selected country", selected_country.name)

      let service_to_select = calculate_and_set_international_services(
        services,
        post.weight,
        selected_country.id,
        selected_country.zone_id
      );

      // // console.log("calculate_and_set_international_services result->", result)
      // if (service_to_select.service_id && services[service_to_select.service_id].key == "11") { // EMS Selected. Add vat 15%
      //   setEmsVat(Math.round(service_to_select.service_cost * .15))
      // }
      // if (service_to_select && (services[service_to_select.service_id].key == "7" || services[service_to_select.service_id].key == "8" || services[service_to_select.service_id].key == "9")) { // Need to calculate air surcharge
      //   let surcharge = calculate_air_surcharge_by_zone(post.weight, selected_country.zone_id)
      //   setAirSurcharge(surcharge)
      // }

      if (service_to_select.available_service_ids.length && (post.service_id && service_to_select.available_service_ids.includes(post.service_id))) {
        let service_range = calculate_new_service_range(
          services[service_to_select.service_id],
          post.weight
        );
        setWtUnit(service_range.unit)

        if (services && service_to_select && service_to_select.service_id && services[service_to_select.service_id].key == "11") { // EMS Selected. Add vat 15%
          let vat = Math.round(service_to_select.service_cost * .15)
          setEmsVat(vat)
          set_post({
            ...post,
            country: selected_country.name,
            country_id: selected_country.id,
            zone_id: selected_country.zone_id,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: service_to_select.service_id,
            service_cost: service_to_select.service_cost,
            total_cost: vat + service_to_select.service_cost + 1, // EMS vat, and electronic charge
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 7) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${vat}`
                }
              } else if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }

              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });
        }
        else if (services && service_to_select && service_to_select.service_id && (services[service_to_select.service_id].key == "7" || services[service_to_select.service_id].key == "8" || services[service_to_select.service_id].key == "9")) { // Need to calculate air surcharge
          let surcharge = calculate_air_surcharge_by_zone(post.weight, selected_country.zone_id)
          setAirSurcharge(surcharge)
          set_post({
            ...post,
            country: selected_country.name,
            country_id: selected_country.id,
            zone_id: selected_country.zone_id,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: service_to_select.service_id,
            service_cost: service_to_select.service_cost,
            total_cost: surcharge + service_to_select.service_cost + 1, // air surcharge, and electronic charge
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 9) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${surcharge}`
                }
              }
              else if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }
              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });

        }
        else if (services && service_to_select && service_to_select.service_id && services[service_to_select.service_id].key == "12" || services[service_to_select.service_id].key == "13") { // International Letter Selected.
          setAddServiceKeys(new Set());
          set_post({
            ...post,
            country: selected_country.name,
            country_id: selected_country.id,
            zone_id: selected_country.zone_id,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: service_to_select.service_id,
            service_cost: service_to_select.service_cost,
            total_cost: service_to_select.service_cost + 1, // electronic charge
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }
              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });
        }
        else {
          setAddServiceKeys(new Set(["2"]));
          set_post({
            ...post,
            country: selected_country.name,
            country_id: selected_country.id,
            zone_id: selected_country.zone_id,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            service_id: service_to_select.service_id,
            service_cost: service_to_select.service_cost,
            total_cost: service_to_select.service_cost + 1, // electronic charge
            additional_service_items: post.additional_service_items.map(add_item => add_item)
          });
        }

        // set_post({
        //   ...post,
        //   country: selected_country.name,
        //   country_id: selected_country.id,
        //   zone_id: selected_country.zone_id,
        //   // service_id: result.service_id,
        //   service_cost: service_to_select.service_cost,
        //   weight_lower: service_range.lower,
        //   weight_upper: service_range.upper,
        // });
      } else {
        set_post({
          ...post,
          service_id: 0,
          country: selected_country.name,
          country_id: selected_country.id,
          zone_id: selected_country.zone_id,
          service_cost: service_to_select.service_cost,
          // service_id: result.service_id,
          // service_cost: result.service_cost
        });
      }



    }
  };


  interface ServiceCalculationResult {
    service_item_id: number;
    service_id: number;
    service_cost: number;
    deselect_service_ids: number[];
    available_service_ids: number[];
  }


  const calculate_and_set_international_services = (
    services: ServiceState,
    weight: number,
    country_id: number,
    zone_id: number
  ): ServiceCalculationResult => {
    let selectableServiceId: number = 0;
    let selectableServiceCost: number = 0;
    let service_item_id: number = 0;
    let deselect_service_ids: number[] = [];
    let available_service_ids: number[] = [];
    let updated_services = { ...services };

    let previous_service_id = post.service_id;
    let previous_service_cost: number = 0;
    let previous_service_item_id: number = post.service_item_id;

    // Iterate over services
    Object.entries(services).forEach(([serviceId, service]) => {
      let current_service_cost: number = 0;
      if (!service.items) return;

      const isAvailable = Object.values(service.items).some((item) => {
        if (
          service.type == "2" &&
          service.name !== "air_surcharge" &&
          check_int_service(service, item, country_id, zone_id)
        ) {
          const weightLimit =
            item.weight_unit === WeightUnit["KG"]
              ? item.weight_limit * 1000
              : item.weight_limit;

          if (weight <= weightLimit) {
            let service_cost = calculate_international_service_cost_country_wise(
              service,
              weight,
              Number(country_id),
              Number(zone_id)
            );

            if (service_cost == 0) return false;

            service_item_id = item.id;
            current_service_cost = service_cost;

            // Add service to available list
            available_service_ids.push(service.id);

            // If the previous service is available, save its cost
            if (service.id === previous_service_id) {
              previous_service_cost = service_cost;
              previous_service_item_id = item.id;
            }

            // Select the first available service if no service is chosen yet
            if (selectableServiceId === 0) {
              selectableServiceId = service.id;
              selectableServiceCost = service_cost;
            }

            return true;
          } else {
            if (!deselect_service_ids.includes(service.id)) {
              deselect_service_ids.push(service.id);
            }
            return false;
          }
        } else {
          return false;
        }
      });

      // Update service state
      updated_services[service.id] = {
        ...updated_services[service.id],
        selectable: isAvailable,
        temp_cost: isAvailable ? current_service_cost : 0,
      };
    });

    // **Determine the final selected service**
    let final_service_id = selectableServiceId;
    let final_service_cost = selectableServiceCost;
    let final_service_item_id = service_item_id;

    // If the previous service is available, use it instead
    if (available_service_ids.includes(previous_service_id)) {
      final_service_id = previous_service_id;
      final_service_cost = previous_service_cost;
      final_service_item_id = previous_service_item_id;
    }

    // **Update the services state**
    set_services(updated_services);

    return {
      service_item_id: final_service_item_id,
      service_cost: final_service_cost,
      service_id: final_service_id,
      deselect_service_ids: deselect_service_ids,
      available_service_ids: available_service_ids,
    };
  };

  const get_internal_service_cost = (service: PostService, weight: number) => {
    let cost: string | number = "";
    if (lang == "bn") {
      cost = e_to_b(`${calculate_internal_service_cost(service, post.weight)}`);
    } else {
      cost = calculate_internal_service_cost(service, post.weight);
    }
    return cost;
  };

  const get_international_service_cost = (
    service: PostService,
    weight: number
  ) => {
    if (post.country_id != 0) {
      let cost: string | number = "";
      if (lang == "bn") {
        cost = e_to_b(
          `${calculate_international_service_cost(service, weight)}`
        );
      } else {
        cost = calculate_international_service_cost(service, post.weight);
      }
      // // console.log("cost - ", service.label, cost)
      return cost;
    } else {
      return 0;
    }
  };

  const findServiceIdByKey = (services: ServiceState, key: number) => {
    // Loop through each service in the map
    for (const [id, service] of Object.entries(services)) {
      // Check if the current service's name matches the given serviceName
      if (service.key === `${key}`) {
        // Return the id (converted to number if necessary)
        return Number(id);
      }
    }

    // If no service is found with the given name, return undefined
    return 0;
  };

  const handleServiceSelectionChange = (selection: Selection) => {
    // // console.log("data selection", selection)
    // // console.log("data selection type", typeof (selection))
    let selection_array = Array.from(selection);
    // // console.log("selection_array", selection_array)
    if (selection_array.length == 0) {
      setServiceError("");
    } else if (selection_array.join("") == "all") {
      // // console.log("all selected")
    } else {
      setServiceError("");
      let index_of_service = findServiceIdByKey(
        services,
        Number(selection_array[selection_array.length - 1])
      );

      let weight_range = calculate_service_range(services[index_of_service], post.weight);
      // console.log("weight_range", weight_range)

      let service_cost = 0;
      if (post.type == "DOMESTIC") {
        service_cost = calculate_internal_service_cost(
          services[index_of_service],
          post.weight
        );
        set_post({
          ...post,
          weight_lower: weight_range.lower,
          weight_upper: weight_range.upper,
          service_id: index_of_service,
          service_cost: service_cost,
          total_cost: service_cost + 1, // Election charge
          additional_service_items: post.additional_service_items.map(add_item => {
            if (add_item.additional_service_id == 6) {
              return {
                ...add_item,
                selected: true,
                cost: `${1}`
              }
            } else {
              return {
                ...add_item,
                selected: false,
              }
            }
          })
        });
      } else if (post.type == "INTERNATIONAL") {
        service_cost = calculate_international_service_cost_country_wise(
          services[index_of_service],
          post.weight,
          post.country_id,
          post.zone_id
        );
        if (index_of_service && services[index_of_service].key == "11") { // EMS Selected. Add vat 15%
          let vat = Math.round(service_cost * .15)
          setEmsVat(vat)
          set_post({
            ...post,
            weight_lower: weight_range.lower,
            weight_upper: weight_range.upper,
            service_id: index_of_service,
            service_cost: service_cost,
            total_cost: service_cost + vat + 1, // EMS Vat and Electronic Charge
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 7) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${vat}`
                }
              } else if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }

              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });
        }
        else if (index_of_service && (services[index_of_service].key == "7" || services[index_of_service].key == "8" || services[index_of_service].key == "9")) { // Need to calculate air surcharge
          let surcharge = calculate_air_surcharge(post.weight)
          setAirSurcharge(surcharge)
          set_post({
            ...post,
            weight_lower: weight_range.lower,
            weight_upper: weight_range.upper,
            service_id: index_of_service,
            service_cost: service_cost,
            total_cost: service_cost + surcharge + 1, // Air Surcharge and Electronic Charge
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 9) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${surcharge}`
                }
              }
              else if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }
              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });

        }
        else if (index_of_service && services[index_of_service].key == "12" || services[index_of_service].key == "13") { // International Letter Selected.
          setAddServiceKeys(new Set());
          set_post({
            ...post,
            weight_lower: weight_range.lower,
            weight_upper: weight_range.upper,
            service_id: index_of_service,
            service_cost: service_cost,
            total_cost: service_cost + 1, // Electronic Charge
            additional_service_items: post.additional_service_items.map(add_item => {
              if (add_item.additional_service_id == 6) {
                return {
                  ...add_item,
                  selected: true,
                  cost: `${1}`
                }
              }
              else {
                return {
                  ...add_item,
                  selected: false,
                }
              }
            })
          });
        }
        else {
          setAddServiceKeys(new Set(["2"]));
          set_post({
            ...post,
            weight_lower: weight_range.lower,
            weight_upper: weight_range.upper,
            service_id: index_of_service,
            service_cost: service_cost,
            total_cost: service_cost + 1,
            additional_service_items: post.additional_service_items.map(add_item => add_item)
          });
        }
      }
    }
  };

  const handlePreviousClick = () => {
    // props.setActiveStep(props.step - 1)
    router.push("/")
  };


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

  const calculate_air_surcharge_by_zone = (weight: number, zone_id: number): number => {
    let air_surcharge_service = services[10];
    // console.log("weight", weight)
    // console.log("air_surcharge_service", air_surcharge_service, post.zone_id)
    let air_surcharge = 0;
    Object.values(air_surcharge_service.items).map((item) => {
      if (item.zone_id == zone_id) {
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

  const setCountrySearchError = (isError: boolean) => {
    if (isError) {
      setCountryError(validationLocale.mandatory_selection);
    } else {
      setCountryError("");
    }

  }


  const handleInsuranceChange = (e: any) => {
    let ins_no = Number(e.target.value);
    // console.log("ins no", ins_no);
    let total_value = 0;

    if (ins_no < 20001 && ins_no > -1) {
      setInsuranceError("");
      if (ins_no > 0 && ins_no <= 1000) {
        // // console.log("provided weight is lower than fixed wt")
        total_value += 10;
      }
      else if (ins_no > 1000 && ins_no <= 20000) {
        // // console.log("provided weight is higher than fixed")
        total_value = 10;
        // // console.log("total value upto fixed", total_value)
        let remainder = ins_no - 1000;
        // // console.log("remainder", remainder)
        let remainder_weight = Math.ceil(remainder / 1000);
        // // console.log("remainder weight", remainder_weight)
        let remainder_cost = remainder_weight * 10;
        // // console.log("remainder_cost", remainder_cost)
        total_value += remainder_cost;
        // // console.log("total_value", total_value)
      } else {
        total_value = 0;
      }

      // console.log("total insurance cost", total_value)
      let _previous_insurance_value = 0;
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          if (additional_services[add_item.additional_service_id].name == "insurance") {
            _previous_insurance_value = parseFloat(add_item.cost);
            return {
              ...add_item,
              cost: `${total_value}`,
              value: `${ins_no}`,
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )
      if (total_value > 0) {
        set_post({
          ...post,
          total_cost: post.total_cost + total_value - _previous_insurance_value,
          additional_service_items: _additional_service_items,
        });
      }

      // dispatch({ type: PostActions.SET_INSURANCE_COST, payload: { cost: total_value } })
      // dispatch({ type: PostActions.SET_INSURANCE_VALUE, payload: { value: ins_no } })
    } else {
      setInsuranceError("ইনস্যুরেন্স ১ থেকে ২০,০০০ পর্যন্ত হতে পারে");
    }
  }

  const handleInternationalInsuranceChange = (e: any) => {
    let ins_no = Number(e.target.value);
    // // console.log("ins no", ins_no);
    let total_value = 0;

    if (ins_no < 10001 && ins_no > -1) {
      setInsuranceError("");
      if (ins_no > 0 && ins_no < 500) {
        // // console.log("provided weight is lower than fixed wt")
        total_value += 20;
      }
      else if (ins_no > 500 && ins_no <= 10000) {
        // // console.log("provided weight is higher than fixed")
        total_value = 20;
        // // console.log("total value upto fixed", total_value)
        let remainder = ins_no - 500;
        // // console.log("remainder", remainder)
        let remainder_weight = Math.ceil(remainder / 500);
        // // console.log("remainder weight", remainder_weight)
        let remainder_cost = remainder_weight * 10;
        // // console.log("remainder_cost", remainder_cost)
        total_value += remainder_cost;
        // // console.log("total_value", total_value)
      } else {
        total_value = 0;
      }

      let _previous_insurance_value = 0;
      let _additional_service_items = post.additional_service_items.map(
        (add_item: AdditionalServiceItem) => {
          if (
            additional_services[add_item.additional_service_id].name ==
            "international_insurance"
          ) {
            _previous_insurance_value = parseFloat(add_item.cost);
            return {
              ...add_item,
              cost: `${total_value}`,
              value: `${ins_no}`,
            };
          } else {
            return {
              ...add_item,
            };
          }
        }
      )
      if (total_value > 0) {
        set_post({
          ...post,
          total_cost: post.total_cost + total_value - _previous_insurance_value,
          additional_service_items: _additional_service_items,
        });
      }


      // dispatch({ type: PostActions.SET_INSURANCE_COST, payload: { cost: total_value } })
      // dispatch({ type: PostActions.SET_INSURANCE_VALUE, payload: { value: ins_no } })
    } else {
      setInsuranceError("ইনস্যুরেন্স ১ থেকে ১০,০০০ পর্যন্ত হতে পারে");
    }
  };
  const get_service_name = (name: string) => {
    if (name in serviceLocale) {
      // TypeScript knows that key is a property of ServiceLocale because of the runtime check
      let service_local_name = serviceLocale[name as keyof ServiceLocale];
      return service_local_name;
    } else {
      console.warn(`Key "${name}" is not a property of ServiceLocale.`);
      return "";
    }
  };


  return (
    <div>
      <div className="service-details ">
        {/* <p>{post.additional_service_items.length}</p> */}
        <form onSubmit={formik.handleSubmit}>
          <div className="mb-4 flex justify-center items-center">
            <Tabs color={"warning"} aria-label="Post Type" radius="full" size="lg" onSelectionChange={handlePostTypeChange} selectedKey={post.type}>
              <Tab key="DOMESTIC" title={serviceLocale.domestic} />
              <Tab key="INTERNATIONAL" title={serviceLocale.international} />
            </Tabs>
          </div>
          {/* <div className="my-4 flex justify-center items-center">
            <p
              className={`mr-4 text-lg font-bold  ${post.type == "INTERNATIONAL"
                ? "text-postBorder"
                : "text-black"
                }`}
            >
              {serviceLocale.domestic}
            </p>
            <Switch
              isSelected={post.type == "INTERNATIONAL"}
              onValueChange={handlePostTypeChange}
              defaultSelected
              color="success"
              classNames={{
                wrapper: "bg-postGreen",
              }}
            >
              <div className="flex items-end ">
                <p
                  className={`mr-4 text-lg font-bold ${post.type == "DOMESTIC"
                    ? "text-postBorder"
                    : "text-black"
                    }`}
                >
                  {serviceLocale.international}
                </p>
              </div>
            </Switch>
          </div> */}

          <motion.div
            className="mb-2 text-postDark  dark:text-postLight"
            key="serv"
            // transition={{ ease: "easeInOut" }}
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ duration: 0.1, delay: 0.01 }}
          >
            <MaterialInput
              id="weight"
              name="weight"
              whenChange={handleWeightChange}
              whenBlur={formik.handleBlur}
              value={`${(`${post.weight}` == '' || post.weight <= 0) ? '' : `${post.weight}`}`}
              error={formik.errors.weight || ""}
              type="number"
              label={`${serviceLocale.weight} ${serviceLocale.gram}`}
            />
          </motion.div>

          {post.type == "INTERNATIONAL" && (
            // isFetching ? <div>Loading Countries...</div> :
            <motion.div
              className="mb-2 "
              key="int_type"
              // transition={{ ease: "easeInOut" }}
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              transition={{ duration: 0.1, delay: 0 }}
            >

              <SearchCountryComponent
                lang={lang}
                serviceLocale={serviceLocale}
                commonLocale={commonLocale}
                countries={countryItems}
                countryMap={countryMap}
                zones={zones}
                selectedCountry={selectedCountry}
                selectedZone={selectedZone}
                onCountryChange={handleCountryChange}
                error={countryError}
                setError={setCountrySearchError}
              />
              {/* <MaterialSelect
                label={`${serviceLocale.recipient_country}`}
                id="country"
                lang={lang}
                name="country"
                isDisabled={false}
                isRequired={true}
                whenChange={handleCountrySelectionChange}
                items={countryItems}
                value={post.country || ""}
              /> */}
              {/* <Autocomplete
                className="col-span-12 mt-2"
                radius="sm"
                // shouldCloseOnBlur={false}
                inputValue={fieldState.inputValue}
                items={fieldState.items}
                selectedKey={fieldState.selectedKey}
                // onInputChange={onInputChange}
                // onOpenChange={onOpenChange}
                onSelectionChange={onCountrySelectionChange}
                variant="bordered"
                inputProps={{
                  classNames: inputProps.classNames,
                }}
                label={<p className="text-lg">{serviceLocale.recipient_country}</p>}
                labelPlacement="inside"
                name="country"
                showScrollIndicators={false}
              // onClose={handleOnCloseCountry}
              >
                {(item: Country) => (
                  <AutocompleteItem
                    key={item.name}
                    startContent={
                      <Avatar
                        alt="Country Flag"
                        className="h-6 w-6"
                        src={`https://flagcdn.com/${item.code.toLowerCase()}.svg`}
                      />
                    }
                    value={item.name}
                  >
                    <p className="text-postDark dark:postLight">{item.name}</p>
                  </AutocompleteItem>
                )}
              </Autocomplete> */}
            </motion.div>
          )}

          <motion.div
            className="mb-2 relative "
            key="service-table"
            // transition={{ ease: "easeInOut" }}
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ duration: 0.1, delay: 0.03 }}
          >
            <div className="">
              <Accordion
                variant="bordered"
                selectedKeys={serviceKeys}
                onSelectionChange={setServiceKeys}
                isCompact
                className="!rounded-md"
                motionProps={{
                  variants: {
                    enter: {
                      y: 0,
                      opacity: 1,
                      height: "auto",
                      transition: {
                        height: {
                          type: "spring",
                          stiffness: 500,
                          damping: 30,
                          duration: 1,
                        },
                        opacity: {
                          easings: "ease",
                          duration: 1,
                        },
                      },
                    },
                    exit: {
                      y: -10,
                      opacity: 0,
                      height: 0,
                      transition: {
                        height: {
                          easings: "ease",
                          duration: 0.25,
                        },
                        opacity: {
                          easings: "ease",
                          duration: 0.3,
                        },
                      },
                    },
                  },
                }}
              >
                <AccordionItem
                  key="1"
                  aria-label="services"
                  title={
                    <div className="flex w-full justify-between">
                      <p className="text-lg  text-postDark dark:text-postLight">
                        {serviceLocale.service}
                      </p>

                      {Array.from(serviceKeys).length == 0 && post && post.service_id && (
                        <div className="flex  justify-center items-center">
                          {post.weight_upper != 0 && (
                            <p className="text-lg text-postDark dark:text-postLight">
                              {get_service_name(services[post.service_id].name)}{" "}
                            </p>
                          )}
                          <p className="pl-2  text-postDark dark:text-postLight ">
                            (
                            {lang == "bn"
                              ? e_to_b(`${calculate_new_service_range(services[post.service_id], post.weight).lower}`)
                              : calculate_new_service_range(services[post.service_id], post.weight).lower}
                            -
                            {lang == "bn"
                              ? e_to_b(`${calculate_new_service_range(services[post.service_id], post.weight).upper}`)
                              : calculate_new_service_range(services[post.service_id], post.weight).upper}

                            )
                            {lang == 'bn' && calculate_new_service_range(services[post.service_id], post.weight).unit == WeightUnit["G"] && "গ্রাম"}
                            {lang == 'bn' && calculate_new_service_range(services[post.service_id], post.weight).unit == WeightUnit["KG"] && "কেজি"}
                            {lang == 'en' && calculate_new_service_range(services[post.service_id], post.weight).unit == WeightUnit["G"] && "gm"}
                            {lang == 'en' && calculate_new_service_range(services[post.service_id], post.weight).unit == WeightUnit["KG"] && "kg"}
                          </p>
                          {/* {t(services[post.service_id].name)} ({lang == "bn" ? e_to_b(`${post.weight_lower}`) : post.weight_lower} - {lang == "bn" ? e_to_b(`${post.weight_upper}`) : post.weight_upper}) gram</p>} */}
                        </div>
                      )}

                      {Array.from(serviceKeys).length == 0 && (
                        <div className="text-postDark dark:text-postLight">
                          {" "}
                          {post.service_cost == 0 &&
                            post.weight != -1 &&
                            post.weight != 0 ? (
                            <p className="text-lg  text-postDark dark:text-postLight">
                              {lang == "bn"
                                ? `${commonLocale.tk} ${e_to_b(
                                  `${post.type == "INTERNATIONAL"
                                    ? calculate_international_service_cost_country_wise(
                                      services[post.service_id],
                                      post.weight,
                                      post.country_id,
                                      post.zone_id
                                    )
                                    : get_internal_service_cost(
                                      services[post.service_id],
                                      post.weight
                                    )
                                  }`
                                )}`
                                : `${post.type == "INTERNATIONAL"
                                  ? calculate_international_service_cost_country_wise(
                                    services[post.service_id],
                                    post.weight,
                                    post.country_id,
                                    post.zone_id
                                  )
                                  : get_internal_service_cost(
                                    services[post.service_id],
                                    post.weight
                                  )
                                } tk`}
                            </p>
                          ) : lang == "bn" ? (
                            `${commonLocale.tk} ${e_to_b(
                              `${post.service_cost}`
                            )}`
                          ) : (
                            `${post.service_cost} ${commonLocale.tk}`
                          )}
                        </div>
                      )}
                    </div>
                  }
                >
                  {serviceError.length !== 0 && (
                    <p className="text-postRed">{`(${serviceError})`}</p>
                  )}

                  <div className="post-table text-postDark dark:text-postLight">
                    <Table
                      removeWrapper
                      disabledKeys={getDisabledServices()}
                      color={"success"}
                      selectionMode={isMobile ? "single" : "multiple"}
                      selectedKeys={getSelectedServices()}
                      // disabledKeys={getDisabledKeys()}
                      aria-label="Service table"
                      selectionBehavior={"toggle"}
                      onSelectionChange={handleServiceSelectionChange}
                      classNames={{
                        th: "ss:text-md xxs:text-md xs:text-lg sm:text-lg md:text-lg lg:text-lg",
                        td: "ss:text-md xxs:text-md xs:text-lg sm:text-lg md:text-lg lg:text-lg",
                      }}
                    >
                      <TableHeader>
                        <TableColumn>{serviceLocale.service}</TableColumn>
                        <TableColumn>{serviceLocale.weight_limit}</TableColumn>
                        <TableColumn>{serviceLocale.post_cost}</TableColumn>
                      </TableHeader>

                      <TableBody>
                        {Object.entries(services)
                          .filter(([key, service]) => {
                            // // console.log("post.type", post.type)
                            // // console.log("service.type", number_to_post_type(Number(service.type)))
                            if (
                              service.type == "2" &&
                              service.name == "air_surcharge"
                            )
                              return false;
                            return (
                              number_to_post_type(Number(service.type)) ==
                              post.type
                            );
                          })
                          // && is_within_item_weight_limit(post.weight, service) && ((post.type == "INTERNATIONAL" && post.country_id) ? is_service_available_in_country(service, post.country_id) : true)
                          .map(([key, service]) => (
                            <TableRow
                              key={service.key}
                              className={`${service.selectable
                                ? "selectable-row"
                                : "non-selectable-row"
                                }  hover:cursor-pointer text-postDarkest dark:text-postLight`}
                            >
                              <TableCell
                                className={`${service.selectable
                                  ? "selectable-cell"
                                  : "non-selectable-cell"
                                  }`}
                              >
                                {get_service_name(service.name)}
                              </TableCell>
                              <TableCell
                                className={`${service.selectable
                                  ? "selectable-cell"
                                  : "non-selectable-cell"
                                  }`}
                              >
                                <span>
                                  <p>

                                    {lang == "bn"
                                      ? e_to_b(`${calculate_new_service_range(service, post.weight).lower}`)
                                      : calculate_new_service_range(service, post.weight).lower}
                                    -
                                    {lang == "bn"
                                      ? e_to_b(`${calculate_new_service_range(service, post.weight).upper}`)
                                      : calculate_new_service_range(service, post.weight).upper}
                                    {" "}
                                    {lang == 'bn' && calculate_new_service_range(service, post.weight).unit == WeightUnit["G"] && "গ্রাম"}
                                    {lang == 'bn' && calculate_new_service_range(service, post.weight).unit == WeightUnit["KG"] && "কেজি"}
                                    {lang == 'en' && calculate_new_service_range(service, post.weight).unit == WeightUnit["G"] && "gm"}
                                    {lang == 'en' && calculate_new_service_range(service, post.weight).unit == WeightUnit["KG"] && "kg"}
                                  </p>

                                </span>
                              </TableCell>
                              <TableCell
                                className={`xs:pr-1 sm:pr-3 md:pr-6 lg:pr-12  text-end ${service.selectable
                                  ? "selectable-cell"
                                  : "non-selectable-cell"
                                  }`}
                              >
                                {post.type == "DOMESTIC" ? (
                                  <p>
                                    {lang == 'bn' ? e_to_b(`${get_internal_service_cost(service, post.weight)}`) : get_internal_service_cost(service, post.weight)}
                                  </p>
                                ) : (
                                  <p>
                                    {lang == 'bn' ? e_to_b(`${calculate_international_service_cost_country_wise(service, post.weight, post.country_id, post.zone_id)}`) : calculate_international_service_cost_country_wise(service, post.weight, post.country_id, post.zone_id)}
                                  </p>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </div>
                </AccordionItem>
              </Accordion>
            </div>
          </motion.div>

          {/* <p>{post.service_cost}</p> */}


          {post && post.service_id && (post.type == "DOMESTIC" || (post.type == "INTERNATIONAL" && services[post.service_id].key == "7")) ? <motion.div
            className="mb-2 "
            key="add-service-table"
            // transition={{ ease: "easeInOut" }}
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ duration: 0.1, delay: 0.06 }}
          >
            <Accordion
              variant="bordered"
              isCompact
              className="!rounded-md"

              selectedKeys={addServiceKeys}
              onSelectionChange={setAddServiceKeys}
              motionProps={{
                variants: {
                  enter: {
                    y: 0,
                    opacity: 1,
                    height: "auto",
                    transition: {
                      height: {
                        type: "spring",
                        stiffness: 500,
                        damping: 30,
                        duration: 1,
                      },
                      opacity: {
                        easings: "ease",
                        duration: 1,
                      },
                    },
                  },
                  exit: {
                    y: -10,
                    opacity: 0,
                    height: 0,
                    transition: {
                      height: {
                        easings: "ease",
                        duration: 0.25,
                      },
                      opacity: {
                        easings: "ease",
                        duration: 0.3,
                      },
                    },
                  },
                },
              }}
            >
              <AccordionItem
                key="2"
                aria-label="additional services"
                title={
                  <div>
                    <p className="text-lg  text-postDark dark:text-postLight">
                      {serviceLocale.additional_service}
                    </p>
                  </div>
                }
              >
                <div className="post-table ">
                  <div>
                    <div className="flex justify-between bg-postLightest dark:bg-[#27272A] dark:text-postLight rounded-md font-bold">
                      <div className="w-1/2 py-1 text-center text-postDark dark:text-[#A1A1AA] text-lg">
                        {serviceLocale.service}
                      </div>
                      <div className="w-1/2 py-1 text-center text-postDark dark:text-[#A1A1AA] text-lg"></div>
                      <div className="w-1/2 py-1 text-center text-postDark dark:text-[#A1A1AA] text-lg">
                        {serviceLocale.post_cost}
                      </div>
                    </div>
                    <div className="p-3 ">
                      <div className="flex justify-between items-center mb-4 mr-16">
                        <div>
                          {(post.type == "INTERNATIONAL" && post.service_id && services[post.service_id].key == "7") ? <Checkbox
                            color="success"
                            isSelected={
                              post.additional_service_items[7].selected
                            }
                            onValueChange={handleInternationalRegistryChange}
                          >
                            <Tooltip
                              key="1"
                              showArrow
                              delay={0}
                              placement="top-start"
                              color="default"
                              content={
                                <div className="px-1 py-2 text-postDark">
                                  <div className="text-md">
                                    {serviceLocale.registry_info}
                                  </div>
                                </div>
                              }
                            >
                              <div className="flex items-end mr-6">
                                <p className="mr-1 text-lg  text-postDark dark:text-postLight">
                                  {serviceLocale.registry}
                                </p>
                                <div className="mb-1">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={1}
                                    stroke="currentColor"
                                    className="w-3 h-3"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"
                                    />
                                  </svg>
                                </div>
                              </div>
                            </Tooltip>
                          </Checkbox> :
                            <Checkbox
                              color="success"
                              isSelected={
                                post.additional_service_items[0].selected
                              }
                              onValueChange={handleRegistryChange}
                            >
                              <Tooltip
                                key="1"
                                showArrow
                                delay={0}
                                placement="top-start"
                                color="default"
                                content={
                                  <div className="px-1 py-2 text-postDark">
                                    <div className="text-md">
                                      {serviceLocale.registry_info}
                                    </div>
                                  </div>
                                }
                              >
                                <div className="flex items-end mr-6">
                                  <p className="mr-1 text-lg  text-postDark dark:text-postLight">
                                    {serviceLocale.registry}
                                  </p>
                                  <div className="mb-1">
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      strokeWidth={1}
                                      stroke="currentColor"
                                      className="w-3 h-3"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"
                                      />
                                    </svg>
                                  </div>
                                </div>
                              </Tooltip>
                            </Checkbox>
                          }

                          {post.type == "DOMESTIC" && <Checkbox
                            color="success"
                            isSelected={
                              post.additional_service_items[1].selected
                            }
                            onValueChange={handleGepChange}
                          >
                            <Tooltip
                              key="2"
                              showArrow
                              delay={0}
                              placement="top-start"
                              color="default"
                              content={
                                <div className="px-2 py-2 ">
                                  <div className="text-md  text-postDark dark:text-postLight">
                                    {serviceLocale.gep_info}
                                  </div>
                                </div>
                              }
                            >
                              <div className="flex items-end">
                                <p className="mr-1 text-lg  text-postDark dark:text-postLight">
                                  {serviceLocale.gep}
                                </p>
                                <div className="mb-1">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={1}
                                    stroke="currentColor"
                                    className="w-3 h-3"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"
                                    />
                                  </svg>
                                </div>
                              </div>
                            </Tooltip>
                          </Checkbox>}


                        </div>

                        {(post.additional_service_items[0].selected && post.type == "DOMESTIC") ? (
                          <div className="text-end ">
                            {lang == "bn"
                              ? e_to_b(
                                `${post.additional_service_items[0].cost}`
                              )
                              : `${post.additional_service_items[0].cost}`}
                          </div>
                        ) : ""}
                        {post.additional_service_items[1].selected && post.type == "DOMESTIC" ? (
                          <div className="text-end ">
                            {lang == "bn"
                              ? e_to_b(
                                `${post.additional_service_items[1].cost}`
                              )
                              : post.additional_service_items[1].cost}
                          </div>
                        ) : ""}
                        {post.additional_service_items[7].selected && post.type == "INTERNATIONAL" ? (
                          <div className="text-end ">
                            {lang == "bn"
                              ? e_to_b(
                                `${additional_services[post.additional_service_items[7].additional_service_id].fixed_cost}`
                              )
                              : additional_services[post.additional_service_items[7].additional_service_id].fixed_cost}
                          </div>
                        ) : ""}
                      </div>
                      {post.type == "DOMESTIC" && <div className="flex justify-between items-center mb-8 mr-16">
                        <div>
                          <div className="">

                            <Checkbox
                              color="success"
                              isDisabled={
                                !post.additional_service_items[2].selectable
                              }
                              isSelected={
                                post.additional_service_items[2].selected
                              }
                              onValueChange={handleAdChange}
                            >
                              <Tooltip
                                key="4"
                                showArrow
                                delay={0}
                                placement="top-start"
                                color="default"
                                content={
                                  <div className="px-2 py-2 text-postDark">
                                    <div className="text-md ">
                                      {serviceLocale.ad_pod_info}
                                    </div>
                                  </div>
                                }
                              >
                                <div className="flex items-end">
                                  <p className="mr-1 text-lg  text-postDark dark:text-postLight">
                                    {serviceLocale.ad_pod}
                                  </p>
                                  <div className="mb-1">
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      strokeWidth={1}
                                      stroke="currentColor"
                                      className="w-3 h-3"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"
                                      />
                                    </svg>
                                  </div>
                                </div>
                              </Tooltip>
                            </Checkbox>
                          </div>
                        </div>
                        <div></div>
                        <div className="text-end  ">
                          {post.additional_service_items[2].selected ?
                            (lang == "bn"
                              ? e_to_b(
                                `${post.additional_service_items[2].cost}`
                              )
                              : post.additional_service_items[2].cost) : ""}
                        </div>
                      </div>}
                      <div className="flex justify-between items-center mb-4 mr-16 ">
                        <div className="flex ">
                          {((post.type == "INTERNATIONAL") && post.service_id && services[post.service_id].key == "7") ? <Checkbox
                            value="insurance"
                            color="success"
                            isDisabled={
                              !post.additional_service_items[4].selectable
                            }
                            isSelected={
                              post.additional_service_items[4].selected
                            }
                            onValueChange={handleInternationalInsuranceCheckboxChange}
                          ></Checkbox> :
                            <Checkbox
                              value="international_insurance"
                              color="success"
                              isDisabled={
                                !post.additional_service_items[3].selectable
                              }
                              isSelected={
                                post.additional_service_items[3].selected
                              }
                              onValueChange={handleInsuranceCheckboxChange}
                            ></Checkbox>
                          }

                          {(post.type == "INTERNATIONAL" && post.service_id && services[post.service_id].key == "7") ? <Input
                            isDisabled={
                              !post.additional_service_items[4].selected
                            }
                            size="lg"
                            variant="bordered"
                            key="outside-left"
                            type="number"
                            label={serviceLocale.insurance}
                            labelPlacement="outside-left"
                            description=""
                            id="internationa_insurance"
                            name="internationa_insurance"
                            onChange={handleInternationalInsuranceChange}
                            value={`${post.additional_service_items[4].value || ""
                              }`}
                            isRequired={
                              post.additional_service_items[4].selected
                            }
                            errorMessage={insuranceError}
                            classNames={{
                              base: "mr-4",
                              errorMessage: "text-postRed text-sm",
                              input: "text-lg",
                              label: "text-lg",
                            }}
                            placeholder={`${serviceLocale.insurance_placeholder}`}
                          /> :
                            <Input
                              isDisabled={
                                !post.additional_service_items[3].selected
                              }
                              size="lg"
                              variant="bordered"
                              key="outside-left"
                              type="number"
                              label={serviceLocale.insurance}
                              labelPlacement="outside-left"
                              description=""
                              id="insurance"
                              name="insurance"
                              onChange={handleInsuranceChange}
                              value={`${post.additional_service_items[3].value || ""
                                }`}
                              isRequired={
                                post.additional_service_items[3].selected
                              }
                              errorMessage={insuranceError}
                              classNames={{
                                base: "mr-4",
                                errorMessage: "text-postRed text-sm",
                                input: "text-lg",
                                label: "text-lg",
                              }}
                              placeholder={`${serviceLocale.insurance_placeholder}`}
                            />
                          }
                        </div>
                        <div>
                          {/* <div>{post.additional_service_items[3].cost}</div> */}
                          {post.additional_service_items[3].selected && post.type == "DOMESTIC" ?
                            (lang == "bn"
                              ? e_to_b(
                                `${post.additional_service_items[3].cost}`
                              )
                              : post.additional_service_items[3].cost) : ""}


                          {post.additional_service_items[4].selected && post.type == "INTERNATIONAL" && post.service_id && services[post.service_id].key == "7" ?
                            (lang == "bn"
                              ? e_to_b(
                                `${post.additional_service_items[4].cost}`
                              )
                              : post.additional_service_items[4].cost) : ""}
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              </AccordionItem>
            </Accordion>
          </motion.div> : ""}


          <motion.div
            className=""
            // className="border-2 border-gray-300"
            key="description"
            // transition={{ ease: "easeInOut" }}
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ duration: 0.1, delay: 0.06 }}
          >
            <MaterialTextarea
              id="description"
              error=""
              isRequired={false}
              maxLength={200}
              rows={2}
              label={`${serviceLocale.description_of_goods}`}
              name="description"
              value={post.description}
              whenChange={handleDescriptionChange}
            />
          </motion.div>


          {post && post.service_id && services[post.service_id].key == "11" ? <div className="rounded-md bg-postGreenLightest flex justify-between items-center p-2 px-4 mb-2 text-postDark dark:text-postLight">
            <p className="text-lg">{serviceLocale.vat}</p><p className="pr-2 text-lg"> ৳ {lang == "bn" ? e_to_b(`${emsVat}`) : emsVat}</p>
          </div> : ""}

          {(post && post.service_id && (services[post.service_id].key == "7" || services[post.service_id].key == "8" || services[post.service_id].key == "9")) ? <div className="rounded-md bg-postGreenLightest flex justify-between items-center p-2 px-4 mb-2 text-postDark dark:text-postLight">
            <p className="text-lg">{serviceLocale.air_surcharge}</p><p className="pr-2 text-lg"> ৳ {lang == "bn" ? e_to_b(`${airSurcharge}`) : airSurcharge}</p>
          </div> : ""}

          <div className="rounded-md bg-postGreenLightest flex justify-between items-center p-2 px-4 mb-2 text-postDark dark:text-postLight">
            <p className="text-lg">{serviceLocale.electronic_charge}</p><p className="pr-2 text-lg"> ৳ {lang == "bn" ? e_to_b(`${1}`) : 1}</p>
          </div>


          {(post && post.service_id) ? <div className="rounded-md bg-postGreenLightest flex justify-between items-center p-2 px-4 mb-2 text-postDark dark:text-postLight">
            <p className="text-lg">{serviceLocale.total}</p><p className="pr-2 text-lg"> ৳ {lang == "bn" ? e_to_b(`${calculate_total()}`) : calculate_total()}</p>
          </div> : ""}
          <div className="my-6 flex gap-3">
            <Button
              color="success"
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
      {/* <LoginModal isOpen={isOpen} onClose={onClose} /> */}
      {/* <LoginModal
        lang={lang}
        isOpenModal={isloginOpen}
        onClose={onloginClose}
        redirect_to={"/recipient"}
        loginLocale={loginLocale}
        commonLocale={commonLocale}
      /> */}
    </div>
  );
}
