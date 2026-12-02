let counter = 0;

/** Unique numeric id for records created in the browser. Call from event handlers only. */
export function nextId(): number {
  counter = (counter + 1) % 1000;
  return Date.now() * 1000 + counter;
}
