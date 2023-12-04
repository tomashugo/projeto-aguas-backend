export interface ConfigFields {
    name: string
    type: string
    isArray: boolean
    arraySize?: number
}

export interface ConfigModel {
    name: string
    config: ConfigFields[]
}

