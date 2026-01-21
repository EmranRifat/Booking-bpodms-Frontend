import { Locale, getDictionary } from "@/dictionaries/dictionaty";
import { get_additional_services } from "@/lib/store/additional_service/actions";
import { get_cart } from "@/lib/store/cart/actions";
import { initialCartState } from "@/lib/store/cart/store";
import { Cart } from "@/lib/store/cart/types";
import { PageProps } from "@/lib/store/common/types";
import { get_services } from "@/lib/store/service/actions";
import { get_lang_cookie } from "@/lib/store/user/actions";
import { checkValidNumber } from "@/lib/utils/CheckValidNumber";
import CartComponent from "@/src/components/Cart/CartComponent";


export default async function CartPage({ searchParams }: PageProps) {
    // // console.log("lang", lang)
    let lang = await get_lang_cookie()
    const resolvedSearchParams = await searchParams;
    const { service, address, common, printing } = await getDictionary(lang)
    const services = await get_services()
    const additional_services = await get_additional_services()
    // // // console.log("services", services)

    let cart: Cart

    const cart_id = resolvedSearchParams?.cart
    let has_valid_cart = checkValidNumber(cart_id)

    // console.log("cart id", cart_id)
    if (!cart_id || cart_id == "new" || !has_valid_cart) {
        // console.log("no cart id query params")
        cart = initialCartState
    } else {
        // fetch existing cart by id
        cart = await get_cart(Number(cart_id))
    }


    return (
        <div>
            <CartComponent
                cart={cart}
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
