export {}

declare global{
    interface WindowEventMap{
        "nextPathname": CustomEvent<string>
        "snapshot": CustomEvent<{
            currentPage: boolean, 
            nextPage: boolean, 
            pendingPage:boolean,
            pendingPageToNext: boolean
        }>
        "visible": CustomEvent<boolean>
    }
}