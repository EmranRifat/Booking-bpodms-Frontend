
import Image from "next/image";
import Link from "next/link";
import React from "react";
import UserAvatarComponent from "./UserAvatarComponent";
import LoginButton from "./LoginButton";
import { Locale, getDictionary } from "@/dictionaries/dictionaty";
import { VerifiedUser, verify_cookies } from "@/lib/utils/verifyCookie";
import { get_lang_cookie, logout_user } from "@/lib/store/user/actions";
import { Navbar, NavbarBrand, NavbarMenuToggle, NavbarMenu, NavbarMenuItem, NavbarContent, NavbarItem, Button, Divider, Badge, Avatar } from "@heroui/react";
import LanguageTogglerMenu from "./LanguageTogglerMenu";
import ThemeTogglerMenu from "./ThemeTogglerMenu";
import LoginButtonMenu from "./LoginButtonMenu";
import SignupButtonMenu from "./SignupButtonMenu";
import LogoutButtonMenu from "./LogoutButtonMenu";
import CartBadge from "./cartBadge";
import { Cart } from "@/lib/store/cart/types";
import fetchActiveCart from "@/lib/http/cart/fetchActiveCart";
import SignupButton from "./SignupButton";



export default async function NavBar() {
    let lang: Locale = await get_lang_cookie()
    const { common, login, home } = await getDictionary(lang)
    let verified: VerifiedUser | null = null
    try {
        verified = await verify_cookies()
        // console.log("verified in navbar", verified)
    } catch (err) {
        // console.log("err", err)
        verified = null
    }

    const active_cart = await fetchActiveCart()
    console.log("active_cart", active_cart)



    return (
        <>
            <Navbar isBordered className="bg-postRed" maxWidth="md">
                <NavbarContent className="sm:hidden" justify="start">
                    <NavbarMenuToggle />
                </NavbarContent>

                <NavbarContent className="sm:hidden pr-3" justify="center">
                    <NavbarBrand>
                        <Link
                            href="/"
                            className={`flex items-center  w-full py-3`}
                        >
                            <Image
                                src="/static/images/logo/logo-icon-dark.svg"
                                alt="logo"
                                width={40}
                                height={30}
                                className=""
                            />

                            <p className="ml-2 w-full text-start ss:text-md xxs:text-md xs:text-xl sm:text-xl md:text-2xl lg:text-2xl text-white dark:text-white">
                                {common.logo_text}
                            </p>


                        </Link>
                    </NavbarBrand>
                </NavbarContent>

                <NavbarContent className="hidden sm:flex gap-4" justify="center">
                    <NavbarBrand>
                        <Link
                            href="/"
                            className={`flex items-center  w-full py-3`}
                        >
                            <Image
                                src="/static/images/logo/logo-icon-dark.svg"
                                alt="logo"
                                width={40}
                                height={30}
                                className=""
                            />

                            <p className={`ml-2 w-full text-start ${lang == "bn" ? "ss:text-2xl" : "ss:text-md"} ${lang == "bn" ? "xxs:text-2xl" : "xxs:text-md"} ${lang == "bn" ? "xs:text-2xl" : "xs:text-xl"}  sm:text-xl md:text-2xl lg:text-2xl text-white dark:text-white`}>
                                {common.logo_text}
                            </p>


                        </Link>
                    </NavbarBrand>

                </NavbarContent>

                <NavbarContent justify="end">
                    {/* <NavbarItem className="hidden sm:flex">
                        <BalanceCurrent />
                    </NavbarItem> */}
                    {/* <NavbarItem className="hidden sm:flex">
                        <LanguageToggler lang={lang} />
                    </NavbarItem> */}
                    <NavbarItem className="cursor-pointer">
                        {verified && <CartBadge lang={lang} activeCart={active_cart} />}
                    </NavbarItem>
                    {
                        verified ? <UserAvatarComponent commonLocale={common} user={verified} lang={lang} /> :
                            <>
                                <NavbarItem className="flex">
                                    <SignupButton btn_name={login.signup}></SignupButton>
                                </NavbarItem>
                                <NavbarItem>
                                    <LoginButton btn_name={login.login_label} />
                                </NavbarItem>
                            </>

                    }

                </NavbarContent>

                <NavbarMenu>
                    <NavbarMenuItem key={`unique1`} >
                        {/* <BalanceCurrentMenu /> */}
                    </NavbarMenuItem>
                    <NavbarMenuItem key={`unique2`} >
                        <LanguageTogglerMenu lang={lang} />
                        <Divider key="1" className="my-3" />
                    </NavbarMenuItem>
                    <NavbarMenuItem key={`unique3`} >
                        <ThemeTogglerMenu lang={lang} />
                        <Divider key="2" className="my-3" />
                    </NavbarMenuItem>

                    {/* <NavbarMenuItem key={`unique4`} className="py-3">
                        <Button
                            className="w-full text-black dark:text-white"
                        >
                            {home.service}
                        </Button>
                        <Divider key="2" className="my-3" />
                    </NavbarMenuItem>
                    <NavbarMenuItem key={`unique5`} className="py-3">
                        <Button
                            className="w-full text-black dark:text-white"
                        >
                            {home.rate_calculation}
                        </Button>
                        <Divider key="2" className="my-3" />
                    </NavbarMenuItem>
                    <NavbarMenuItem key={`unique6`} className="py-3">
                        <Button
                            className="w-full text-black dark:text-white"
                        >
                            {home.addresses}
                        </Button>
                        <Divider key="2" className="my-3" />
                    </NavbarMenuItem>
                    <NavbarMenuItem key={`unique7`} className="py-3">
                        <Button
                            className="w-full text-black dark:text-white"
                        >
                            {home.orders}
                        </Button>
                        <Divider key="2" className="my-3" />
                    </NavbarMenuItem> */}

                    {!verified ? <NavbarMenuItem key={`unique8`} className="py-3 w-full">
                        <div className="w-full flex gap-2">
                            <LoginButtonMenu btn_name={login.login_label} />
                            <SignupButtonMenu btn_name={login.signup} />
                        </div>

                    </NavbarMenuItem> :
                        <div className="w-full flex gap-2">
                            <div className="w-full"><LogoutButtonMenu btn_name={login.log_out} /></div>
                        </div>
                    }



                </NavbarMenu>
            </Navbar>
            {/* <header className={`sticky top-0 left-0 z-40 flex w-full items-center bg-postRed }`}>
                <div className="flex justify-center items-center lg:px-6 md:px-4 sm:px-2 xs:px-0 xxs:px-0 ss:px-0 w-full overflow-hidden border-b border-pdfLightHover dark:border-dgenDarkBorder">

                    <div className="ss:mx-3 xxs:mx-3 ss:w-full xxs:w-full xs:w-[400px] sm:w-[500px] md:w-[600px] lg:w-[800px] relative flex items-center justify-between">
                        <div className="max-w-full flex justify-between items-center">
                            <Link
                                href="/"
                                className={`flex items-center  w-full py-3`}
                            >
                                <Image
                                    src="/static/images/logo/logo-icon-dark.svg"
                                    alt="logo"
                                    width={40}
                                    height={30}
                                    className=""
                                />

                                <p className="ml-2 w-full text-start ss:text-md xxs:text-md xs:text-xl sm:text-xl md:text-2xl lg:text-2xl text-white dark:text-black dark:text-white">
                                    {common.logo_text}
                                </p>


                            </Link>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center justify-end">
                                <div className="px-3">
                                    <BalanceCurrent />
                                </div>
                                <div>
                                    <LanguageToggler lang={lang} />
                                </div>
                                <div>
                                    <ThemeToggler />

                                </div>
                                <div className="flex items-center gap-4 lg:mr-4 md:mr-4 sm:mr-4 xs:mr-0 xxs:mr-0 ss:mr-0  text-postDark">
                                    {
                                        verified ? <UserAvatarComponent phone={verified.phone} /> :
                                            <>
                                                <div>
                                                    <Link href={`${process.env.NEXT_PUBLIC_SELF_API_URL}/api/user/signup`}>
                                                        <p className="text-white">{login.signup}</p>
                                                    </Link>

                                                </div>
                                                <Link href={`${process.env.NEXT_PUBLIC_SELF_API_URL}/api/user/login`}>
                                                    <LoginButton btn_name={login.login_label} />
                                                </Link>
                                            </>

                                    }


                                </div>



                            </div>
                        </div>
                    </div>
                </div>

            </header> */}
        </>
    );
};


