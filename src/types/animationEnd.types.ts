export interface AnimationEndData{
    el: (Element|null)
}

export interface AnimationEndObj{
    el: (Element|null)
    fn: (()=>void)|null
}

export interface AnimationEndHandler {
    page:{
        handler: ((e: Event) => void) | null
        handlerEl: Element | null
    },
    overlay:{
        handler: ((e: Event) => void) | null
        handlerEl: Element | null
    },
}