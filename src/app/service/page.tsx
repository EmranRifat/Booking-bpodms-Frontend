import { Locale, getDictionary } from "@/dictionaries/dictionaty";
import { get_additional_services } from "@/lib/store/additional_service/actions";
import { get_countries_map, get_zones_map } from "@/lib/store/address/actions";
import { CountryMap } from "@/lib/store/address/types";
import { arrayToObjectMap } from "@/lib/store/common/actions";
import { get_post } from "@/lib/store/post/actions";
import { initialPost } from "@/lib/store/post/store";
import { Post, PostType } from "@/lib/store/post/types";
import { get_services } from "@/lib/store/service/actions";
import { ServiceState } from "@/lib/store/service/types";
import { get_lang_cookie } from "@/lib/store/user/actions";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import ServiceComponent from "@/src/components/Service/ServiceComponent";
import { PageProps } from "@/lib/store/common/types";



export default async function Service({ searchParams }: PageProps) {
    let lang: Locale = await get_lang_cookie()
    let resolvedSearchParams = await searchParams;
    const { login, service, common, validation } = await getDictionary(lang)
    const services: ServiceState | null = await get_services()
    const additional_services = await get_additional_services()
    const countries = await get_countries_map()
    const zones = await get_zones_map()


    let post: Post
    const post_id = resolvedSearchParams?.post
    let has_valid_post_id = checkValidNumber(post_id)
    if (!post_id || post_id == "new" || !has_valid_post_id) {
        post = initialPost
    } else {
        post = await get_post(`${post_id}`)

    }
    const country_map: CountryMap = await arrayToObjectMap(countries);
    // console.log("country_map")
    // console.log("post in service page -> ", post)

    return (
        <div>
            {/* {session_state.authenticated &&
                <>
                    <div className='fixed z-10 right-0 top-[25%] translate-y-[-50%] hidden sm:flex'> <FloatingCart lang={lang} /></div>
                    {checkValidNumber(post_id) && <div className='fixed z-10 right-0 top-[45%] translate-y-[-50%] hidden sm:flex'><FloatingCostCart lang={lang} post={post} serviceLocale={service} /></div>}
                </>} */}
            <ServiceComponent

                post_prop={post}
                lang={lang}
                validationLocale={validation}
                serviceLocale={service}
                commonLocale={common}
                loginLocale={login}
                services_prop={services || {}}
                additional_services={additional_services}
                countries={countries}
                countryMap={country_map || {}}
                zones={zones}
            />


        </div>
    );
}
