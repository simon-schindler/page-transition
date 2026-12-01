export interface AnimationEndData{
    el: (HTMLDivElement|null)
}

export interface AnimationEndObj{
    el: (HTMLDivElement|null)
    fn: (()=>void)|null
}

export interface AnimationEndHandler {
    page:{
        handler: ((e: AnimationEvent) => void) | null
        handlerEl: HTMLDivElement | null
    },
    overlay:{
        handler: ((e: AnimationEvent) => void) | null
        handlerEl: HTMLDivElement | null
    },
}