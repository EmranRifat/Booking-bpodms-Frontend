import { Locale, getDictionary } from "@/dictionaries/dictionaty";
import { get_services } from "@/lib/store/service/actions";
import { ServiceState } from "@/lib/store/service/types";
import { get_lang_cookie } from "@/lib/store/user/actions";
import { Content } from "@/src/components/Admin/home/content";


export default async function Home() {
    let lang = await get_lang_cookie()
    const { service, common, printing, address } = await getDictionary(lang)
    // // console.log("service locale", service)
    const services: ServiceState | null = await get_services()


    return (
        <div className="flex items-center justify-center h-full">
            <Content
                lang={lang}
                printingLocale={printing}
                services={services || {}}
                serviceLocale={service}
                addressLocale={address}
                commonLocale={common}
            />
        </div>

    );
}
