"use client"

import { useEffect, useRef } from "react";
import type { RefObject } from "react";

import { debounce } from "../functions/debounce";

interface Props{
    scroll: 'auto'|'top'
    pageWrapper: RefObject<HTMLDivElement|null>
}
export function useScrollRestoration({scroll, pageWrapper}:Props){
    
    const saveScrollY=()=>{
        console.log(window.history.state)
        window.history.replaceState({
            ...window.history.state,
            scrollY: pageWrapper.current?.scrollTop
        },
        "")
    }

    const debounceRef=useRef({
        timeOutId: null, 
        fn: saveScrollY
    })
    
    useEffect(()=>{
        window.history.scrollRestoration = 'manual'
        
        if(scroll === 'top'){
            return
        }
        
        const handleScroll=()=>{
            debounce({ref: debounceRef})
        }
        
        pageWrapper.current?.addEventListener('scroll', handleScroll)
        
        return()=>{
            window.history.scrollRestoration = 'auto'
            pageWrapper.current?.removeEventListener('scroll', handleScroll)
            
        }
    },[])
}