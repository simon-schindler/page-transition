import type { RefObject } from "react"

import type { AnimationEndObj } from "../types/animationEnd.types"

interface Props{
    animationEndObj:RefObject<AnimationEndObj>
    animationEndHandler: {
        handler: ((e: Event) => void) | null
        handlerEl: Element | null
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
    
    const handler = (e: Event)=>{
        if(e.target !== e.currentTarget)return
        
        endObj.el?.removeEventListener('animationend', handler)
        endObj.fn?.()
    }
    
    animationEndHandler.handler = handler
    animationEndHandler.handlerEl = endObj.el
    
    endObj.el?.addEventListener('animationend', handler)
}