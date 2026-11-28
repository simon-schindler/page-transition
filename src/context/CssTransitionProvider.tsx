"use client"

import { CssContext } from "./CssContext";

import { useRef, useMemo, useEffect, useState} from "react";
import { usePathname } from "next/navigation";

import type { ReactNode } from "react";

import { useAnimationEndHandler } from "../hooks/useAnimationEndHandler";
import { useAnimationEndData } from "../hooks/useAnimationEndData";

import { useHandleLinkClick } from "../hooks/useHandleLinkClick";
import { useScrollRestoration } from "../hooks/useScrollRestoration";
import { usePopState } from "../hooks/usePopState";

import { dispatchNextPathname } from "./ActiveLinkContext"

import { ClonePage } from "../components/css/ClonePage";


interface TransitionOptions{
    overlays?: number
    items?: [number, number]
}
interface DefaultOptions{
    overlays: number
    items: [number, number]
}

interface ProviderProps{
    outside?: ReactNode
    options?: TransitionOptions
    scroll: 'auto'|'top'
    children: ReactNode
}
export function CssTransitionProvider({ 
    outside,
    scroll,
    options, 
    children
}:ProviderProps){

    const defaultOptions:DefaultOptions = {
        overlays: 0,
        items: [0, 0],
        ...options
    }

    const container = useRef<HTMLDivElement|null>(null)
    
    const overlays = useRef<(HTMLDivElement|null)[]>([])
    const itemWrapper = useRef<HTMLDivElement|null>(null)
    const firstItems = useRef<(HTMLDivElement|null)[]>([])
    const secondItems = useRef<(HTMLDivElement|null)[]>([])

    const resolveLoadFn = useRef<(()=>void) | null>(null)
    
    const pathname = usePathname()
    
    const mount=useRef({
        mounted: false,
        initPathname: pathname
    })
    
    const state = useRef<'idle'|'run'>('idle')
    const basePath = useRef<string|null>(null)
    
    
    
    const pageWrapper = useRef<HTMLDivElement|null>(null)
    const currentPage = useRef<HTMLDivElement|null>(null)
    const nextPage = useRef<HTMLDivElement|null>(null)
    

    const handleLinkClick = useRef<((e: React.MouseEvent, url:string)=>void)>(()=>{})

    const animationEndHandlerOverlay = useAnimationEndHandler()
    const animationEndHandlerPage = useAnimationEndHandler()
    
    const elArrayOverlays = defaultOptions.items[0] > 0 ? firstItems : 
        defaultOptions.overlays > 0 ? overlays : null
  
    const animationEndDataOverlay = useAnimationEndData({
        elArray: elArrayOverlays
    })
    
    
    const animationEndDataPage = useAnimationEndData({
        elArray: nextPage,
    })
    
    usePopState({
        container,
        basePath,
        state,
        animationEndHandlerPage,
        animationEndHandlerOverlay,
        animationEndDataPage,
        animationEndDataOverlay,
        pageWrapper,
        currentPage,
        nextPage,
        resolveLoadFn
    })
    
    useHandleLinkClick({
        container,
        handleLinkClick,
        basePath,
        state,
        animationEndHandlerPage,
        animationEndHandlerOverlay,
        animationEndDataPage,
        animationEndDataOverlay,
        pageWrapper,
        currentPage,
        nextPage,
        resolveLoadFn
    })
    
    useScrollRestoration({scroll, pageWrapper})
    
    //listener
    useEffect(()=>{
        let count = 0
        currentPage.current?.addEventListener('animationend',(e)=>{
            
            if(e.target !== e.currentTarget)return
             
            container.current?.classList.add('trigger')
            console.log('fire')
        })
        
    },[])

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
      
    const value=useMemo(()=>({
        handleLinkClick, 
        pageWrapper,
        currentPage,
        nextPage,
        overlays, 
        itemWrapper, 
        firstItems, 
        secondItems
    }),[])

    return(
        <CssContext.Provider value={value}>
            <div 
            ref={container}
            data-transition
            >
                {
                    defaultOptions.overlays > 0 && 
                    Array.from({length: defaultOptions.overlays}).map((_,i)=>(
                        <div 
                        key={`overlay-${i}`}
                        ref={(el)=>{overlays.current[i]=el}}
                        className="overlay"
                        />
                    ))
                    
                }
                {
                    (defaultOptions.items[0] > 0 ||  defaultOptions.items[1] > 0) && 
                    <div 
                    ref={itemWrapper}
                    className="item-wrapper"
                    >
                        {
                            defaultOptions.items[0] > 0 && Array.from({length: defaultOptions.items[0]}).map((_,i)=>(
                                <div 
                                key={i}
                                ref={(el)=>{
                                    firstItems.current[i]=el
                                }}
                                className="first-item"/>
                            ))
                        }
                        {
                            defaultOptions.items[1] > 0 && Array.from({length:defaultOptions.items[1]}).map((_,i)=>(
                                <div
                                key={`mirror${i}`}
                                ref={(el)=>{
                                    secondItems.current[i] = el
                                }}
                                className="second-item"
                                />
                            ))
                        }
                    </div>
                }
                {outside}  
                <div 
                ref={pageWrapper}
                className="page-wrapper"
                style={{height: '100dvh', overflow:'auto', scrollbarGutter:'stable'}}
                > 
                    {children}
                </div>
                
                <ClonePage
                pageWrapper={pageWrapper}
                currentPage={currentPage}
                nextPage={nextPage}
                resolveLoadFn={resolveLoadFn}
                />
            </div>
        </CssContext.Provider>
    )
}