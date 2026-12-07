import { createContext, useContext, useRef } from "react";
import type { RefObject, ReactNode } from "react";
interface Props{
    ref: RefObject<Element|null>
}
const ElementContext = createContext<Props|null>(null)

export function useElementContext<E extends Element>(){
    const context = useContext(ElementContext)
    if(!context)throw new Error('useElementContext in Provider!')
    return context as {ref: RefObject<E|null>}
}

export function ElementContextProvider({children}:{children:ReactNode}){
    const ref = useRef<Element|null>(null)
    return(
        <ElementContext.Provider value={{ref}}>
            {children}
        </ElementContext.Provider>
    )
}