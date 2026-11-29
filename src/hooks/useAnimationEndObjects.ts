"use  client"
import { useAnimationEndObj } from "./useAnimationEndObj"
import { animationEnd } from "../functions/animationEnd"
import type { RefObject } from "react"
import type { AnimationEndData, AnimationEndHandler } from "../types/animationEnd.types"
interface Props{
    animationEndDataPage: RefObject<AnimationEndData>
    animationEndDataOverlay: RefObject<AnimationEndData>
    animationEndHandlerPage:RefObject<AnimationEndHandler>
    animationEndHandlerOverlay:RefObject<AnimationEndHandler>
    container: RefObject<HTMLDivElement|null>
    pageWrapper: RefObject<HTMLDivElement|null>
    currentPage: RefObject<HTMLDivElement|null>
    nextPage: RefObject<HTMLDivElement|null>
    currentPath: RefObject<string>
    state: RefObject<'idle'|'run'>
}
export function useAnimationEndObjects({
    animationEndHandlerPage,
    animationEndHandlerOverlay,
    animationEndDataPage,
    animationEndDataOverlay,
    container,
    pageWrapper,
    currentPage,
    nextPage,
    currentPath,
    state
}:Props){

    //overlay

    const afterExitOverlay = useAnimationEndObj({
        animationEndData: animationEndDataOverlay,
        fn: ()=>{
            container.current?.classList.remove('exit')
            container.current?.classList.add('enter')
            
            animationEnd({
                animationEndObj: removeEnterOverlay,
                animationEndHandler: animationEndHandlerOverlay
            })
        } 
    })

    const removeEnterOverlay = useAnimationEndObj({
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
 
return {
    afterExitOverlay,
    removeEnterOverlay,
    removeEnterPage,
    afterEnterPendingPage
}
}