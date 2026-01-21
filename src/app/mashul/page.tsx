import React from "react";
import { Locale, getDictionary } from "@/dictionaries/dictionaty";
import RateEngineComponent from "@/src/components/RateEngine/RateEngineComponent";
import { ServiceState } from "@/lib/store/service/types";
import { get_services } from "@/lib/store/service/actions";
import { get_additional_services } from "@/lib/store/additional_service/actions";
import { Country, CountryMap } from "@/lib/store/address/types";
import { get_countries_map, get_zones_map } from "@/lib/store/address/actions";
import { get_lang_cookie } from "@/lib/store/user/actions";
import { arrayToObjectMap } from "@/lib/store/common/actions";


const RateEngine = async () => {
    let lang = await get_lang_cookie()
    const { login, common, validation, service, home } = await getDictionary(lang);
    const zones = await get_zones_map();
    let countries = await get_countries_map();
    // if (lang == "bn") {
    //     const countryArray: Country[] = Object.values(countries);
    //     countryArray.sort((a, b) => a.bn_name.localeCompare(b.bn_name, 'bn'));
    //     const sortedCountries: CountryMap = {};
    //     countryArray.forEach(country => {
    //         sortedCountries[country.id] = country;
    //     });
    //     countries = sortedCountries
    // }
    const services: ServiceState | null = await get_services()
    const additional_services = await get_additional_services()
    // // console.log("zones", zones)
    const country_map: CountryMap = await arrayToObjectMap(countries);
    console.log("country_map", country_map)
    return (
        <div className="relative w-full flex justify-center items-center">
            <RateEngineComponent
                lang={lang}
                validationLocale={validation}
                serviceLocale={service}
                commonLocale={common}
                loginLocale={login}
                services_prop={services || {}}
                additional_services={additional_services}
                zones={zones || []}
                countries={countries || []}
                countryMap={country_map || {}}
                homeLocale={home}
            />
        </div>
    );
};

export default RateEngine;
