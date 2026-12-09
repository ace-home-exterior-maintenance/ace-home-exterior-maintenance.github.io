/** Sorts content by its `order` field, lowest first. Free of schema imports so client code can use it. */
export const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;
