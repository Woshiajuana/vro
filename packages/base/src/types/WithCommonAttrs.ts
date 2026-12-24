import type { AllowedComponentProps } from 'vue'

export type WithCommonAttrs<T> = Partial<T> & AllowedComponentProps
