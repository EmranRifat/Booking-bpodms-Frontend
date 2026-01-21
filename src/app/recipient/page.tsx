import { Locale, getDictionary } from "@/dictionaries/dictionaty";
import { useDistricts } from "@/lib/http/hooks/useFetchDistricts";
import { get_countries_map, get_districts_map, get_police_stations_map, get_post_offices_map, get_zones_map } from "@/lib/store/address/actions";
import { CountryMap } from "@/lib/store/address/types";
import { arrayToObjectMap } from "@/lib/store/common/actions";

import { order_state_init } from "@/lib/store/order/actions";
import { initialOrderState } from "@/lib/store/order/store";
import { Order } from "@/lib/store/order/types";
import { get_persons } from "@/lib/store/person/actions";
import { get_post } from "@/lib/store/post/actions";
import { initialPost } from "@/lib/store/post/store";
import { Post, PostType } from "@/lib/store/post/types";
import { get_lang_cookie } from "@/lib/store/user/actions";

import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import RecipientComponent from "@/src/components/Recipient/RecipientComponent";
import { PageProps } from "@/lib/store/common/types";

export default async function Recipient({
  searchParams,
}: PageProps) {
  let lang: Locale = await get_lang_cookie()
  let resolvedSearchParams = await searchParams;
  // // console.log("lang", lang)
  const { recipient, address, common, service, validation } = await getDictionary(lang);

  const countries = await get_countries_map();
  const persons = await get_persons();
  const zones = await get_zones_map()

  let post: Post;

  const post_id = resolvedSearchParams?.post;
  let has_valid_post_id = checkValidNumber(post_id);
  if (!post_id || post_id == "new" || !has_valid_post_id) {
    // console.log("no post id query params");
    post = initialPost
  } else {
    post = await get_post(`${post_id}`);
  }
  console.log("post in recipient page -> ", post)


  let order: Order = initialOrderState;

  const order_id = resolvedSearchParams?.order;
  let has_valid_order_id = checkValidNumber(order_id);

  if (!order_id || order_id == "new" || !has_valid_order_id) {
    // console.log("no order_id query params");
    order = initialOrderState
  } else {
    // fetch existing cart by id
    order = await order_state_init(`${order_id}`);
  }

  console.log("countries", countries)
  const country_map: CountryMap = await arrayToObjectMap(countries);

  return (
    <div>
      {/* {session_state.authenticated &&
        <>
          <div className='fixed z-10 right-0 top-[25%] translate-y-[-50%] hidden sm:flex'> <FloatingCart lang={lang} /></div>
          {checkValidNumber(post_id) && <div className='fixed z-10 right-0 top-[45%] translate-y-[-50%] hidden sm:flex'><FloatingCostCart lang={lang} post={post} serviceLocale={service} /></div>}
        </>} */}
      <RecipientComponent
        previous_persons={persons}
        post={post}
        lang={lang}
        recipientLocale={recipient}
        addressLocale={address}
        commonLocale={common}
        validationLocale={validation}
        countries={countries}
        countryMap={country_map}
        zones={zones}
      />


    </div>
  );
}
