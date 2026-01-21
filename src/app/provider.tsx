"use client"
import { QueryClient, QueryClientProvider, } from '@tanstack/react-query'
import { HeroUIProvider } from "@heroui/react"
import { useState } from 'react';
import Cookies from 'js-cookie';
import { ThemeContext } from './context/theme-context';

export default function Providers({ children, theme }: { children: React.ReactNode, theme: string }) {
    const queryClient = new QueryClient()
    const [selectedTheme, setSelectedTheme] = useState<string>(theme);

    const toggsetSelectedTheme = () => {

        let _theme = selectedTheme === 'light' ? 'dark' : 'light';
        console.log("theme", _theme);
        setSelectedTheme(_theme);
        Cookies.set('theme', _theme, { expires: 7 });
        // add class dark to html tag
        document.documentElement.classList.toggle('dark', _theme === 'dark');
        // remove class dark from html tag
        document.documentElement.classList.toggle('light', _theme === 'light');

    };

    return (
        <ThemeContext.Provider value={{ selectedTheme: selectedTheme, toggsetSelectedTheme: toggsetSelectedTheme }}>
            <HeroUIProvider>
                <QueryClientProvider client={queryClient}>
                    {children}
                </QueryClientProvider>
            </HeroUIProvider>
        </ThemeContext.Provider>
    )
}