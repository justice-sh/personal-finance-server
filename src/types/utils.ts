export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

/**
 * Construct a type with the properties of T except for those in type K.
 * I have this because Omit from TypeScript is not type-safe.
 */
export type StrictOmit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;

/**
 * Make the keys in K required in T.
 */
export type Required<T> = { [P in keyof T]-?: NonNullable<T[P]> };

/**
 * Make the keys in K required in T.
 */
export type RequiredKeys<T, K extends keyof T> = Prettify<{ [P in K]-?: NonNullable<T[P]> } & StrictOmit<T, K>>;

/**
 * Make the keys in K optional in T.
 */
export type PartialKeys<T, K extends keyof T> = StrictOmit<T, K> & Partial<Pick<T, K>>;

/**
 * Constructs a type by excluding from T all union members that are assignable to U,
 * with a constraint that U must be a subset of T.
 *
 * @template T The source union type.
 * @template U The member(s) to exclude, constrained to be assignable to T.
 */
export type StrictExclude<T, U extends T> = T extends U ? never : T;

/**
 * 🛠️ Nullish<T> Utility Type
 *
 * Creates a new type where every field in the input type T is optional (T[K] | undefined)
 * and explicitly allows for the value to be null (T[K] | null).
 *
 * @template T - The base object type.
 */
export type Nullish<T> = {
  [K in keyof T]?: T[K] | null;
};

/**
 * 🛠️ Nullable<T> Utility Type
 *
 * Creates a new type where every field in the input type T explicitly allows for the value to be null (T[K] | null).
 *
 * @template T - The base object type.
 */
export type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};

export type ID = string;

export type MetadataValue = string | number | boolean | undefined | null;
