import { RefObject, useEffect, useRef } from "react";


import { dispatchNextPathname } from "../../context/ActiveLinkContext";

interface Props{
    resolveFn: RefObject<(()=>void)|null>
    rejectFn: RefObject<(()=>void) |null>
    state: RefObject<'idle'|'exiting'|'entering'>
    basePath: RefObject<string|null>
    pageWrapper: RefObject<HTMLDivElement|null>
    currentPage: RefObject<HTMLDivElement|null>
    resolveLoadFn: RefObject<(()=>void)|null>
}

export function useHandleNavigation({
    resolveFn,
    rejectFn,
    state,
    basePath,
    pageWrapper,
    currentPage,
    resolveLoadFn
}:Props){

    const promise =useRef<null| Promise<void>>(null)
    const loadPromise = useRef<null| Promise<void>>(null)

    
    useEffect(()=>{
        const handleNavigate=(e: NavigateEvent)=>{
            const pathname = new URL(e.destination.url).pathname
            if(pathname === window.location.pathname)return

            rejectFn.current?.()

            const nextPathname = pathname.slice(basePath.current?.length??0)
            dispatchNextPathname(nextPathname)
            
            if(pageWrapper.current)pageWrapper.current.style.overflow = "hidden"
            if(currentPage.current)currentPage.current.scrollTop = pageWrapper.current?.scrollTop??0

            window.dispatchEvent(new CustomEvent('visible',{detail:true}))
            
            loadPromise.current = new Promise<void>((resolve, reject)=>{
                resolveLoadFn.current = resolve
                rejectFn.current = reject

                window.dispatchEvent(new CustomEvent('snapshot',{detail:{
                    nextPage: true
                }}))
                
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
            
        }
        navigation.addEventListener('navigate', handleNavigate)

        return()=>navigation.removeEventListener('navigate', handleNavigate)
    },[])

}