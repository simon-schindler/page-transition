import type { RefObject } from "react"

import type { AnimationEndObj, AnimationEndHandler } from "../types/animationEnd.types"

interface Props{
    animationEndObj:RefObject<AnimationEndObj>
    animationEndHandler: RefObject<AnimationEndHandler>
}

export function animationEnd({
    animationEndObj,
    animationEndHandler
}: Props){
    const endObj = animationEndObj.current
    
    if(animationEndHandler.current.handler && 
        animationEndHandler.current.handlerEl){
        animationEndHandler.current.handlerEl.removeEventListener('animationend', animationEndHandler.current.handler)
    }
    
    if(!endObj.el)return
    
    const handler = (e: AnimationEvent)=>{
        if(e.target !== e.currentTarget)return
        
        endObj.el?.removeEventListener('animationend', handler)
        endObj.fn?.()
    }
    
    animationEndHandler.current.handler = handler
    animationEndHandler.current.handlerEl = endObj.el
    
    endObj.el?.addEventListener('animationend', animationEndHandler.current.handler)
}