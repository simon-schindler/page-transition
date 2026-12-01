"use client"

import { useEffect, useRef } from "react"

import type { RefObject } from "react"

import type { AnimationEndData } from "../../types/animationEnd.types"

interface Props{
    elArray: RefObject<HTMLDivElement|null|(HTMLDivElement|null)[]> | null
}

export function useAnimationEndData({
    elArray,
}:Props): RefObject<AnimationEndData>{
    
    const animationEndData = useRef<AnimationEndData>({
        el: null,
    })

    useEffect(()=>{
        if(!elArray)return
        if(Array.isArray(elArray.current)){
            const length = elArray.current.length
            animationEndData.current.el = elArray.current[length-1]
        }else{
            animationEndData.current.el = elArray.current
        }
        
    },[])
    
    return animationEndData
}