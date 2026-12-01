"use client"

import { createContext, useContext } from "react";
import type { RefObject } from "react";

interface ContextProps{
    resolveFn: RefObject<(()=>void)|null>
    state: RefObject<'idle'|'exiting'|'entering'>
    pageWrapper: RefObject<HTMLDivElement|null>
}

export const ManualContext = createContext<ContextProps|null>(null)

export function useTransitionContext(){
    const context = useContext(ManualContext);
    if(!context)throw new Error('useManualContext in Provider!')
    return context
}