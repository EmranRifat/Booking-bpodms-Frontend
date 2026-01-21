"use client"
import {
    Button,
    Card,
    CardBody,
    Selection,
    Switch,
    Tab,
    Tabs,
    Textarea,
    useDisclosure,
} from "@heroui/react";
import React, { useState } from "react";

import { AddressType, Person, PersonType } from "@/lib/store/person/types";
import { Locale } from "@/dictionaries/dictionaty";
import { Post, PostType } from "@/lib/store/post/types";
import {
    Country,
    CountryMap,
    District,
    DistrictMap,
    PoliceStation,
    PoliceStationMap,
    PostOffice,
    PostOfficeMap,
} from "@/lib/store/address/types";
import { INITIAL_RECIPIENT } from "@/lib/store/person/store";
import { AddressLocale, CommonLocale, ServiceLocale, ValidationLocale } from "@/dictionaries/types";
import { ToastContainer, toast } from "react-toastify";
import AddressCard from "../Modal/AddressCard";
import { useRouter } from "next/navigation";
import { useDistricts } from "@/lib/http/hooks/useFetchDistricts";
import { usePoliceStation } from "@/lib/http/hooks/useFetchPoliceStations";
import { usePostOffice } from "@/lib/http/hooks/usePostOffice";
import NewAddressModal from "../Modal/NewAddressModal";
import EditAddressModal from "../Modal/EditAddressModal";


export interface AddressesComponentProps {
    previous_persons: Person[];
    lang: Locale;
    addressLocale: AddressLocale;
    serviceLocale: ServiceLocale;
    commonLocale: CommonLocale;
    validationLocale: ValidationLocale;
    countries: Country[];
    countryMap: CountryMap;
}

