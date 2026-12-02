"use  client"
import { useAnimationEndObj } from "./useAnimationEndObj"
import { animationEnd } from "../../functions/animationEnd"
import type { RefObject } from "react"
import type { AnimationEndData, AnimationEndHandler } from "../../types/animationEnd.types"
interface Props{
    animationEndDataPage: RefObject<AnimationEndData>
    animationEndDataOverlay: RefObject<AnimationEndData>
    animationEndHandler:RefObject<AnimationEndHandler>
    container: RefObject<HTMLDivElement|null>
    pageWrapper: RefObject<HTMLDivElement|null>
    currentPage: RefObject<HTMLDivElement|null>
    nextPage: RefObject<HTMLDivElement|null>
    currentPath: RefObject<string>
    state: RefObject<'idle'|'run'>
}
export function useAnimationEndObjects({
    animationEndHandler,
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
                animationEndHandler: animationEndHandler.current.overlay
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
            
            container.current?.classList.remove('trigger', 'exit', 'enter')
            
            currentPage.current?.classList.remove('exit')
            nextPage.current?.classList.remove('enter')
            
            window.dispatchEvent(new CustomEvent('snapshot',{detail:{
                currentPage:true,
                pendingPageToNext: true
            }}))

            requestAnimationFrame(()=>{
                requestAnimationFrame(()=>{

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
                })
            })
        }
    })
 
return {
    afterExitOverlay,
    removeEnterOverlay,
    removeEnterPage,
    afterEnterPendingPage
}
}