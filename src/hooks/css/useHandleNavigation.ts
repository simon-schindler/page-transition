import { RefObject, useEffect, useRef } from "react";

import { animationEnd } from "../../functions/animationEnd";
import { useAnimationEndObjects } from "./useAnimationEndObjects";

import type { AnimationEndData, AnimationEndHandler } from "../../types/animationEnd.types";

import { dispatchNextPathname } from "../../context/ActiveLinkContext";

interface Props{
    container: RefObject<HTMLDivElement|null>
    basePath: RefObject<string|null>
    animationEndDataPage: RefObject<AnimationEndData>
    animationEndDataOverlay: RefObject<AnimationEndData>
    animationEndHandler:RefObject<AnimationEndHandler>
    pageWrapper: RefObject<HTMLDivElement|null>
    currentPage: RefObject<HTMLDivElement|null>
    nextPage: RefObject<HTMLDivElement|null>
    state: RefObject<'idle'|'run'>
    resolveLoadFn: RefObject<(()=>void)|null>
    currentPath: RefObject<string>
}

export function useHandleNavigation({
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
}:Props){

    const promise = useRef<Promise<void>>(null)
    const rafId = useRef<number|null>(null)

    const {
        afterExitOverlay,  
        removeEnterPage, 
        afterEnterPendingPage
    } = useAnimationEndObjects({
        animationEndHandler,
        animationEndDataPage, 
        animationEndDataOverlay, 
        container, 
        pageWrapper, 
        currentPage, 
        nextPage, 
        currentPath, 
        state,
        rafId
    })

    useEffect(()=>{
        const handleNavigate=(e: NavigateEvent)=>{
            const pathname = new URL(e.destination.url).pathname
            if(pathname === window.location.pathname)return

            const nextPathname = pathname.slice(basePath.current?.length??0)
            dispatchNextPathname(nextPathname)

            if(state.current === 'idle'){ 
                if (rafId.current !== null){
                    cancelAnimationFrame(rafId.current)
                    rafId.current = null
                }
                
                currentPath.current = pathname

                animationEnd({
                    animationEndHandler: animationEndHandler.current.overlay,
                    animationEndObj: afterExitOverlay
                })           
                animationEnd({
                    animationEndHandler: animationEndHandler.current.page ,
                    animationEndObj: removeEnterPage
                })

                if(pageWrapper.current)pageWrapper.current.style.overflow = "hidden"
                if(currentPage.current)currentPage.current.scrollTop = pageWrapper.current?.scrollTop??0

                window.dispatchEvent(new CustomEvent('visible',{detail:true}))
                
        
                promise.current = new Promise<void>((resolve)=>{
                    resolveLoadFn.current=resolve

                    window.dispatchEvent(new CustomEvent('snapshot',{detail:{
                        nextPage: true
                    }}))

                    currentPage.current?.classList.add('exit')
                    if(currentPage.current) currentPage.current.style.animationPlayState = "paused"

                }).then(()=>{

                    if(pageWrapper.current) pageWrapper.current.scrollTop = window.history.state.scrollY??0
                    if(nextPage.current) nextPage.current.scrollTop = window.history.state.scrollY??0

                    if(currentPage.current) currentPage.current.style.animationPlayState = "running"
                        
                    container.current?.classList.remove('enter')
                    container.current?.classList.add('exit')

                    nextPage.current?.classList.add('enter')                  
                    state.current='run'

                    promise.current = null
                })

            }else{
                
                promise.current = new Promise<void>((resolve)=>{
                    resolveLoadFn.current = resolve

                    window.dispatchEvent(new CustomEvent('snapshot',{detail:{
                        pendingPage: true
                    }}))

                }).then(()=>{
                    
                    if(state.current === 'run'){
                        if(currentPath.current === pathname){
                            
                            animationEnd({
                                animationEndObj: removeEnterPage,
                                animationEndHandler:animationEndHandler.current.page
                            })

                            promise.current = null
                            return
                        }
                        animationEnd({
                            animationEndObj: afterEnterPendingPage,
                            animationEndHandler: animationEndHandler.current.page 
                        })
                    }else{
                        if(currentPath.current === window.location.pathname){
                            promise.current = null
                            return
                        }
                        window.dispatchEvent(new CustomEvent('snapshot',{detail:{
                            pendingPageToNext: true
                        }}))
                            
                        currentPage.current!.scrollTop = pageWrapper.current?.scrollTop??0
                        window.dispatchEvent(new CustomEvent('visible',{detail:true}))
                        
                        animationEnd({
                            animationEndHandler: animationEndHandler.current.overlay,
                            animationEndObj: afterExitOverlay
                        }) 
                        animationEnd({
                            animationEndHandler:animationEndHandler.current.page,
                            animationEndObj: removeEnterPage
                        })

                        container.current?.classList.add('exit')
                            
                        currentPage.current?.classList.add('exit')
                        nextPage.current?.classList.add('enter')
                        state.current = "run"
 
                    }
                    
                    promise.current = null
                })
            }
        }
        navigation.addEventListener('navigate', handleNavigate)

        return()=>navigation.removeEventListener('navigate', handleNavigate)
    },[])

}