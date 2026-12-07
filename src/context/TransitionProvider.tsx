"use client"

import { CssTransitionProvider } from "./CssTransitionProvider";
import { ManualTransitionProvider } from "./ManualTransitionProvider";

import type { ReactNode, ReactElement } from "react";

import { ActiveLinkProvider } from "./ActiveLinkContext";
import { ElementContextProvider } from "./ElementContext";

interface CssOptions{
    overlays?: number
    items?: [number, number]
    component?: ReactElement
}
interface BaseProps{
    scroll?: 'auto'|'top'
    children: ReactNode
}

type ModeProps =
    |{
        mode?:'css'
        outside?: ReactNode
        options?: CssOptions
        
    }
    |{
        mode: 'manual'
        outside?: ReactNode
        options?: never
    }

type ProviderProps = BaseProps & ModeProps

export function TransitionProvider(props: ProviderProps){
    const { scroll = 'auto', children } = props
    
    return(
        <ActiveLinkProvider>
            {
                props.mode === 'manual' ?
                <ManualTransitionProvider
                scroll={scroll}
                outside={props.outside}
                children={children}
                />
                :
                <ElementContextProvider>
                    <CssTransitionProvider
                    scroll={scroll}
                    outside={props.outside}
                    options={props.options}
                    children={children}
                    />
                </ElementContextProvider>    
            }
        </ActiveLinkProvider>
    )

}