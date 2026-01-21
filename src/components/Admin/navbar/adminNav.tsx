import Image from "next/image";
import Link from "next/link";
import React from "react";
import { Locale, getDictionary } from "@/dictionaries/dictionaty";
import LanguageToggler from "../../Navbar/LanguageToggler";
import ThemeToggler from "../../Navbar/ThemeToggler";
import UserAvatarComponent from "../../Navbar/UserAvatarComponent";
import LoginButton from "../../Navbar/LoginButton";
import { get_lang_cookie } from "@/lib/store/user/actions";
import { VerifiedUser, verify_cookies } from "@/lib/utils/verifyCookie";
import { BurguerButton } from "./burguer-button";

export default async function AdminNav() {
  let lang: Locale = await get_lang_cookie();
  const { common, login } = await getDictionary(lang);
  let verified: VerifiedUser | null = null;
  try {
    verified = await verify_cookies();
  } catch (err) {
    // console.log("err", err)
    verified = null;
  }

  return (
    <>
      <div className="relative">
        <header className="sticky top-0 left-0 z-40 flex w-full items-center bg-postRed">
          <div className="flex justify-center items-center lg:px-6 md:px-4 sm:px-2 xs:px-0 w-full overflow-hidden border-b border-pdfLightHover dark:border-dgenDarkBorder">
            <div className="ss:mx-3 xxs:mx-3 w-full pl-4 md:pl-0 flex items-center justify-between">
              {/* Burger Button for Mobile View */}
              <div className="lg:hidden flex items-center">
                {/* <BurguerButton /> */}
              </div>

              <div className="max-w-full flex items-center">
                <Link href="/" className="flex items-center w-full py-3">
                  <Image
                    src="/static/images/logo/logo-icon-dark.svg"
                    alt="logo"
                    width={40}
                    height={30}
                  />
                  <p className="ml-2 text-start ss:text-sm xxs:text-sm xs:text-xl sm:text-xl md:text-2xl lg:text-2xl text-white dark:text-white">
                    {common.logo_text}
                  </p>
                </Link>
              </div>


              <div className="flex items-center justify-end ">
                <LanguageToggler lang={lang} />
                <ThemeToggler />
                <div className="text-postDark">
                  {verified ? (
                    <UserAvatarComponent
                      commonLocale={common}
                      user={verified}
                      lang={lang}
                    />
                  ) : (
                    <Link
                      href={`${process.env.NEXT_PUBLIC_SELF_FRONT_URL}/login`}
                    >
                      <LoginButton btn_name={login.login_label} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>
      </div>
    </>
  );
}
