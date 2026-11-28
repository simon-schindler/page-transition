"use client"

import { useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { dispatchNextPathname } from "../../context/ActiveLinkContext";


import type { RefObject } from "react";

interface Props{
    handleLinkClick: RefObject<((e: React.MouseEvent, url: string)=>void)>
    resolveFn: RefObject<(()=>void)|null>
    rejectFn: RefObject<(()=>void) |null>
    state: RefObject<'idle'|'exiting'|'entering'>
    basePath: RefObject<string|null>
    pageWrapper: RefObject<HTMLDivElement|null>
    currentPage: RefObject<HTMLDivElement|null>
    resolveLoadFn: RefObject<(()=>void)|null>
}

export function useHandleLinkClick({
    handleLinkClick,
    resolveFn,
    rejectFn,
    state,
    basePath,
    pageWrapper,
    currentPage,
    resolveLoadFn
    
}:Props){
    
    const router = useRouter()
    const promise = useRef<null| Promise<void>>(null)
    const loadPromise = useRef<null| Promise<void>>(null)
    
    
    handleLinkClick.current = useCallback((e, url)=>{
        e.preventDefault()
        
        rejectFn.current?.()

        dispatchNextPathname(url)
       
        const basePathUrl = basePath.current? basePath.current + url : url
        if(basePathUrl === window.location.pathname)return
        
        if(pageWrapper.current)pageWrapper.current.style.overflow = "hidden"
        if(currentPage.current)currentPage.current.scrollTop = pageWrapper.current?.scrollTop??0

        window.dispatchEvent(new CustomEvent('visible',{detail:true}))
        
        loadPromise.current = new Promise<void>((resolve, reject)=>{
            resolveLoadFn.current = resolve
            rejectFn.current = reject

            window.dispatchEvent(new CustomEvent('snapshot',{detail:{
                nextPage: true
            }}))
            router.push(url,{ scroll: false })
        }).then(()=>{
            promise.current = new Promise<void>((resolve)=>{
                
                resolveFn.current = resolve
                state.current = 'exiting'

            }).then(()=>{
                
                if(pageWrapper.current)pageWrapper.current.scrollTop=window.history.state.scrollY ?? 0
                if(pageWrapper.current)pageWrapper.current.style.overflow = "auto"
                window.dispatchEvent(new CustomEvent('visible',{detail: false}))
                window.dispatchEvent(new CustomEvent('snapshot',{detail:{
                    currentPage: true
                }}))

                state.current = 'entering'

                resolveFn.current = null
            })

            loadPromise.current = null

        }).catch(()=>{
            loadPromise.current = null
        })
        

        
    },[])
}