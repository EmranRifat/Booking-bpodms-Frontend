import React from "react";
import { Switch } from "@heroui/react";
import { useThemeContext } from "@/src/app/context/theme-context";

export const DarkModeSwitch = () => {
  const { selectedTheme, toggsetSelectedTheme } = useThemeContext();
  return (
    <Switch
      isSelected={selectedTheme === "dark" ? true : false}
      onValueChange={(e) => toggsetSelectedTheme()}
    />
  );
};
