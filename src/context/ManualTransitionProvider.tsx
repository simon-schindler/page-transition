"use client"

import { ManualContext } from "./ManualContext";

import { useEffect, useRef, useMemo } from "react"
import { usePathname } from "next/navigation";

import type { ReactNode } from "react";

import { usePopState } from "../hooks/manual/usePopState";
import { useHandleLinkClick } from "../hooks/manual/useHandleLinkClick";
import { useScrollRestoration } from "../hooks/useScrollRestoration";
import { dispatchNextPathname } from "./ActiveLinkContext"

import { ClonePage } from "../components/manual/ClonePage";

interface ProviderProps{
    scroll: 'auto'|'top'
    outside: ReactNode | null
    children: ReactNode
}
export function ManualTransitionProvider({
    scroll,
    outside,
    children
}:ProviderProps){
    
    const pathname = usePathname()
    const handleLinkClick = useRef<((e: React.MouseEvent, url:string)=>void)>(()=>{})
    const resolveFn = useRef<(()=>void)|null>(null)
    const state = useRef<'idle'|'exiting'|'entering'>('idle')
    
    const basePath = useRef<string|null>(null)
    
    const rejectFn = useRef<(()=>void)|null>(null)
    
    const pageWrapper = useRef<HTMLDivElement|null>(null)
    const currentPage = useRef<HTMLDivElement|null>(null)
    const resolveLoadFn = useRef<(()=>void) | null>(null)

    const mount=useRef({
        mounted: false,
        initPathname: pathname
    })
    
    usePopState({
        resolveFn, 
        rejectFn,
        state,
        basePath,
        pageWrapper,
        currentPage,
        resolveLoadFn
    })
    useHandleLinkClick({
        handleLinkClick,
        resolveFn,
        rejectFn,
        state,
        basePath,
        pageWrapper,
        currentPage,
        resolveLoadFn
    })
    useScrollRestoration({ scroll, pageWrapper })

    useEffect(()=>{
        if(mount.current.mounted === false && 
            mount.current.initPathname === pathname
        ){
            dispatchNextPathname(pathname)
            
            basePath.current = window.location.pathname.slice(0, -pathname.length)
            
            return
        }
        mount.current.mounted = true
        
    },[pathname])

    const value = useMemo(()=>({handleLinkClick, resolveFn, state, pageWrapper}),[])
    
    return(
        <ManualContext.Provider value={value}>
            {outside}
            <div 
            ref={pageWrapper}
            className="page-wrapper"
            style={{height: '100dvh', overflow:'auto', scrollbarGutter:'stable'}}
            >
                {children}
            </div>
            <ClonePage
            resolveLoadFn={resolveLoadFn}
            pageWrapper={pageWrapper}
            currentPage={currentPage}
            />
        </ManualContext.Provider>
    )
}