"use client"

import { createContext, useContext } from "react";
import type { RefObject } from "react";

interface ContextProps{
    handleLinkClick: RefObject<((e: React.MouseEvent, url:string)=>void)>
    pageWrapper: RefObject<HTMLDivElement|null>
    currentPage: RefObject<HTMLDivElement|null>
    nextPage: RefObject<HTMLDivElement|null>
    overlays: RefObject<(HTMLDivElement|null)[]>
    itemWrapper: RefObject<HTMLDivElement|null>
    firstItems: RefObject<(HTMLDivElement|null)[]>
    secondItems: RefObject<(HTMLDivElement|null)[]>
}

export const CssContext = createContext<ContextProps|null>(null)

export function useTransitionContext(){
    const context = useContext(CssContext);
    if(!context)throw new Error('useCssContext in Provider!')
    return context
}