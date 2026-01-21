import { getDictionary } from "@/dictionaries/dictionaty";
import { get_additional_services } from "@/lib/store/additional_service/actions";
import { get_services } from "@/lib/store/service/actions";
import { get_lang_cookie } from "@/lib/store/user/actions";
import CartsComponent from "@/src/components/Carts/CartsComponent";


export default async function CartsPage() {
    // // console.log("lang", lang)
    let lang = await get_lang_cookie()
    const { service, address, common, printing } = await getDictionary(lang)
    const services = await get_services()
    const additional_services = await get_additional_services()



    return (
        <div>
            <CartsComponent
                services={services || {}}
                additional_services={additional_services}
                lang={lang}
                serviceLocale={service}
                addressLocale={address}
                printingLocale={printing}
                commonLocale={common}
            />

        </div>
    );
}
