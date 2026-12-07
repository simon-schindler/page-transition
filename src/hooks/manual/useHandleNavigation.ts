import { RefObject, useEffect } from "react";


import { dispatchNextPathname } from "../../context/ActiveLinkContext";

interface Props{
    resolveFn: RefObject<(()=>void)|null>
    state: RefObject<'idle'|'exiting'|'entering'>
    basePath: RefObject<string|null>
    pageWrapper: RefObject<HTMLDivElement|null>
    currentPage: RefObject<HTMLDivElement|null>
    resolveLoadFn: RefObject<(()=>void)|null>
}

export function useHandleNavigation({
    resolveFn,
    state,
    basePath,
    pageWrapper,
    currentPage,
    resolveLoadFn
}:Props){

    useEffect(()=>{
        const handleNavigate=(e: NavigateEvent)=>{
            const pathname = new URL(e.destination.url).pathname
            if(pathname === window.location.pathname)return

        
            const nextPathname = pathname.slice(basePath.current?.length??0)
            dispatchNextPathname(nextPathname)
            
            if(pageWrapper.current)pageWrapper.current.style.overflow = "hidden"
            if(currentPage.current)currentPage.current.scrollTop = pageWrapper.current?.scrollTop??0

            window.dispatchEvent(new CustomEvent('visible',{detail:true}))
            
            new Promise<void>((resolve)=>{
                resolveFn.current = null
                resolveLoadFn.current = resolve
                
                window.dispatchEvent(new CustomEvent('snapshot',{detail:{
                    nextPage: true
                }}))
                
            }).then(()=>{
                resolveLoadFn.current = null

                return new Promise<void>((resolve)=>{
                    resolveFn.current = resolve
                    state.current = 'exiting'
                })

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
            
        }
        navigation.addEventListener('navigate', handleNavigate)

        return()=>navigation.removeEventListener('navigate', handleNavigate)
    },[])

}