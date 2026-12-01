import type { RefObject } from "react"

import type { AnimationEndObj, AnimationEndHandler } from "../types/animationEnd.types"

interface Props{
    animationEndObj:RefObject<AnimationEndObj>
    animationEndHandler: {
        handler: ((e: AnimationEvent) => void) | null
        handlerEl: HTMLDivElement | null
    }
}

export function animationEnd({
    animationEndObj,
    animationEndHandler
}: Props){
    const endObj = animationEndObj.current
    
    if(animationEndHandler.handler && 
        animationEndHandler.handlerEl){
        animationEndHandler.handlerEl.removeEventListener('animationend', animationEndHandler.handler)
    }
    
    if(!endObj.el)return
    
    const handler = (e: AnimationEvent)=>{
        if(e.target !== e.currentTarget)return
        
        endObj.el?.removeEventListener('animationend', handler)
        endObj.fn?.()
    }
    
    animationEndHandler.handler = handler
    animationEndHandler.handlerEl = endObj.el
    
    endObj.el?.addEventListener('animationend', handler)
}