export default function AddressesComponent({
    previous_persons,
    addressLocale,
    commonLocale,
    serviceLocale,
    validationLocale,
    countries,
    countryMap,
    lang
}: AddressesComponentProps) {
    const [loading, setLoading] = useState(false);
    const router = useRouter()
    const [editingPerson, setEditingPerson] = useState<Person>(INITIAL_RECIPIENT);
    const [selectedPerson, setSelectedPerson] = useState<Person>(INITIAL_RECIPIENT);
    const [addressType, setAddressType] = useState<AddressType>(AddressType["DOMESTIC"]);
    const [persons, setPersons] = useState<Person[]>(previous_persons);
    const [selectedTab, setSelectedTab] = React.useState<string | number>("recipient");
    const {
        isOpen: isOpenAddAddress,
        onOpen: onOpenAddAddress,
        onClose: onCloseAddAddress,
    } = useDisclosure();
    const {
        isOpen: isOpenEditAddress,
        onOpen: onOpenEditAddress,
        onClose: onCloseEditAddress,
    } = useDisclosure();


    // const notify = () => toast("");

    const setCurrentEditingPerson = (person: Person) => {
        // let editing_person_payload: SetEditingPersonPayload = {
        //   person: person,
        // };
        // dispatch({
        //   type: PostActions.SET_EDITING_PERSON,
        //   payload: editing_person_payload,
        // });
    };

    const handleOpenAddAddress = (person_type: PersonType) => {
        // console.log("handleOpenAddAddress", person_type);
        onOpenAddAddress();
    };

    const handleOpenEditAddress = (person: Person) => {
        setEditingPerson(person);
        // // console.log("handleOpenEditAddress", person);
        onOpenEditAddress();
    };

    const useThisPersonAddress = (person: Person) => {
        // // console.log("useThisPersonAddress", person);
        setSelectedPerson({ ...person, ...selectedPerson })
        // setPersons([...persons, { ...person }])

        // onCloseAddAddress();
        // const person_select_res = select_person(session, person)
        // // console.log("person_select_res", person_select_res)

        // onHistoryModalClose(true)
    };

    const handleCloseAddAddress = (added: boolean, person: Person) => {
        // console.log("handleCloseAddAddress", person);
        if (added) {
            setSelectedPerson({ ...selectedPerson, ...person, address_type: addressType });
            setPersons([...persons, { ...person, address_type: addressType }]);
        }

        onCloseAddAddress();
    };

    const handleCloseEditAddress = (person: Person | null) => {
        // console.log("person", person);
        if (person && person.id) {
            setPersons(
                persons.map((per, index) => {
                    if (per.id == person.id) {
                        return {
                            ...per,
                            ...person,
                        };
                    }
                    return per;
                })
            );
            setSelectedPerson({ ...selectedPerson, ...person });

        }

        onCloseEditAddress();
    };

    const get_person_type = () => {
        if (selectedTab == "sender") {
            return PersonType["SENDER"];
        } else if (selectedTab == "recipient") {
            return PersonType["RECIPIENT"];
        } else {
            return PersonType["RECIPIENT"];
        }
    };


    const handleSelectionChange = (selection: Selection) => {
        // console.log("selection is", selection);
        let arr_selection = Array.from(selection);
        // console.log("arr_selection is", arr_selection);
        // if (arr_selection.length !== 0) {
        //     if (arr_selection[0] == "1") {
        //         updateActivePersonType(PersonType["RECIPIENT"]);
        //     } else if (arr_selection[0] == "2") {
        //         updateActivePersonType(PersonType["SENDER"]);
        //     } else if (arr_selection[0] == "3") {
        //         updateActivePersonType(PersonType["PICKUP"]);
        //     }
        // }
    };

    const changePersonType = (key: string | number) => {
        if (key == "sender") {
            setAddressType(AddressType["DOMESTIC"])
        }
        setSelectedTab(key);
        // if (key == "recipient") {
        //     updateActivePersonType(PersonType["RECIPIENT"]);
        // } else if (key == "sender") {
        //     updateActivePersonType(PersonType["SENDER"]);
        // }
        // if (person_type == PersonType["RECIPIENT"]) {
        //   return persons.filter((per) => per.person_type == person_type)
        //     .length;
        // } else if (person_type == PersonType["SENDER"]) {
        //   return persons.filter((per) => per.person_type == person_type)
        //     .length;
        // } else if (person_type == PersonType["PICKUP"]) {
        //   return persons.filter((per) => per.person_type == person_type)
        //     .length;
        // }
    };
    const handleAddressTypeChange = (e: any) => {
        // // console.log("post type", e)
        let _type = e ? AddressType["INTERNATIONAL"] : AddressType["DOMESTIC"];
        setAddressType(_type);
    };

    const countPersons = (person_type: PersonType) => {
        if (person_type == PersonType["RECIPIENT"]) {
            return persons.filter((per) => per.person_type == person_type).length;
        } else if (person_type == PersonType["SENDER"]) {
            return persons.filter((per) => per.person_type == person_type).length;
        } else if (person_type == PersonType["PICKUP"]) {
            return persons.filter((per) => per.person_type == person_type).length;
        }
    };

    const handlePreviousClick = () => {
        // dispatch({ type: PostActions.ADD_NEW_POST })
        router.push(`/`)
    }


    return (
        <>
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
                        <p className='px-4 text-[24px] font-bold'>{addressLocale.address}</p>
                    </div>

                </div>
                <div className="flex w-full flex-col relative">
                    {selectedTab == "recipient" && <div className="absolute top-2 right-0 flex justify-center items-center">
                        <p
                            className={`mr-4 text-lg font-bold  ${addressType == AddressType["INTERNATIONAL"]
                                ? "text-postBorder"
                                : "text-black"
                                }`}
                        >
                            {serviceLocale.domestic}
                        </p>
                        <Switch
                            isSelected={addressType == AddressType["INTERNATIONAL"]}
                            onValueChange={handleAddressTypeChange}
                            defaultSelected
                            color="success"
                            classNames={{
                                wrapper: "bg-postGreen",
                            }}
                        >
                            <div className="flex items-end ">
                                <p
                                    className={`mr-4 text-lg font-bold ${addressType == AddressType["DOMESTIC"]
                                        ? "text-postBorder"
                                        : "text-black"
                                        }`}
                                >
                                    {serviceLocale.international}
                                </p>
                            </div>
                        </Switch>
                    </div>}
                    <Tabs
                        aria-label="addresses"
                        selectedKey={selectedTab}
                        onSelectionChange={(key: string | number) =>
                            changePersonType(key)
                        }
                    >
                        <Tab
                            key="recipient"
                            title={addressLocale.recipient_addresses}
                        >
                            <div>
                                <div className="grid xxs:grid-cols-1 xs:grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <div
                                        onClick={() =>
                                            handleOpenAddAddress(PersonType["RECIPIENT"])
                                        }
                                        className="flex"
                                    >
                                        <Card
                                            className="border border-postLight border-dashed cursor-pointer flex-grow"
                                            classNames={{
                                                base: "rounded-md shadow-none",
                                            }}
                                        >
                                            <CardBody className="flex justify-center items-center">
                                                <div className="flex flex-col justify-center items-center">
                                                    <div>
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            strokeWidth={1}
                                                            stroke="currentColor"
                                                            className="w-8 h-8"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M12 4.5v15m7.5-7.5h-15"
                                                            />
                                                        </svg>
                                                    </div>
                                                    <p className="text-lg">
                                                        {addressLocale.add_address}
                                                    </p>
                                                </div>
                                            </CardBody>
                                        </Card>
                                    </div>

                                    {persons
                                        .filter(
                                            (person) => (person.person_type == PersonType["RECIPIENT"] && person.address_type == addressType))
                                        .reverse() // Reverse the order if you're appending new items so newer items are rendered first
                                        .map((person) => (
                                            <div key={person.id}>
                                                {" "}
                                                {/* Use person.id for key */}
                                                <AddressCard
                                                    isSelected={false}
                                                    person={person}
                                                    onEditPerson={() =>
                                                        handleOpenEditAddress(person)
                                                    }
                                                    onUsePerson={() =>
                                                        useThisPersonAddress(person)
                                                    }
                                                />
                                            </div>
                                        ))}
                                </div>
                            </div>
                        </Tab>
                        <Tab key="sender" title={addressLocale.sender_addresses}>
                            <div>
                                <div className="ss:p-1 sm:p-2 lg:p-3 grid xxs:grid-cols-1 xs:grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <div
                                        onClick={() =>
                                            handleOpenAddAddress(PersonType["SENDER"])
                                        }
                                        className="flex"
                                    >
                                        <Card
                                            className="border border-postLight border-dashed cursor-pointer flex-grow"
                                            classNames={{
                                                base: "rounded-md shadow-none",
                                            }}
                                        >
                                            <CardBody className="flex justify-center items-center">
                                                <div className="flex flex-col justify-center items-center">
                                                    <div>
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            strokeWidth={1}
                                                            stroke="currentColor"
                                                            className="w-8 h-8"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M12 4.5v15m7.5-7.5h-15"
                                                            />
                                                        </svg>
                                                    </div>
                                                    <p className="text-lg">
                                                        {addressLocale.add_address}
                                                    </p>
                                                </div>
                                            </CardBody>
                                        </Card>
                                    </div>

                                    {persons
                                        .filter(
                                            (person) => (person.person_type == PersonType["SENDER"])

                                        )
                                        .reverse() // Reverse the order if you're appending new items so newer items are rendered first
                                        .map((person) => (
                                            <div key={person.id}>
                                                {" "}
                                                {/* Use person.id for key */}
                                                <AddressCard
                                                    isSelected={false}
                                                    person={person}
                                                    onEditPerson={() =>
                                                        handleOpenEditAddress(person)
                                                    }
                                                    onUsePerson={() =>
                                                        useThisPersonAddress(person)
                                                    }
                                                />
                                            </div>
                                        ))}
                                </div>
                            </div>
                        </Tab>
                    </Tabs>

                </div>
            </div>
            <ToastContainer />

            <NewAddressModal
                validationLocale={validationLocale}
                lang={lang}
                countryMap={countryMap}
                addressLocale={addressLocale}
                commonLocale={commonLocale}
                countries={countries}
                isOpen={isOpenAddAddress}
                onClose={handleCloseAddAddress}
                personType={selectedPerson.person_type}
                addressType={addressType}
            />
            <EditAddressModal
                lang={lang}
                validationLocale={validationLocale}
                countries={countries}
                countryMap={countryMap}
                editingPerson={editingPerson}
                isOpen={isOpenEditAddress}
                onClose={handleCloseEditAddress}
                addressLocale={addressLocale}
                commonLocale={commonLocale}
                addressType={addressType}
            />
        </>
    );
}
