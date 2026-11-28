"use client"

import { useCallback, useRef } from "react"

import { useRouter } from "next/navigation"

import type { RefObject } from "react"

import { useAnimationEndObj } from "./useAnimationEndObj"

import { animationEnd } from "../functions/animationEnd"

import { dispatchNextPathname } from "../context/ActiveLinkContext"

import type { AnimationEndData, AnimationEndHandler } from "../types/animationEnd.types"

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
    resolveLoadFn
}:Props){
    
    const router = useRouter()
    const nextPageUrl = useRef<string|null>(null)
    
    const promise = useRef<Promise<void>|null>(null)

    const currentPath = useRef('')
    
    //overlay
    const afterExit = useAnimationEndObj({
        animationEndData: animationEndDataOverlay,
        fn: ()=>{
            container.current?.classList.remove('exit')
            container.current?.classList.add('enter')
            
            animationEnd({
                animationEndObj: removeEnter,
                animationEndHandler: animationEndHandlerOverlay
            })
        } 
    })

    const removeEnter = useAnimationEndObj({
        animationEndData: animationEndDataOverlay,
        fn: ()=>{
            container.current?.classList.remove('enter')
        }
    })

    //page
    const removeEnterPage =useAnimationEndObj({
        animationEndData: animationEndDataPage,
        fn:()=>{
            currentPath.current = window.location.pathname

            window.dispatchEvent(new CustomEvent('visible',{detail:false}))
            
            if(pageWrapper.current)pageWrapper.current.style.overflow = "auto"
            
            container.current?.classList.remove('trigger')
            
            currentPage.current?.classList.remove('exit')
            nextPage.current?.classList.remove('enter')
            
            state.current = 'idle'
            
            window.dispatchEvent(new CustomEvent('snapshot',{detail:{
                currentPage:true
            }}))
        }
    })

    const afterEnterPendingPage =useAnimationEndObj({
        animationEndData: animationEndDataPage,
        fn:()=>{
            currentPath.current = window.location.pathname

            window.dispatchEvent(new CustomEvent('visible',{detail:false}))
            
            container.current?.classList.remove('trigger')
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
                animationEndObj: afterExit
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
                animationEndObj: afterExit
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
                        console.log('block')
                        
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
                    
                    container.current?.classList.remove('finish')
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
                        animationEndObj: afterExit
                    }) 
                    animationEnd({
                        animationEndHandler:animationEndHandlerPage,
                        animationEndObj: removeEnter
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
