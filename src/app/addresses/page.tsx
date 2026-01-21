import React from "react";
import { Locale, getDictionary } from "@/dictionaries/dictionaty";
import AddressesComponent from "@/src/components/Addresses/AddressesComponent";
import { get_persons } from "@/lib/store/person/actions";
import { get_countries_map, get_districts_map, get_police_stations_map, get_post_offices_map } from "@/lib/store/address/actions";
import { get_lang_cookie } from "@/lib/store/user/actions";
import { CountryMap } from "@/lib/store/address/types";
import { arrayToObjectMap } from "@/lib/store/common/actions";

export interface PageProps {
    searchParams: { [key: string]: string }
}

const Addresses = async () => {
    let lang = await get_lang_cookie()
    const { login, common, address, service, validation } = await getDictionary(lang);
    const persons = await get_persons();
    const countries = await get_countries_map();
    // console.log("persons from server", persons)
    const country_map: CountryMap = await arrayToObjectMap(countries);
    return (

        <AddressesComponent
            countryMap={country_map}
            validationLocale={validation}
            lang={lang}
            previous_persons={persons}
            addressLocale={address}
            commonLocale={common}
            serviceLocale={service}
            countries={countries}
        />

    );
};

export default Addresses;
