"use client"

import { CssContext } from "./CssContext";

import { useRef, useMemo, useEffect } from "react";
import { usePathname } from "next/navigation";

import type { ReactNode, RefObject, ReactElement } from "react";

import { useAnimationEndHandler } from "../hooks/css/useAnimationEndHandler";
import { useAnimationEndData } from "../hooks/css/useAnimationEndData";

import { useHandleNavigation } from "../hooks/css/useHandleNavigation";
import { useScrollRestoration } from "../hooks/useScrollRestoration";
import { useElementContext } from "./ElementContext";

import { dispatchNextPathname } from "./ActiveLinkContext"

import { ClonePage } from "../components/css/ClonePage";

interface CssOptions{
    overlays?: number
    items?: [number, number]
    component?: ReactElement
}
interface DefaultOptions{
    overlays: number
    items: [number, number]
    component?: ReactElement
}

interface ProviderProps{
    outside?: ReactNode
    options?: CssOptions
    scroll: 'auto'|'top'
    children: ReactNode
}
export function CssTransitionProvider({ 
    outside,
    options, 
    scroll,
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
    const { ref }=useElementContext()

    const resolveLoadFn = useRef<(()=>void) | null>(null)
    
    const pathname = usePathname()
    
    const mount=useRef({
        mounted: false,
        initPathname: pathname
    })
    
    const state = useRef<'idle'|'run'>('idle')
    const basePath = useRef<string|null>(null)
    const currentPath = useRef('')
    
    const pageWrapper = useRef<HTMLDivElement|null>(null)
    const currentPage = useRef<HTMLDivElement|null>(null)
    const nextPage = useRef<HTMLDivElement|null>(null)
    
    const animationEndHandler = useAnimationEndHandler()
    

    let elArrayOverlays:RefObject<Element|null|(Element|null)[]>|null = null
    
    if(defaultOptions.component){
        elArrayOverlays = ref
    }else{
        elArrayOverlays = defaultOptions.items[0] > 0 ? firstItems : 
        defaultOptions.overlays > 0 ? overlays : null
    }
    
    
    const animationEndDataOverlay = useAnimationEndData({
        elArray: elArrayOverlays
    })

    const animationEndDataPage = useAnimationEndData({
        elArray: nextPage,
    })
    
    useHandleNavigation({
        container,
        basePath,
        state,
        animationEndHandler,
        animationEndDataPage,
        animationEndDataOverlay,
        pageWrapper,
        currentPage,
        nextPage,
        resolveLoadFn,
        currentPath
    })
    
    useScrollRestoration({scroll, pageWrapper})
    
    
    useEffect(()=>{
        const handleAnimationEnd=(e: AnimationEvent)=>{
            if(e.target !== e.currentTarget)return
             
            container.current?.classList.add('trigger')
        }
        
        currentPage.current?.addEventListener('animationend', handleAnimationEnd)
        
        return()=>currentPage.current?.removeEventListener('animationend', handleAnimationEnd)
    },[])

    useEffect(()=>{
        if(mount.current.mounted === false && 
            mount.current.initPathname === pathname
        ){
            dispatchNextPathname(pathname)
            basePath.current = window.location.pathname.slice(0, -pathname.length)
            currentPath.current = window.location.pathname
            return
        }
        mount.current.mounted = true
        
    },[pathname])
      
    const value=useMemo(()=>({ 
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
                {defaultOptions.component}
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