import { useRef, useLayoutEffect, useEffect } from "react";
import { usePathname } from "next/navigation";

import type { RefObject } from "react";

interface Props{
    pageWrapper: RefObject<HTMLDivElement|null>
    currentPage: RefObject<HTMLDivElement|null>
    resolveLoadFn: RefObject<(()=>void)|null>
}
export function ClonePage({
    pageWrapper, 
    currentPage,
    resolveLoadFn,
}: Props){
    const pathname = usePathname()
    
    
    const nextPage = useRef<HTMLDivElement|null>(null)
    
    const update=useRef({nextPage:false})
    
    // initial

    useLayoutEffect(()=>{
        if(!currentPage.current || ! pageWrapper.current)return
        currentPage.current.replaceChildren(
            ...Array.from(pageWrapper.current.childNodes).map(node => node.cloneNode(true))
        )
    },[])

    //visible

    useEffect(()=>{
        const handleVisible=(e:CustomEvent)=>{
            if(!currentPage.current )return
            currentPage.current.style.visibility = e.detail ? "visible" : "hidden"
        }
        window.addEventListener('visible',handleVisible)

        return()=>window.removeEventListener('visible',handleVisible)
    },[])

    // listener

    useEffect(()=>{

        const handleSnapshot=(e: CustomEvent)=>{

            if(e.detail.currentPage){
                if(!nextPage.current || ! currentPage.current)return
                
                currentPage.current.replaceChildren(
                    ...Array.from(nextPage.current.childNodes).map((node)=>node.cloneNode(true))
                )
            }

            if(e.detail.nextPage){
                update.current.nextPage = true
            }
        }

        window.addEventListener('snapshot', handleSnapshot)

        return()=>window.removeEventListener('snapshot', handleSnapshot)
    },[])

    useLayoutEffect(()=>{
        if(!pageWrapper.current)return
        
        if(update.current.nextPage && nextPage.current){
            nextPage.current.replaceChildren(
                ...Array.from(pageWrapper.current.childNodes).map((node)=>node.cloneNode(true))
            )
            update.current.nextPage = false
        }

        resolveLoadFn.current?.()
        resolveLoadFn.current = null
    },[pathname])

    const pageStyles: React.CSSProperties={
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        visibility: 'hidden',
        scrollbarGutter: 'stable',
        contain: 'layout paint',
    }
    
    return(
        <>
            <div 
            ref={currentPage}
            className="current-page"
            style={pageStyles}
            />
            <div
            ref={nextPage}
            />
        </>
    )
}