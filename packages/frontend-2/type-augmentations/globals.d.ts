/**
 * Defined when running Storybook
 */
declare var NUXT_ENV_VARS: Record<string, unknown> | undefined

/**
 * Image imports
 */
declare module '*.png' {
    const value: string
    export default value
}

declare module '*.jpg' {
    const value: string
    export default value
}

declare module '*.jpeg' {
    const value: string
    export default value
}

declare module '*.svg' {
    const value: string
    export default value
}

declare module '*.gif' {
    const value: string
    export default value
}

declare module '*.webp' {
    const value: string
    export default value
}
