"use client"

import { useCallback, useRef } from "react"

import { useRouter } from "next/navigation"

import type { RefObject } from "react"

import { useAnimationEndObjects } from "./useAnimationEndObjects"
import { animationEnd } from "../functions/animationEnd"

import type { AnimationEndData, AnimationEndHandler } from "../types/animationEnd.types"

import { dispatchNextPathname } from "../context/ActiveLinkContext"

interface Props{
    container: RefObject<HTMLDivElement|null>
    handleLinkClick: RefObject<((e: React.MouseEvent,url:string)=>void)>
    basePath: RefObject<string|null>
    animationEndDataPage: RefObject<AnimationEndData>
    animationEndDataOverlay: RefObject<AnimationEndData>
    animationEndHandlerPage:RefObject<AnimationEndHandler>
    animationEndHandlerOverlay:RefObject<AnimationEndHandler>
    pageWrapper: RefObject<HTMLDivElement|null>
    currentPage: RefObject<HTMLDivElement|null>
    nextPage: RefObject<HTMLDivElement|null>
    state: RefObject<'idle'|'run'>
    resolveLoadFn: RefObject<(()=>void)|null>
    currentPath: RefObject<string>
}
export function useHandleLinkClick({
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
    resolveLoadFn,
    currentPath
}:Props){
    
    const router = useRouter()
    const nextPageUrl = useRef<string|null>(null)
    
    const promise = useRef<Promise<void>|null>(null)

    const {
        afterExitOverlay,
        removeEnterOverlay,
        removeEnterPage,
        afterEnterPendingPage
    } = useAnimationEndObjects({
        animationEndDataOverlay,
        animationEndDataPage,
        animationEndHandlerOverlay,
        animationEndHandlerPage,
        container,
        pageWrapper,
        currentPage,
        nextPage,
        currentPath,
        state
    })
    
    handleLinkClick.current = useCallback((e: React.MouseEvent, url:string)=>{
        e.preventDefault()
        if(!currentPath.current) currentPath.current = window.location.pathname
        
        if(!container.current || !currentPage.current)return
        
        dispatchNextPathname(url)
        nextPageUrl.current = url
        const basePathUrl = basePath.current? basePath.current + url : url
        
        if(window.location.pathname === basePathUrl)return
        
        if(state.current === 'idle'){ 

            currentPath.current = basePathUrl

            animationEnd({
                animationEndHandler: animationEndHandlerOverlay,
                animationEndObj: afterExitOverlay
            })           
            animationEnd({
                animationEndHandler: animationEndHandlerPage ,
                animationEndObj: removeEnterPage
            })

            if(pageWrapper.current)pageWrapper.current.style.overflow = "hidden"
            if(currentPage.current)currentPage.current.scrollTop = pageWrapper.current?.scrollTop??0

            window.dispatchEvent(new CustomEvent('visible',{detail:true}))
            
            if(!nextPageUrl.current)return
                
            promise.current = new Promise<void>((resolve)=>{
                resolveLoadFn.current=resolve

                window.dispatchEvent(new CustomEvent('snapshot',{detail:{
                    nextPage: true
                }}))

                router.push(nextPageUrl.current!, { scroll: false })
                nextPageUrl.current = null
                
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
            if(!nextPageUrl.current)return
        
            promise.current = new Promise<void>((resolve)=>{
                resolveLoadFn.current = resolve

                window.dispatchEvent(new CustomEvent('snapshot',{detail:{
                    pendingPage: true
                }}))

                router.push(nextPageUrl.current! , { scroll: false })
                
                nextPageUrl.current = null

            }).then(()=>{
                
                if(state.current === 'run'){
                    if(currentPath.current === window.location.pathname){
                        
                        animationEnd({
                            animationEndObj: removeEnterPage,
                            animationEndHandler:animationEndHandlerPage
                        })
                        
                        return
                    }
                    animationEnd({
                        animationEndObj: afterEnterPendingPage,
                        animationEndHandler: animationEndHandlerPage 
                    })
                }else{
                    if(currentPath.current === window.location.pathname)return

        
                    window.dispatchEvent(new CustomEvent('visible',{detail:false}))
                    
                    
                    container.current?.classList.remove('exit')
                    container.current?.classList.remove('enter')

                    currentPage.current?.classList.remove('exit')
                    nextPage.current?.classList.remove('enter')
                        
                    void nextPage.current?.offsetWidth
                        
                    window.dispatchEvent(new CustomEvent('snapshot',{detail:{
                        currentPage:true,
                        pendingPageToNext: true
                    }}))
                        
                    currentPage.current!.scrollTop = pageWrapper.current?.scrollTop??0
                    window.dispatchEvent(new CustomEvent('visible',{detail:true}))
                    
                    animationEnd({
                        animationEndHandler: animationEndHandlerOverlay,
                        animationEndObj: afterExitOverlay
                    }) 
                    animationEnd({
                        animationEndHandler:animationEndHandlerPage,
                        animationEndObj: removeEnterPage
                    })

                    container.current?.classList.add('exit')
                        
                    currentPage.current?.classList.add('exit')
                    nextPage.current?.classList.add('enter')
                    state.current = "run"
                }
            })
        }
    },[router])
}
