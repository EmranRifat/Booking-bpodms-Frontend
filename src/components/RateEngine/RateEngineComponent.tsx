"use client";

import {
    AdditionalServiceItem,
    Post,
    PostStatus,
    PostStoreRequest,
    PostType,
    PostUpdateRequest,
    number_to_post_type,
} from "@/lib/store/post/types";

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
} from "@heroui/react";
import { useFormik } from "formik";
import { motion } from "framer-motion";
import { ChangeEvent, useEffect, useState } from "react";
import * as Yup from "yup";
import MaterialInput from "../common/MaterialInput";
import MaterialSelect from "../common/MaterialSelect";
import MaterialTextarea from "../common/MaterialTextarea";
import { Locale } from "@/dictionaries/dictionaty";
import { CommonLocale, LoginLocale, ServiceLocale, ValidationLocale, HomeLocale } from "@/dictionaries/types";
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
import { AdditionalServiceState } from "@/lib/store/additional_service/types";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import { useRouter, useSearchParams } from "next/navigation";
import { Country, CountryMap, Zone, ZoneMap } from "@/lib/store/address/types";
import LoginModal from "../Modal/LoginModal";
import { initialPost } from "@/lib/store/post/store";
import { INITIAL_RECIPIENT, INITIAL_SENDER } from "@/lib/store/person/store";
import useDeviceDetect from "@/lib/hooks/custom/useDeviceDetect";
import SearchCountryComponent from "../Search/SearchCountryComponent";

export interface RateEngineComponentProps {
    lang: Locale;
    serviceLocale: ServiceLocale;
    commonLocale: CommonLocale;
    loginLocale: LoginLocale;
    services_prop: ServiceState;
    additional_services: AdditionalServiceState;
    countries: Country[];
    countryMap: CountryMap;
    zones: Zone[];
    validationLocale: ValidationLocale
    homeLocale: HomeLocale
}



export const initialRatePost: Post = {
    id: 0,
    description: "",
    step: "1",
    type: PostType["DOMESTIC"],
    status: PostStatus["ACTIVE"],
    weight: -1,
    barcode: "",
    weight_upper: 0,
    weight_lower: 0,
    service_id: 0,
    service_item_id: 0,
    zone: "",
    created_at: "",
    updated_at: "",
    country: "",
    service_bn_name: "",
    service_name: "",
    zone_id: 0,
    country_id: 0,
    service_cost: 0,
    additional_service_cost: 0,
    additional_service_items: [
        {
            id: 1,
            post_id: 0,
            additional_service_id: 1,
            status_active: 0,
            is_delete: 0,
            cost: '3.00',
            value: '0',
            created_at: '',
            name: 'registry',
            updated_at: '',
            selectable: true,
            selected: false
        },
        {
            id: 2,
            post_id: 0,
            additional_service_id: 2,
            status_active: 0,
            is_delete: 0,
            cost: '0',
            value: '0',
            name: 'gep',
            created_at: '',
            updated_at: '',
            selectable: true,
            selected: false
        },
        {
            id: 3,
            post_id: 0,
            additional_service_id: 3,
            status_active: 0,
            is_delete: 0,
            cost: '0',
            value: '0',
            name: 'ad_pod',
            created_at: '',
            updated_at: '',
            selectable: true,
            selected: false
        },
        {
            id: 4,
            post_id: 0,
            additional_service_id: 4,
            status_active: 0,
            is_delete: 0,
            cost: '0',
            value: '0',
            name: 'insurance',
            created_at: '',
            updated_at: '',
            selectable: true,
            selected: false
        }
    ],
    created_by: 1,
    total_cost: 0,
    sender: INITIAL_SENDER,
    recipient: INITIAL_RECIPIENT,
}





