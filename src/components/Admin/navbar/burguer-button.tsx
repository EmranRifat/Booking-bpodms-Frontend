'use client';

import React from 'react';
import { StyledBurgerButton } from './navbar.styles';
import { useSidebarContext } from '@/src/app/admin/layout-context';
import { VscThreeBars } from "react-icons/vsc";

export const BurguerButton = () => {
  
  const { collapsed, setCollapsed } = useSidebarContext();

  return (
    <div
      className={StyledBurgerButton()}
      // open={collapsed}
      onClick={setCollapsed}
    >
      {/* <div />
      <div /> */}
      <VscThreeBars size={48} className="text-white dark:text-black" />

    </div>
  );
};
