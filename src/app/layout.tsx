
import type { Metadata } from "next";
import "./globals.css";
import 'react-toastify/dist/ReactToastify.css';
import Providers from "./provider";
import NavBar from "@/src/components/Navbar";
import { Locale } from "@/dictionaries/dictionaty";
import { VerifiedUser, verify_cookies } from "@/lib/utils/verifyCookie";
import { get_lang_cookie, has_lang_cookie, set_lang_cookie } from "@/lib/store/user/actions";
import { defaultLanguage } from "@/lib/store/user/store";
import { cookies } from "next/headers";



export const metadata: Metadata = {
  manifest: "/manifest.json",
  title: "Bangladesh Post",
  description: "Created by Bangladesh Post Online Booking",
};



export default async function RootLayout({ children }: {
  children: React.ReactNode
}) {

  let lang: Locale = await get_lang_cookie()
  let cookieStore = await cookies()
  let theme = cookieStore.get("theme")?.value || "light"


  return (
    <html lang={lang}>
      <body>
        <Providers theme={theme}>
          <>
            {/*<NavBar/> */}
            {children}
          </>


        </Providers>

      </body>
    </html>
  )
}