export default function RateEngineComponent({
    lang,
    serviceLocale,
    validationLocale,
    commonLocale,
    services_prop,
    additional_services,
    countries,
    countryMap,
    zones,
    homeLocale
}: RateEngineComponentProps) {
    const [services, set_services] = useState<ServiceState>(services_prop);
    const [post, set_post] = useState<Post>(initialRatePost);
    const [loading, setLoading] = useState(false);
    const [serviceError, setServiceError] = useState("");
    const [serviceKeys, setServiceKeys] = useState<Selection>(new Set());
    const [addServiceKeys, setAddServiceKeys] = useState<Selection>(new Set());
    const [insuranceError, setInsuranceError] = useState("");
    const [emsVat, setEmsVat] = useState<number>(0);
    const [wtUnit, setWtUnit] = useState<WeightUnit>(WeightUnit["KG"]);

    const router = useRouter()


    const { isMobile } = useDeviceDetect();
    const formik = useFormik({
        validateOnChange: true,
        initialValues: {
            weight: post.weight || "",
        },
        validationSchema: Yup.object({
            weight: Yup.number()
                .typeError(validationLocale.required_field)
                .max(
                    post.type == PostType["INTERNATIONAL"] ? 20000 : 30000,
                    `${lang == 'bn' ? `${post.type == PostType["INTERNATIONAL"] ? `${e_to_b('20')} ${serviceLocale.kg}` : `${e_to_b('30')} ${serviceLocale.kg}`} ${validationLocale.max_weight}` : `${validationLocale.max_weight} ${post.type == PostType["INTERNATIONAL"] ? `20` : `30`} ${serviceLocale.kg}`} `
                )
                .moreThan(0, validationLocale.min_weight)
                .required({}),
        }),
        onSubmit: async (values) => {
            // setLoading(true);

        },
    });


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

    // const handlePostTypeChange = (e: any) => {
    //     // // console.log("post type", e)
    //     let _type = e ? PostType["INTERNATIONAL"] : PostType["DOMESTIC"];

    //     if (_type == PostType["DOMESTIC"]) {
    //         setInternalSelectableServices(post.weight);
    //     } else if (_type == PostType["INTERNATIONAL"]) {
    //         setInternationalSelectableServices(services, post.weight);

    //     }
    //     set_post({
    //         ...post,
    //         type: _type,
    //         service_cost: 0,
    //         service_id: 0,
    //     });
    // };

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

    const calculate_total = () => {
        let total_cost = 0;
        total_cost += Number(post.service_cost);
        let ad_services = post.additional_service_items;
        ad_services.map((service) => {
            if (service.selected) {
                total_cost += Number(service.cost);
            }
        });
        if (post.service_id && services[post.service_id].key == "11") { // EMS. Add 15% vat to service cost
            total_cost += (Math.round(post.service_cost * .15))
        }
        if (post.service_id && (services[post.service_id].key == "7" || services[post.service_id].key == "8" || services[post.service_id].key == "9")) { // Surface parcel. Add Air surcharge to total cost
            total_cost += calculate_air_surcharge(post.weight)
        }

        // Electronic Charge
        total_cost += 1

        return total_cost;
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

    const handleWeightChange = (e: any) => {
        // // console.log("handleWeightChange", e.target.value)
        if (e.target.value) {
            formik.handleChange(e);


            setServiceKeys(new Set(["1"]));
            // setAddServiceKeys(new Set(["2"]));

            if (post.type && post.type == PostType["DOMESTIC"] && Number(e.target.value) <= 30000 && Number(e.target.value) >= 1) {
                setInternalSelectableServices(e.target.value);
            } else if (post.type == PostType["INTERNATIONAL"] && Number(e.target.value) <= 20000 && Number(e.target.value) >= 1) {
                // // console.log("international weight within range", e.target.value)
                // // console.log("services in weight change", services)
                let service_to_select: ServiceCalculationResult;
                if (post.country_id != 0) {
                    // has country id
                    // // console.log("calculate_and_set_international_services");
                    service_to_select = calculate_and_set_international_services(
                        services,
                        e.target.value,
                        post.country_id,
                        post.zone_id
                    );
                    if (post.service_id && services[post.service_id].key == "11") { // EMS Selected. Add vat 15%
                        setEmsVat(Math.round(service_to_select.service_cost * .15))
                    }
                    // // console.log("service to select country true", post.service_id, service_to_select);

                } else {
                    // // console.log("setInternationalSelectableServices")
                    service_to_select = setInternationalSelectableServices(
                        services,
                        e.target.value
                    );
                    // // console.log("service to select country false", service_to_select);
                    // let weight_range_calculated = calculate_new_service_range(services[service_to_select.service_id], e.target.value);
                    // // console.log("weight_range_calculated", weight_range_calculated);
                }

                let service_range = calculate_new_service_range(services[service_to_select.service_id], Number(e.target.value));
                // // console.log(
                //     "service_range in handle weight change",
                //     service_range, Number(e.target.value)
                // );
                setWtUnit(service_range.unit)

                if (service_to_select.available_service_ids.length && (post.service_id && service_to_select.available_service_ids.includes(post.service_id))) {

                    set_post({
                        ...post,
                        weight: Number(e.target.value),
                        // service_id: 0,
                        // service_item_id: service_item_id,
                        service_cost: service_to_select.service_cost,
                        weight_lower: service_range.lower,
                        weight_upper: service_range.upper,
                    });
                } else {
                    set_post({
                        ...post,
                        weight: Number(e.target.value),
                        service_id: 0,
                        // service_id: service_to_select.service_id,
                        // service_item_id: service_to_select.service_item_id,
                        service_cost: service_to_select.service_cost,
                        weight_lower: service_range.lower,
                        weight_upper: service_range.upper
                    });
                }


            } else if (
                post.type == PostType["INTERNATIONAL"] &&
                Number(e.target.value) > 20000
            ) {
                disableInternationalServices(services);
            }
        } else {
            set_post({
                ...post, weight: -1
            })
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
                        return false;
                    }
                } else {
                    return false;
                }
            });

            // Update the service's selectable property based on the availability
            services[key] = { ...value, selectable: isAvailable };
        });

        // Dispatch an action to update the services in the Redux store
        set_services(services);

        // Dispatch the action to update the active service based on the first selectable service found

        let new_service = services[selectableServiceId];

        let service_cost = calculate_internal_service_cost(new_service, weight);

        let service_range = calculate_new_service_range(new_service, weight);
        // console."service_range in setInternalSelectableServices",service_range);
        setWtUnit(service_range.unit)
        // console.log("weight DOMESTIC", weight);

        set_post({
            ...post,
            weight: weight,
            service_id: selectableServiceId,
            service_item_id: serviceItemId,
            service_cost: service_cost,
            weight_lower: service_range.lower,
            weight_upper: service_range.upper,
            type: PostType["DOMESTIC"],
        });


    };
    const selectServiceToPost = (
        selectableServiceId: number,
        service_item_id: number,
        serviceCost: number,
        weight: number
    ) => {
        let new_service = services[selectableServiceId];
        let service_cost: number = serviceCost;

        let service_range = calculate_service_range(new_service, weight);
        // // console.log(
        //     "service_range in selectServiceToPost",
        //     service_range, weight
        // );

        set_post({
            ...post,
            weight: weight,
            service_id: selectableServiceId,
            // service_item_id: service_item_id,
            // service_cost: service_cost,
            // weight_lower: service_range.lower,
            // weight_upper: service_range.upper,
        });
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
                    if (!deselect_service_ids.includes(service.id)) deselect_service_ids.push(service.id)
                    updated_services[service.id] = { ...services[serviceId], selectable: false };
                }

            } else {
                updated_services[service.id] = { ...services[serviceId], selectable: false };
            }

        });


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
        set_post({ ...post, service_id: 0 })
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

    const getDisabledServices = () => {
        let disabledKeys: string[] = [];
        // Use Object.entries to iterate over the ServiceState
        Object.entries(services).forEach(([key, service]) => {
            // Check if the service is not selectable
            if (!service.selectable) {
                // Add the key to the disabledKeys array
                disabledKeys.push(key);
            }
        });
        // Uncomment to log the disabled keys
        // // console.log("Disabled keys", disabledKeys);
        return disabledKeys;
    };

    const handleRegistryChange = (value: boolean) => {
        // // console.log("handleRegistryChange", value)

        if (value == true) {
            set_post({
                ...post,
                additional_service_items: post.additional_service_items.map(
                    (add_item: AdditionalServiceItem) => {
                        if (
                            additional_services[add_item.additional_service_id].name ==
                            "registry"
                        ) {
                            return {
                                ...add_item,
                                selected: true,
                                cost: `${post.type == PostType["DOMESTIC"] ? additional_services[add_item.additional_service_id].cost : 100}`,
                            };
                        } else if (
                            additional_services[add_item.additional_service_id].name == "gep"
                        ) {
                            return {
                                ...add_item,
                                selected: false,
                                cost: "0",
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
                ),
            });
        } else {
            set_post({
                ...post,
                additional_service_items: post.additional_service_items.map(
                    (add_item: AdditionalServiceItem) => {
                        if (
                            additional_services[add_item.additional_service_id].name ==
                            "registry"
                        ) {
                            return {
                                ...add_item,
                                selected: false,
                                cost: `0`,
                            };
                        } else if (
                            additional_services[add_item.additional_service_id].name == "gep"
                        ) {
                            return {
                                ...add_item,
                                selected: false,
                                cost: "0",
                            };
                        } else if (
                            additional_services[add_item.additional_service_id].name ==
                            "ad_pod"
                        ) {
                            return {
                                ...add_item,
                                selectable: false,
                                selected: false,
                                cost: ``,
                            };
                        } else {
                            return {
                                ...add_item,
                            };
                        }
                    }
                ),
            });
        }
    };


    const handleGepChange = (value: boolean) => {
        // // console.log("handleGepChange", value);

        if (value == true) {
            set_post({
                ...post,
                additional_service_items: post.additional_service_items.map(
                    (add_item: AdditionalServiceItem) => {
                        // // console.log("add_item", add_item);
                        if (
                            additional_services[add_item.additional_service_id].name ==
                            "registry"
                        ) {
                            return {
                                ...add_item,
                                selected: false,
                                cost: "0",
                            };
                        } else if (
                            additional_services[add_item.additional_service_id].name == "gep"
                        ) {
                            // // console.log("enter gep");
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
                ),
            });
        } else {
            set_post({
                ...post,
                additional_service_items: post.additional_service_items.map(
                    (add_item: AdditionalServiceItem) => {
                        if (
                            additional_services[add_item.additional_service_id].name ==
                            "registry"
                        ) {
                            return {
                                ...add_item,
                                selected: false,
                                cost: `0`,
                            };
                        } else if (
                            additional_services[add_item.additional_service_id].name == "gep"
                        ) {
                            return {
                                ...add_item,
                                selected: false,
                                cost: "0",
                            };
                        } else if (
                            additional_services[add_item.additional_service_id].name ==
                            "ad_pod"
                        ) {
                            return {
                                ...add_item,
                                selectable: false,
                                selected: false,
                                cost: ``,
                            };
                        } else {
                            return {
                                ...add_item,
                            };
                        }
                    }
                ),
            });
        }
    };

    const handleAdChange = (value: boolean) => {
        // // console.log("handleAdChange", value)
        if (value === true) {
            set_post({
                ...post,
                additional_service_items: post.additional_service_items.map(
                    (add_item: AdditionalServiceItem) => {
                        if (
                            additional_services[add_item.additional_service_id].name ==
                            "ad_pod"
                        ) {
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
                ),
            });
        } else {
            set_post({
                ...post,
                additional_service_items: post.additional_service_items.map(
                    (add_item: AdditionalServiceItem) => {
                        if (
                            additional_services[add_item.additional_service_id].name ==
                            "ad_pod"
                        ) {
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
                ),
            });
        }
    };

    const handleInsuranceCheckboxChange = (value: boolean) => {
        setInsuranceError("");
        if (value === true) {
            set_post({
                ...post,
                additional_service_items: post.additional_service_items.map(
                    (add_item: AdditionalServiceItem) => {
                        if (
                            additional_services[add_item.additional_service_id].name ==
                            "insurance"
                        ) {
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
                ),
            });
        } else {
            set_post({
                ...post,
                additional_service_items: post.additional_service_items.map(
                    (add_item: AdditionalServiceItem) => {
                        if (
                            additional_services[add_item.additional_service_id].name ==
                            "insurance"
                        ) {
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
                ),
            });
        }
    };

    const getSelectedServices = () => {
        // // console.log("post.service_id", post.service_id)
        if (post.service_id === null) {
            // // console.log("post_state.activeServiceIndex", post_state.activeServiceIndex)
            return [];
        }
        else {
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
            let itemWeightLimit =
                item.weight_unit === WeightUnit["KG"]
                    ? item.fixed_weight * 1000
                    : item.fixed_weight;

            if (weight <= itemWeightLimit) {
                totalCost += item.fixed_cost; // Cost if within fixed weight
            } else {
                let extraWeight = weight - itemWeightLimit;
                let rateWeightUnit =
                    item.weight_unit === WeightUnit["KG"]
                        ? item.rate_weight * 1000
                        : item.rate_weight;
                let extraUnits = Math.ceil(extraWeight / rateWeightUnit);
                let extraCost = extraUnits * item.rate_cost;
                totalCost += item.fixed_cost + extraCost; // Adding extra cost for weight overage
            }
        });
        // // console.log("calculated_internal_service_cost", totalCost)
        return totalCost;
    };

    const calculate_international_service_cost = (
        service: PostService,
        providedWeight: number | string
    ): number => {
        if (service && service.type === "1") {
            // // console.log("Service must be international");
            return 0; // Assuming type "1" is for internal services, and international services have a different type
        }

        let weight = Number(providedWeight);

        if (!weight || weight > 20000) {
            // // console.log("Weight should be present and under 20kg");
            return 0;
        }

        if (!service) {
            // // console.log("Service should be present and available");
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
                item.weight_unit === WeightUnit["KG"]
                    ? item.fixed_weight * 1000
                    : item.fixed_weight;

            if (weight <= itemWeightLimit) {
                totalCost += item.fixed_cost; // Cost if within fixed weight
            } else {
                let extraWeight = weight - itemWeightLimit;
                let rateWeightUnit =
                    item.weight_unit === WeightUnit["KG"]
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

    const calculate_international_service_cost_country_wise = (
        service: PostService,
        providedWeight: number | string,
        country_id: number,
        zone_id: number
    ): number => {
        if (service && service.type === "1") {
            // // console.log("Service must be international");
            return 0; // Assuming type "1" is for internal services, and international services have a different type
        }

        let weight = Number(providedWeight);

        if (!weight) {
            // // console.log("Weight should be present and under 20kg");
            return 0;
        }

        if (!service) {
            // // console.log("Service should be present and available");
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
                let itemWeightLimit =
                    item.weight_unit === WeightUnit["KG"]
                        ? item.fixed_weight * 1000
                        : item.fixed_weight;

                if (weight <= itemWeightLimit) {
                    totalCost += item.fixed_cost; // Cost if within fixed weight
                } else {
                    let extraWeight = weight - itemWeightLimit;
                    let rateWeightUnit =
                        item.weight_unit === WeightUnit["KG"]
                            ? item.rate_weight * 1000
                            : item.rate_weight;
                    let extraUnits = Math.ceil(extraWeight / rateWeightUnit);
                    let extraCost = extraUnits * item.rate_cost;
                    totalCost += item.fixed_cost + extraCost; // Adding extra cost for weight overage
                }
            });

        // // console.log("Total cost:", totalCost);
        return totalCost;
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

    const calculate_service_range = (service: PostService, weight: number) => {
        // // console.log("weight in calculate_service_range", weight, service.id)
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
            // // console.log("service item", item)
            if (item.weight_unit == WeightUnit["KG"]) {
                // // console.log("service in KG", service.name)
                const fixed_weight = item.fixed_weight * 1000;
                const rate_weight = item.rate_weight * 1000;
                wt_range = get_weight_range(weight, fixed_weight, rate_weight);
                // if (wt_range.lower !== .1) {
                //     wt_range.lower = wt_range.lower / 1000
                // }

                // wt_range.upper = wt_range.upper / 1000
            } else {
                // // console.log("service in GM", service.name)
                wt_range = get_weight_range(
                    weight,
                    item.fixed_weight,
                    item.rate_weight
                );
                // if (service.key == "11" || service.key == "12" || service.key == "13") {
                //     // // console.log("######service-", wt_range)
                //     wt_range.lower = wt_range.lower / 1000
                //     wt_range.upper = wt_range.upper / 1000
                // }
            }
            // // console.log("wt_range", wt_range)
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
            // // console.log("provided weight is higher than fixed", fixed_weight, rate_weight)
            let remainder = weight - fixed_weight;
            // // console.log("remainder", remainder, rate_weight)
            let remainder_weight = Math.ceil(remainder / rate_weight);
            // // console.log("remainder weight", remainder_weight)
            wt_range.lower = (remainder_weight - 1) * rate_weight + fixed_weight;
            wt_range.upper = remainder_weight * rate_weight + fixed_weight;
            // // console.log("wt_range.lower", wt_range.lower)
            // // console.log("wt_range.upper", wt_range.upper)
        } else {
            wt_range.lower = 0.1;
            wt_range.upper = fixed_weight;
        }
        return wt_range;
    };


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

            // console.log("service_to_select on country change", service_to_select.service_id)

            // // console.log("calculate_and_set_international_services result->", result)
            if (service_to_select.service_id && services[service_to_select.service_id].key == "11") { // EMS Selected. Add vat 15%
                setEmsVat(Math.round(service_to_select.service_cost * .15))
            }

            if (service_to_select.available_service_ids.length && (post.service_id && service_to_select.available_service_ids.includes(post.service_id))) {
                let service_range = calculate_new_service_range(
                    services[service_to_select.service_id],
                    post.weight
                );
                setWtUnit(service_range.unit)

                set_post({
                    ...post,
                    country: selected_country.name,
                    country_id: selected_country.id,
                    zone_id: selected_country.zone_id,
                    // service_id: result.service_id,
                    service_cost: service_to_select.service_cost,
                    weight_lower: service_range.lower,
                    weight_upper: service_range.upper,
                });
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
                        service_item_id = item.id;
                        let service_cost = calculate_international_service_cost_country_wise(
                            service,
                            weight,
                            Number(country_id),
                            Number(zone_id)
                        );

                        if (service_cost == 0) return false;
                        current_service_cost = service_cost;

                        // Add to available services
                        available_service_ids.push(service.id);

                        // Check if this is the previous selected service
                        if (service.id === previous_service_id) {
                            previous_service_cost = service_cost;
                        }

                        // Set first selectable service if not already set
                        if (selectableServiceId === 0) {
                            selectableServiceId = service.id;
                            selectableServiceCost = service_cost;
                        }

                        return true;
                    } else {
                        if (!deselect_service_ids.includes(service.id)) deselect_service_ids.push(service.id);
                        return false;
                    }
                } else {
                    if (!available_service_ids.includes(service.id) && !deselect_service_ids.includes(service.id))
                        deselect_service_ids.push(service.id);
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

        // Determine final service selection
        let final_service_id = selectableServiceId;
        let final_service_cost = selectableServiceCost;

        // If previous service is available, use it instead
        if (available_service_ids.includes(previous_service_id)) {
            final_service_id = previous_service_id;
            final_service_cost = previous_service_cost;
        }

        // Update state with the modified services
        set_services(updated_services);

        return {
            service_item_id: service_item_id,
            service_cost: final_service_cost,
            service_id: final_service_id,
            deselect_service_ids: deselect_service_ids,
            available_service_ids: available_service_ids,
        };
    };

    // const calculate_and_set_international_services = (
    //     services: ServiceState,
    //     weight: number,
    //     country_id: number,
    //     zone_id: number
    // ): ServiceCalculationResult => {
    //     let selectableServiceId: number = 0;
    //     let selectableServiceCost: number = 0;
    //     let service_item_id: number = 0;
    //     let deselect_service_ids: number[] = [];
    //     let updated_services = { ...services }
    //     // // console.log("services in calculate_and_set_international_services", services)
    //     Object.entries(services).forEach(([serviceId, service]) => {
    //         let current_service_cost: number = 0;
    //         if (!service.items) return;
    //         let item = Object.values(service.items)[0]
    //         if (service.type == "2" && service.name !== "air_surcharge") {
    //             const weightLimit =
    //                 item.weight_unit === WeightUnit["KG"]
    //                     ? item.weight_limit * 1000
    //                     : item.weight_limit;

    //             if (weight <= weightLimit) {
    //                 service_item_id = item.id;
    //                 let service_cost =
    //                     calculate_international_service_cost_country_wise(
    //                         service,
    //                         weight,
    //                         Number(country_id),
    //                         Number(zone_id)
    //                     );
    //                 if (service_cost == 0) return false;
    //                 current_service_cost = service_cost;
    //                 if (selectableServiceId === 0) {
    //                     selectableServiceId = service.id;
    //                     selectableServiceCost = service_cost;
    //                 } // Update selectable service ID if not set
    //                 updated_services[service.id] = {
    //                     ...service,
    //                     selectable: true,
    //                     temp_cost: current_service_cost,
    //                 };
    //                 return true; // This item makes the service selectable
    //             } else {
    //                 updated_services[service.id] = {
    //                     ...service,
    //                     selectable: false,
    //                     temp_cost: 0,
    //                 };
    //                 // Weight crossed weight limit
    //                 deselect_service_ids.push(service.id)
    //             }
    //         } else {
    //             return false;
    //         }

    //         // Update the service's selectable property based on the availability

    //     });



    //     // update the services in the state
    //     set_services(updated_services);
    //     // // console.log("services after update in calculate", services)
    //     return {
    //         service_item_id: service_item_id,
    //         service_cost: selectableServiceCost,
    //         service_id: selectableServiceId,
    //         deselect_service_ids: deselect_service_ids
    //     };
    // };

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
            if (post.type == PostType["DOMESTIC"]) {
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
                });
            } else if (post.type == PostType["INTERNATIONAL"]) {
                service_cost = calculate_international_service_cost_country_wise(
                    services[index_of_service],
                    post.weight,
                    post.country_id,
                    post.zone_id
                );
                if (index_of_service && services[index_of_service].key == "11") { // EMS Selected. Add vat 15%
                    setEmsVat(Math.round(service_cost * .15))
                }
                if (index_of_service && services[index_of_service].key != "7") { // EMS Selected. Add vat 15%
                    setEmsVat(Math.round(service_cost * .15))
                    setAddServiceKeys(new Set());
                    set_post({
                        ...post,
                        weight_lower: weight_range.lower,
                        weight_upper: weight_range.upper,
                        service_id: index_of_service,
                        service_cost: service_cost,
                        additional_service_items: post.additional_service_items.map(add_item => (
                            { ...add_item, selected: false, cost: '0', value: "" }
                        ))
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
                    });
                }
            }
        }
    };

    const handlePreviousClick = () => {
        // props.setActiveStep(props.step - 1)
        router.push(`/`)
    };

    const handleInsuranceChange = (e: any) => {
        let ins_no = Number(e.target.value);
        // // console.log("ins no", ins_no);
        let total_value = 0;

        if (post.type == PostType["DOMESTIC"]) {
            if (ins_no < 20001 && ins_no > -1) {
                setInsuranceError("");
                if (ins_no < 1000) {
                    // // console.log("provided weight is lower than fixed wt")
                    total_value += 10;
                } else if (ins_no > 1000) {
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
                    total_value = 10;
                }

                set_post({
                    ...post,
                    additional_service_items: post.additional_service_items.map(
                        (add_item: AdditionalServiceItem) => {
                            if (
                                additional_services[add_item.additional_service_id].name ==
                                "insurance"
                            ) {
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
                    ),
                });

                // dispatch({ type: PostActions.SET_INSURANCE_COST, payload: { cost: total_value } })
                // dispatch({ type: PostActions.SET_INSURANCE_VALUE, payload: { value: ins_no } })
            } else {
                setInsuranceError("ইনস্যুরেন্স ১ থেকে ২০,০০০ পর্যন্ত হতে পারে");
            }
        } else {
            if (ins_no < 10001 && ins_no > -1) {
                setInsuranceError("");
                if (ins_no < 500) {
                    // // console.log("provided weight is lower than fixed wt")
                    total_value += 20;
                } else if (ins_no > 500) {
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
                    total_value = 20;
                }

                set_post({
                    ...post,
                    additional_service_items: post.additional_service_items.map(
                        (add_item: AdditionalServiceItem) => {
                            if (
                                additional_services[add_item.additional_service_id].name ==
                                "insurance"
                            ) {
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
                    ),
                });

                // dispatch({ type: PostActions.SET_INSURANCE_COST, payload: { cost: total_value } })
                // dispatch({ type: PostActions.SET_INSURANCE_VALUE, payload: { value: ins_no } })
            } else {
                setInsuranceError("ইনস্যুরেন্স ১ থেকে ১০,০০০ পর্যন্ত হতে পারে");
            }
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

    const selectedCountry = countries.filter(country => country.id === post.country_id)[0];
    const selectedZone = zones.filter(zone => zone.id === post.zone_id)[0];

    const handleCountryChange = (country: Country) => {
        if (country) {
            console.log("country -> ", country)

            // console.log("selected country", selected_country.name)

            let service_to_select = calculate_and_set_international_services(
                services,
                post.weight,
                country.id,
                country.zone_id
            );

            if (service_to_select.service_id && services[service_to_select.service_id].key == "11") { // EMS Selected. Add vat 15%
                setEmsVat(Math.round(service_to_select.service_cost * .15))
            }

            if (service_to_select.available_service_ids.length && (post.service_id && service_to_select.available_service_ids.includes(post.service_id))) {
                let service_range = calculate_new_service_range(
                    services[service_to_select.service_id],
                    post.weight
                );
                setWtUnit(service_range.unit)

                set_post({
                    ...post,
                    country: country.name,
                    country_id: country.id,
                    zone_id: country.zone_id,
                    // service_id: result.service_id,
                    service_cost: service_to_select.service_cost,
                    weight_lower: service_range.lower,
                    weight_upper: service_range.upper,
                });
            } else {
                set_post({
                    ...post,
                    service_id: 0,
                    country: country.name,
                    country_id: country.id,
                    zone_id: country.zone_id,
                    service_cost: service_to_select.service_cost,
                    // service_id: result.service_id,
                    // service_cost: result.service_cost
                });
            }
        }
    }
    const handleZoneChange = (zone: Zone) => {
        if (zone) {
            // // console.log("selected zone", zone.name)
            set_post({
                ...post,
                zone: zone.name,
                zone_id: zone.id,
            });
        }

    }


    const countryItems = countries
        .filter(country => country.name !== 'Bangladesh')
        .sort((a, b) => lang === "bn" ? a.bn_name.localeCompare(b.bn_name, 'bn') : 0);

    return (

        <div className="mb-6 w-full service-details">
            {/* {zones &&
                Object.values(zones).map(zone => (
                    <p key={zone.id}>{zone.name} - {zone.id}</p>
                ))
            } */}
            {/* <p>selection - {Array.from(serviceKeys)}</p>
            <p>service - {post.service_id}</p>
            <p>post total - {post.total_cost}</p>
            <p>service total - {post.service_cost}</p>
            <p>Calculated - {calculate_total()}</p> */}
            {/* {(zones && post.zone_id) ? zones[post.zone_id].name : ""} */}
            <form onSubmit={formik.handleSubmit}>
                <div className={`${post.weight && post.weight !== -1 && post.service_id != 0 && "border-b"} ss:flex-col xxs:flex-col xs:flex-col sm:flex-col md:flex-row lg:flex lg:items-center lg:justify-between`}>
                    <div className="mb-4 flex self-start">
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
                        <p className="px-4 font-bold dark:font-normal lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg">{homeLocale.rate_calculation}</p>
                    </div>
                    <div className="mb-4 flex justify-center items-center">
                        {/* <p
                            className={`mr-4 text-lg font-bold dark:font-normal  ${post.type == PostType["INTERNATIONAL"]
                                ? "text-postBorder dark:text-postLight"
                                : "text-black dark:text-postLight"
                                }`}
                        >
                            {serviceLocale.domestic}
                        </p> */}
                        <Tabs color={"warning"} aria-label="Post Type" radius="full" size="lg" onSelectionChange={handlePostTypeChange} selectedKey={post.type}>
                            <Tab key="DOMESTIC" title={serviceLocale.domestic} />
                            <Tab key="INTERNATIONAL" title={serviceLocale.international} />
                        </Tabs>
                        {/* <Switch
                            isSelected={post.type == PostType["INTERNATIONAL"]}
                            onValueChange={handlePostTypeChange}
                            defaultSelected
                            color="success"
                            classNames={{
                                wrapper: "bg-postGreen",
                            }}
                        >
                            <div className="flex items-end ">
                                <p
                                    className={`mr-4 text-lg font-bold dark:font-normal ${post.type == PostType["DOMESTIC"]
                                        ? "text-postBorder dark:text-postLight"
                                        : "text-black dark:text-postLight"
                                        }`}
                                >
                                    {serviceLocale.international}
                                </p>
                            </div>
                        </Switch> */}
                    </div>
                </div>

                {(post.weight && post.weight !== -1 && post.service_id !== 0) ? <div className="mb-6 rounded-lg flex justify-center items-center">
                    <table className="lg:w-3/4 md:w-2/3 sm:w-full xs:w-full xxs:w-full ss:w-full lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg text-postDarkest dark:text-postLight">
                        <thead>
                            <tr className='border-b border-pdfLightHover dark:border-dgenDarkBorder'>
                                <th className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg font-bold dark:font-normal text-left">{lang == "bn" ? "সেবা" : "Service"}</th>
                                <th className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg font-bold dark:font-normal text-right px-2">{lang == "bn" ? "মাশুল (৳)" : "Cost (Tk)"}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {post.service_id !== 0 && <tr className=''>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg">{post.service_id ? get_service_name(services[post.service_id].name) : ""}</td>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg font-bold dark:font-normal text-right px-2">{post.type == PostType["DOMESTIC"] ? (
                                    <p>
                                        {lang == 'bn' ? e_to_b(`${get_internal_service_cost(services[post.service_id], post.weight)}`) : get_internal_service_cost(services[post.service_id], post.weight)}
                                    </p>
                                ) : (
                                    <p>
                                        {lang == 'bn' ? e_to_b(`${calculate_international_service_cost_country_wise(services[post.service_id], post.weight, post.country_id, post.zone_id)}`) : calculate_international_service_cost_country_wise(services[post.service_id], post.weight, post.country_id, post.zone_id)}
                                    </p>
                                )}</td>
                            </tr>}
                            {post.additional_service_items[0].selected ? <tr className=''>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg">{lang == "bn" ? "রেজিস্ট্রি" : "Registry"}</td>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg font-bold dark:font-normal text-right px-2">{lang == "bn" ? e_to_b(`${Math.ceil(Number(post.additional_service_items[0].cost))}`) : Math.ceil(Number(post.additional_service_items[0].cost))}</td>
                            </tr> : ""}
                            {post.additional_service_items[1].selected ? <tr className=''>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg">{lang == "bn" ? "জিইপি" : "GEP"}</td>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg font-bold dark:font-normal text-right px-2">{lang == "bn" ? e_to_b(`${Math.ceil(Number(post.additional_service_items[1].cost))}`) : Math.ceil(Number(post.additional_service_items[1].cost))}</td>
                            </tr> : ""}
                            {post.additional_service_items[2].selected ? <tr className=''>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg">{lang == "bn" ? "এডি/পিওডি" : "AD/POD"}</td>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg font-bold dark:font-normal text-right px-2">{lang == "bn" ? e_to_b(`${Math.ceil(Number(post.additional_service_items[2].cost))}`) : Math.ceil(Number(post.additional_service_items[2].cost))}</td>
                            </tr> : ""}

                            {post.additional_service_items[3].selected ? <tr className=''>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg">{lang == "bn" ? "ইনস্যুরেন্স" : "Insurance"}</td>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg font-bold dark:font-normal text-right px-2">{lang == "bn" ? e_to_b(`${Math.ceil(Number(post.additional_service_items[3].cost))}`) : Math.ceil(Number(post.additional_service_items[3].cost))}</td>
                            </tr> : ""}



                            {(post.service_id && services[post.service_id].key == "11") ? <tr className=''>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg">{lang == "bn" ? "ভ্যাট (১৫%)" : "VAT (15%)"}</td>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg font-bold dark:font-normal text-right px-2">{lang == "bn" ? e_to_b(`${Math.round(post.service_cost * .15)}`) : Math.round(post.service_cost * .15)}</td>
                            </tr> : ""}

                            {(post.service_id && (services[post.service_id].key == "7" || services[post.service_id].key == "8" || services[post.service_id].key == "9")) ? <tr className=''>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg">{lang == "bn" ? "এয়ার সারচার্জ" : "Air Surcharge"}</td>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg font-bold dark:font-normal text-right px-2">{lang == "bn" ? e_to_b(`${calculate_air_surcharge(post.weight)}`) : calculate_air_surcharge(post.weight)}</td>
                            </tr> : ""}

                            <tr className=''>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg">{lang == "bn" ? "ইলেকট্রনিক চার্জ" : "Electronic Charge"}</td>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg font-bold dark:font-normal text-right px-2">{lang == "bn" ? e_to_b(`1`) : 1}</td>
                            </tr>


                            <tr className="border-t border-pdfLightHover dark:border-dgenDarkBorder">
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg">{lang == "bn" ? "মোট" : "Total"}</td>
                                <td className="lg:text-xl md:text-xl sm:text-lg xs:text-lg xxs:text-lg ss:text-lg font-bold dark:font-normal text-right px-2">{lang == "bn" ? e_to_b(`${calculate_total()}`) : calculate_total()}</td>
                            </tr>


                        </tbody>
                    </table>
                </div> : ""}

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

                {/* 
                {post.type == PostType["INTERNATIONAL"] && (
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
                        <MaterialSelect
                            label={`${serviceLocale.recipient_country}`}
                            id="country"
                            lang={lang}
                            name="country"
                            isDisabled={false}
                            isRequired={true}
                            whenChange={handleCountrySelectionChange}
                            items={countryItems}
                            value={post.country || ""}
                        />
                    </motion.div>
                )} */}
                {post.type == PostType["INTERNATIONAL"] && (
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
                            countries={countries}
                            countryMap={countryMap}
                            zones={zones}
                            selectedCountry={selectedCountry}
                            selectedZone={selectedZone}
                            onCountryChange={handleCountryChange}
                        />
                    </motion.div>
                )}

                <motion.div
                    className="mb-2 relative "
                    key="service-table"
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
                            itemClasses={{
                                base: 'border-postGreenLight'
                            }}
                            className={`!rounded-md ${post.service_id ? 'border-postGreenLight' : 'border-postLight dark:border-postBorderDark'}`}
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

                                        <p className="text-lg  text-postDark dark:text-postLight">{serviceLocale.service}</p>




                                    </div>
                                }
                            >
                                {serviceError.length !== 0 && (
                                    <p className="absolute z-10 top-2 left-12 text-postRed">{`(${serviceError})`}</p>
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
                                            <TableColumn>{commonLocale.type}</TableColumn>
                                            <TableColumn>{serviceLocale.limit}</TableColumn>
                                            <TableColumn>{serviceLocale.cost}</TableColumn>
                                        </TableHeader>

                                        <TableBody>
                                            {Object.entries(services)
                                                .filter(([key, service]) => {
                                                    // // console.log("post.type", post.type)
                                                    // // console.log("service.type", number_to_post_type(Number(service.type)))
                                                    if (service.name == "air_surcharge") {
                                                        return false;
                                                    }
                                                    // // console.log("service", service.name)
                                                    // // console.log("check", number_to_post_type(Number(service.type)) == post.type)

                                                    return (
                                                        number_to_post_type(Number(service.type)) == post.type
                                                    );
                                                })

                                                .map(([key, service], index) => (
                                                    <TableRow
                                                        key={service.key}
                                                        className={`${service.selectable
                                                            ? "selectable-row"
                                                            : "non-selectable-row"
                                                            } hover:cursor-pointer text-postDarkest dark:text-postLight`}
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
                                                            {post.type == PostType["DOMESTIC"] ? (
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

                <motion.div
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
                            <div className="post-table">
                                <div>
                                    <div className="flex justify-between bg-postLightest dark:bg-postDarker dark:text-postLight rounded-lg">
                                        <div className="w-1/2 py-2 text-center text-postDark dark:text-[#A1A1AA] text-lg font-bold">
                                            {commonLocale.type}
                                        </div>
                                        <div className="w-1/2 py-2 text-center text-postDark dark:text-[#A1A1AA] text-lg"></div>
                                        <div className="w-1/2 py-2 text-center text-postDark dark:text-[#A1A1AA] text-lg font-bold">
                                            {serviceLocale.cost}
                                        </div>
                                    </div>
                                    <div className="p-2">
                                        <div className="flex justify-between items-center mb-4 mr-16">
                                            <div>
                                                {(post.type == PostType["DOMESTIC"] || (post.service_id && services[post.service_id].key == "7")) ?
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
                                                    </Checkbox> : ""}
                                                {post.type == PostType["DOMESTIC"] && <Checkbox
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

                                            {post.additional_service_items[0].selected && (
                                                <div className="text-end ">
                                                    {lang == "bn"
                                                        ? e_to_b(
                                                            `${post.type == PostType["DOMESTIC"] ? post.additional_service_items[0].cost : 100}`
                                                        )
                                                        : `${post.type == PostType["DOMESTIC"] ? post.additional_service_items[0].cost : 100}`}
                                                </div>
                                            )}
                                            {post.additional_service_items[1].selected && (
                                                <div className="text-end ">
                                                    {lang == "bn"
                                                        ? e_to_b(
                                                            `${post.additional_service_items[1].cost}`
                                                        )
                                                        : post.additional_service_items[1].cost}
                                                </div>
                                            )}
                                        </div>
                                        {post.type == PostType["DOMESTIC"] && <div className="flex justify-between items-center mb-8 mr-16">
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
                                                {post.additional_service_items[2].selected &&
                                                    (lang == "bn"
                                                        ? e_to_b(
                                                            `${post.additional_service_items[2].cost}`
                                                        )
                                                        : post.additional_service_items[2].cost)}
                                            </div>
                                        </div>}
                                        <div className="flex justify-between items-center mb-4 mr-16 ">
                                            <div className="flex ">
                                                {(post.type == PostType["DOMESTIC"] || (post.type == PostType["INTERNATIONAL"]) && post.service_id && services[post.service_id].key == "7") ? <Checkbox
                                                    value="ad"
                                                    color="success"
                                                    isDisabled={
                                                        !post.additional_service_items[3].selectable
                                                    }
                                                    isSelected={
                                                        post.additional_service_items[3].selected
                                                    }
                                                    onValueChange={handleInsuranceCheckboxChange}
                                                ></Checkbox> : ""}

                                                {(post.type == PostType["DOMESTIC"] || (post.type == PostType["INTERNATIONAL"]) && post.service_id && services[post.service_id].key == "7")
                                                    ?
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
                                                            label: "text-lg text-postDark",
                                                        }}
                                                        placeholder={`${serviceLocale.insurance_placeholder}`}
                                                    /> : ""}

                                            </div>

                                            <div>
                                                {post.additional_service_items[3].selected &&
                                                    (lang == "bn"
                                                        ? e_to_b(
                                                            `${post.additional_service_items[3].cost}`
                                                        )
                                                        : post.additional_service_items[3].cost)}
                                            </div>
                                        </div>
                                        <p className="text-postRed">{insuranceError && insuranceError}</p>
                                    </div>
                                </div>
                            </div>
                        </AccordionItem>
                    </Accordion>
                </motion.div>


            </form>
        </div>


    );
}
