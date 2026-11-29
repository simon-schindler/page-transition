"use client"

import { useEffect, useRef } from "react"

import type { RefObject } from "react"

import { useAnimationEndObjects } from "./useAnimationEndObjects"
import { animationEnd } from "../functions/animationEnd"

import type { AnimationEndData, AnimationEndHandler } from "../types/animationEnd.types"

import { dispatchNextPathname } from "../context/ActiveLinkContext"

interface Props{
    container: RefObject<HTMLDivElement|null>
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
export function usePopState({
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
    resolveLoadFn,
    currentPath
}:Props){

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
   
    useEffect(()=>{
        const handlePopstate=()=>{
            const nextPathname = window.location.pathname.slice(basePath.current?.length??0)
            dispatchNextPathname(nextPathname)

            if(state.current === 'idle'){ 

                currentPath.current = window.location.pathname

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
                
        
                promise.current = new Promise<void>((resolve)=>{
                    resolveLoadFn.current=resolve

                    window.dispatchEvent(new CustomEvent('snapshot',{detail:{
                        nextPage: true
                    }}))

                    currentPage.current?.classList.add('exit')
                    if(currentPage.current) currentPage.current.style.animationPlayState = "paused"

                }).then(()=>{

                    if(pageWrapper.current) pageWrapper.current.scrollTop = window.history.state.scrollY??0
                    console.log(window.history.state.scrollY)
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
        }
        window.addEventListener('popstate', handlePopstate)
        
        return()=>window.removeEventListener('popstate', handlePopstate)
    },[])  
}