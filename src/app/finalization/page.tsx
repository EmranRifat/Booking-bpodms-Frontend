import { Locale, getDictionary } from "@/dictionaries/dictionaty";
import { get_additional_services } from "@/lib/store/additional_service/actions";
import { get_countries_map, get_districts_map, get_police_stations_map, get_post_offices_map, get_zones_map } from "@/lib/store/address/actions";
import { CountryMap } from "@/lib/store/address/types";
import { get_cart } from "@/lib/store/cart/actions";
import { initialCartState } from "@/lib/store/cart/store";
import { Cart } from "@/lib/store/cart/types";
import { arrayToObjectMap } from "@/lib/store/common/actions";
import { get_persons } from "@/lib/store/person/actions";
import { INITIAL_SENDER } from "@/lib/store/person/store";
import { Person, PersonType } from "@/lib/store/person/types";
import { get_post } from "@/lib/store/post/actions";
import { initialPost } from "@/lib/store/post/store";
import { Post, PostType } from "@/lib/store/post/types";
import { get_services } from "@/lib/store/service/actions";
import { get_lang_cookie } from "@/lib/store/user/actions";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import FinalizationComponent from "@/src/components/Finalization/FinalizationComponent";
import { PageProps } from "@/lib/store/common/types";

export default async function Finalization({ searchParams, }: PageProps) {
  // // console.log("lang", lang)
  let user_id = 0;

  let lang = await get_lang_cookie()

  const { service, address, common, validation } = await getDictionary(lang);
  // // console.log("service locale", service)
  const countries = await get_countries_map();
  const zones = await get_zones_map();
  const districts = await get_districts_map();
  const police_stations = await get_police_stations_map();
  const postoffices = await get_post_offices_map();
  const services = await get_services();
  const additional_services = await get_additional_services();
  // // // console.log("services", services)
  const persons = await get_persons();
  let initial_sender: Person = INITIAL_SENDER;


  const senders = persons.filter(
    (per: Person) => per.person_type == PersonType["SENDER"]
  );

  if (senders.length) initial_sender = senders[senders.length - 1];

  const resolvedSearchParams = await searchParams;
  let post: Post;
  const post_id = resolvedSearchParams?.post;
  let has_valid_post = checkValidNumber(post_id)
  // // console.log("post id", post_id);
  if (!post_id || post_id == "new" || !has_valid_post) {
    // console.log("no post id query params");
    post = initialPost
  } else {
    // fetch existing post by id
    // check if post_id is array
    let is_array = Array.isArray(post_id)
    if (is_array) {
      post = await get_post(post_id[0]);
    } else {
      // console.log("has post id query params layout page", post_id);
      post = await get_post(`${post_id}`);
    }

  }

  console.log("post in finalization page -> ", post)

  let cart: Cart
  const cart_id = resolvedSearchParams?.cart
  let has_valid_cart = checkValidNumber(cart_id)
  if (!cart_id || cart_id == "new" || !has_valid_cart) {
    // console.log("no cart id query params")
    cart = initialCartState
  } else {
    cart = await get_cart(Number(cart_id))
  }

  const country_map: CountryMap = await arrayToObjectMap(countries);

  return (
    <div>
      {/* {session_state.authenticated &&
        <>
          <div className='fixed z-10 right-0 top-[25%] translate-y-[-50%] hidden sm:flex'> <FloatingCart lang={lang} /></div>
          {checkValidNumber(post_id) && <div className='fixed z-10 right-0 top-[45%] translate-y-[-50%] hidden sm:flex'><FloatingCostCart lang={lang} post={post} serviceLocale={service} /></div>}
        </>} */}
      <FinalizationComponent
        cart={cart}
        user_id={user_id}
        post={post}
        services={services || {}}
        persons={persons}
        additional_services={additional_services}
        lang={lang}
        serviceLocale={service}
        addressLocale={address}
        commonLocale={common}
        validationLocale={validation}
        countries={countries}
        countryMap={country_map}
        initial_sender={initial_sender}
      />
    </div>
  );
}


