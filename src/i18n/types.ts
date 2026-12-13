export type DeepPartial<T> = { [K in keyof T]?: T[K] extends string ? string : T[K] extends readonly unknown[] ? T[K] : DeepPartial<T[K]> }
